import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  QrCode,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatTHB, PAYMENT_METHOD_LABELS } from '../data/seedData';
import { Order, PaymentMethod } from '../types/store';

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'promptpay',
    title: 'PromptPay QR',
    desc: 'สแกนจ่ายผ่านแอปธนาคารได้ทุกธนาคาร ไม่มีค่าธรรมเนียม',
    icon: QrCode,
  },
  {
    id: 'card',
    title: 'บัตรเครดิต / เดบิต',
    desc: 'Visa, Mastercard และ JCB ชำระเงินปลอดภัยทันที',
    icon: CreditCard,
  },
  {
    id: 'transfer',
    title: 'โอนเงินผ่านธนาคาร',
    desc: 'โอนเข้าบัญชีบริษัท SOLEVA Studio และแจ้งเลขสลิปอ้างอิง',
    icon: Building2,
  },
  {
    id: 'cod',
    title: 'เก็บเงินปลายทาง (COD)',
    desc: 'ชำระเงินสดหรือโอนให้พนักงานจัดส่งเมื่อได้รับสินค้า',
    icon: Truck,
  },
];

// Deterministic clean inline SVG QR pattern for PromptPay preview
const PromptPayQRCode: React.FC = () => {
  const cells = 21;
  const rects: React.ReactElement[] = [];
  const isFinder = (r: number, c: number, sr: number, sc: number) => {
    const dr = r - sr;
    const dc = c - sc;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return false;
    return (
      dr === 0 ||
      dr === 6 ||
      dc === 0 ||
      dc === 6 ||
      (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
    );
  };
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const finderZone =
        (r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8);
      let fill = false;
      if (finderZone) {
        fill =
          isFinder(r, c, 0, 0) ||
          isFinder(r, c, 0, cells - 7) ||
          isFinder(r, c, cells - 7, 0);
      } else {
        const hash = (r * 31 + c * 17 + r * c * 7) % 11;
        fill = hash === 0 || hash === 2 || hash === 5 || hash === 8 || hash === 9;
      }
      if (fill) {
        rects.push(
          <rect key={`${r}-${c}`} x={c * 6 + 6} y={r * 6 + 6} width={5.5} height={5.5} />
        );
      }
    }
  }
  return (
    <svg
      viewBox="0 0 138 138"
      className="h-36 w-36 bg-white p-1.5 border border-zinc-200 fill-[#09090B]"
      aria-label="PromptPay QR Code"
    >
      {rects}
    </svg>
  );
};

export const CheckoutModal: React.FC = () => {
  const {
    checkoutOpen,
    setCheckoutOpen,
    cart,
    products,
    cartTotals,
    currentMember,
    placeOrder,
    setActiveView,
    showToast,
  } = useStore();

  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('promptpay');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedAccount, setCopiedAccount] = useState(false);

  useEffect(() => {
    if (checkoutOpen && currentMember) {
      setPhone(currentMember.phone || '');
      setAddress(currentMember.address || '');
      setPostalCode(currentMember.postalCode || '');
      setCardName(currentMember.name || '');
      setError('');
      setConfirmedOrder(null);
    }
  }, [checkoutOpen, currentMember]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCheckoutOpen(false);
    };
    if (checkoutOpen) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [checkoutOpen, setCheckoutOpen]);

  if (!checkoutOpen) return null;

  const handleCopyAccount = () => {
    navigator.clipboard?.writeText('019-2-84910-4').catch(() => {});
    setCopiedAccount(true);
    showToast('คัดลอกเลขที่บัญชีแล้ว', 'neutral');
    window.setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    let ref: string | undefined;
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setError('กรุณากรอกข้อมูลบัตรเครดิต/เดบิตให้ครบถ้วน');
        return;
      }
      ref = `CARD-${digits.slice(-4)}`;
    } else if (paymentMethod === 'transfer') {
      ref = transferRef.trim() || `TRF-${Date.now().toString().slice(-6)}`;
    } else if (paymentMethod === 'promptpay') {
      ref = `PP-${Date.now().toString().slice(-6)}`;
    }

    const res = placeOrder({
      shippingPhone: phone,
      shippingAddress: address,
      shippingPostalCode: postalCode,
      paymentMethod,
      paymentRef: ref,
    });

    if (!res.ok || !res.order) {
      setError(res.message ?? 'เกิดข้อผิดพลาดในการสร้างคำสั่งซื้อ');
      return;
    }

    setConfirmedOrder(res.order);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={() => setCheckoutOpen(false)}
    >
      <div
        className="animate-fade-up relative max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="ชำระเงิน"
      >
        <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#09090B]">
              {confirmedOrder ? 'ยืนยันคำสั่งซื้อเรียบร้อยแล้ว' : 'ชำระเงินและจัดส่งสินค้า'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCheckoutOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            aria-label="ปิดหน้าชำระเงิน"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-8 md:p-10">
            <div className="mx-auto max-w-xl text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 stroke-[1.5] text-emerald-700" />
              <p className="mt-3 font-mono text-xs text-zinc-500">
                {confirmedOrder.orderNumber}
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#09090B]">
                ขอบคุณที่สั่งซื้อกับ SOLEVA
              </h3>
              <p className="mt-2 text-sm text-zinc-600">
                คำสั่งซื้อของคุณถูกบันทึกแล้วผ่านช่องทาง{' '}
                <strong className="text-zinc-900">
                  {PAYMENT_METHOD_LABELS[confirmedOrder.paymentMethod]}
                </strong>{' '}
                {confirmedOrder.paymentRef && (
                  <span className="font-mono text-xs text-zinc-500">
                    ({confirmedOrder.paymentRef})
                  </span>
                )}
              </p>
            </div>

            <div className="mx-auto mt-8 max-w-xl border border-zinc-200 bg-zinc-50 p-6 text-sm">
              <div className="flex justify-between border-b border-zinc-200 pb-3">
                <span className="text-zinc-500">ผู้รับ</span>
                <span className="font-medium text-zinc-900">{confirmedOrder.memberName}</span>
              </div>
              <div className="flex justify-between gap-6 border-b border-zinc-200 py-3">
                <span className="text-zinc-500 shrink-0">ที่อยู่จัดส่ง</span>
                <span className="text-right text-zinc-800">
                  {confirmedOrder.shippingAddress} {confirmedOrder.shippingPostalCode} ·{' '}
                  {confirmedOrder.shippingPhone}
                </span>
              </div>
              <div className="space-y-2 border-b border-zinc-200 py-3">
                {confirmedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="flex justify-between text-xs text-zinc-700"
                  >
                    <span>
                      {item.name} (EU {item.size}) × {item.quantity}
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatTHB(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between text-base font-semibold text-[#09090B]">
                <span>ยอดรวมทั้งสิ้น</span>
                <span className="tabular-nums">{formatTHB(confirmedOrder.total)}</span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setCheckoutOpen(false);
                  setActiveView('member');
                }}
                className="h-11 bg-[#09090B] px-6 text-sm font-medium text-white hover:bg-zinc-800 cursor-pointer"
              >
                ดูประวัติคำสั่งซื้อ
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckoutOpen(false);
                  setActiveView('collection');
                }}
                className="h-11 border border-zinc-300 px-6 text-sm font-medium text-zinc-800 hover:border-zinc-900 cursor-pointer"
              >
                เลือกช็อปต่อ
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Form */}
            <div className="space-y-7 p-6 lg:col-span-7 lg:p-8">
              {/* Step 1: Shipping */}
              <div>
                <h3 className="text-sm font-semibold text-[#09090B]">
                  01. ข้อมูลผู้รับและที่อยู่จัดส่ง
                </h3>
                <p className="mt-1 text-xs text-zinc-500">
                  สมาชิก: {currentMember?.name} ({currentMember?.email})
                </p>

                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-zinc-700">
                        เบอร์โทรศัพท์ *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="08x-xxx-xxxx"
                        className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-zinc-700">
                        รหัสไปรษณีย์ *
                      </label>
                      <input
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="10110"
                        className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      ที่อยู่จัดส่ง *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด"
                      className="w-full border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Payment Channels */}
              <div className="border-t border-zinc-200 pt-6">
                <h3 className="text-sm font-semibold text-[#09090B]">
                  02. เลือกช่องทางชำระเงิน
                </h3>
                <div className="mt-3 space-y-2.5">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(opt.id);
                          setError('');
                        }}
                        className={`flex w-full items-start gap-3 border p-3.5 text-left cursor-pointer transition-colors ${
                          active
                            ? 'border-[#09090B] bg-zinc-50'
                            : 'border-zinc-200 bg-white hover:border-zinc-400'
                        }`}
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-zinc-800" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-[#09090B]">
                              {opt.title}
                            </span>
                            {active && <Check className="h-4 w-4 text-[#09090B]" />}
                          </div>
                          <p className="mt-0.5 text-xs text-zinc-500">{opt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Contextual payment details */}
                <div className="mt-4 border border-zinc-200 bg-zinc-50 p-4">
                  {paymentMethod === 'promptpay' && (
                    <div className="flex flex-col items-center gap-4 sm:flex-row">
                      <PromptPayQRCode />
                      <div className="text-xs text-zinc-600 space-y-1.5 text-center sm:text-left">
                        <p className="font-semibold text-[#09090B]">
                          PromptPay — บริษัท โซเลว่า สตูดิโอ จำกัด
                        </p>
                        <p>
                          ยอดที่ต้องชำระ:{' '}
                          <strong className="tabular-nums text-sm text-[#09090B]">
                            {formatTHB(cartTotals.total)}
                          </strong>
                        </p>
                        <p className="text-zinc-500">
                          กรุณาตรวจสอบยอดเงินให้ถูกต้องก่อนกดยืนยันคำสั่งซื้อ
                          ระบบจะออกหมายเลขอ้างอิงให้ทันที
                        </p>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          ชื่อบนบัตร
                        </label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="SOMCHAI JAIDEE"
                          className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          หมายเลขบัตร
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                            const grouped = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
                            setCardNumber(grouped);
                          }}
                          placeholder="4242 4242 4242 4242"
                          className="h-10 w-full border border-zinc-200 bg-white px-3 font-mono text-sm tabular-nums focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-medium text-zinc-700">
                            วันหมดอายุ (MM/YY)
                          </label>
                          <input
                            type="text"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="08/28"
                            className="h-10 w-full border border-zinc-200 bg-white px-3 font-mono text-sm tabular-nums focus:border-zinc-900 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-zinc-700">
                            CVV
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="123"
                            className="h-10 w-full border border-zinc-200 bg-white px-3 font-mono text-sm tabular-nums focus:border-zinc-900 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'transfer' && (
                    <div className="space-y-3 text-xs text-zinc-700">
                      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 pb-3">
                        <div>
                          <p className="font-semibold text-[#09090B]">
                            ธนาคารกสิกรไทย (KBank)
                          </p>
                          <p className="mt-0.5 font-mono text-sm text-zinc-900 tabular-nums">
                            019-2-84910-4
                          </p>
                          <p className="text-zinc-500">ชื่อบัญชี: บจก. โซเลว่า สตูดิโอ</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          className="inline-flex h-9 items-center gap-1.5 border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:border-zinc-900 cursor-pointer shrink-0"
                        >
                          {copiedAccount ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{copiedAccount ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
                        </button>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium text-zinc-700">
                          หมายเลขอ้างอิงการโอน (ถ้ามี)
                        </label>
                        <input
                          type="text"
                          value={transferRef}
                          onChange={(e) => setTransferRef(e.target.value)}
                          placeholder="เช่น เวลาที่โอน หรือเลขท้ายสลิป"
                          className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'cod' && (
                    <div className="text-xs leading-relaxed text-zinc-600">
                      <p className="font-semibold text-[#09090B]">
                        เงื่อนไขการเก็บเงินปลายทาง
                      </p>
                      <p className="mt-1">
                        เตรียมยอดชำระ{' '}
                        <strong className="tabular-nums text-zinc-900">
                          {formatTHB(cartTotals.total)}
                        </strong>{' '}
                        ให้พนักงานจัดส่ง (ฟรีค่าจัดส่งเมื่อสั่งซื้อครบ ฿4,000) เจ้าหน้าที่จะตรวจสอบข้อมูลผู้รับก่อนจัดส่งภายใน 1-2 วันทำการ
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Summary */}
            <div className="flex flex-col justify-between border-t border-zinc-200 bg-zinc-50 p-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:p-8">
              <div>
                <h3 className="text-sm font-semibold text-[#09090B]">
                  สรุปรายการสั่งซื้อ ({cartTotals.itemCount} ชิ้น)
                </h3>
                <ul className="mt-4 divide-y divide-zinc-200">
                  {cart.map((entry) => {
                    const product = products.find((p) => p.id === entry.productId);
                    if (!product) return null;
                    return (
                      <li
                        key={`${entry.productId}-${entry.size}`}
                        className="flex justify-between gap-3 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-zinc-900">
                            {product.name}
                          </p>
                          <p className="text-zinc-500">
                            EU {entry.size} · จำนวน {entry.quantity}
                          </p>
                        </div>
                        <span className="tabular-nums font-medium text-zinc-900 shrink-0">
                          {formatTHB(product.price * entry.quantity)}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm">
                  <div className="flex justify-between text-zinc-600">
                    <span>ยอดรวมสินค้า</span>
                    <span className="tabular-nums">{formatTHB(cartTotals.subtotal)}</span>
                  </div>
                  {cartTotals.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>
                        ส่วนลด ({cartTotals.appliedPromo?.code})
                      </span>
                      <span className="tabular-nums">-{formatTHB(cartTotals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-600">
                    <span>ค่าจัดส่ง</span>
                    <span className="tabular-nums">
                      {cartTotals.shippingFee === 0
                        ? 'ฟรี'
                        : formatTHB(cartTotals.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-300 pt-3 text-base font-semibold text-[#09090B]">
                    <span>ยอดชำระสุทธิ</span>
                    <span className="tabular-nums">{formatTHB(cartTotals.total)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {error && (
                  <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="h-12 w-full bg-[#09090B] text-sm font-medium text-white transition-colors hover:bg-zinc-800 cursor-pointer"
                >
                  ยืนยันคำสั่งซื้อ {formatTHB(cartTotals.total)}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
