import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, formatTHB } from '../data/seedData';
import { ProductImage } from './ProductImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    cartOpen,
    setCartOpen,
    cartTotals,
    updateCartQty,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
    proceedToCheckout,
    currentMember,
    promotions,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    if (cartOpen) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - Math.max(0, cartTotals.subtotal - cartTotals.discount)
  );
  const progressPct = Math.min(
    100,
    Math.round(
      (Math.max(0, cartTotals.subtotal - cartTotals.discount) / FREE_SHIPPING_THRESHOLD) * 100
    )
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    if (!res.ok) {
      setPromoError(res.message ?? 'ไม่สามารถใช้โค้ดนี้ได้');
    } else {
      setPromoError('');
      setPromoInput('');
    }
  };

  const activePromos = promotions.filter((p) => p.active);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={() => setCartOpen(false)}
    >
      <aside
        className="animate-drawer flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="ตะกร้าสินค้า"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-6">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-semibold text-[#09090B]">
              ตะกร้าสินค้า
            </h2>
            <span className="text-sm tabular-nums text-zinc-500">
              ({cartTotals.itemCount})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
            aria-label="ปิดตะกร้าสินค้า"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && (
          <div className="border-b border-zinc-100 bg-zinc-50 px-6 py-3">
            <p className="text-xs text-zinc-700">
              {remainingForFreeShipping === 0
                ? 'คุณได้รับสิทธิ์จัดส่งฟรีแล้ว'
                : `ซื้อเพิ่มอีก ${formatTHB(remainingForFreeShipping)} เพื่อรับสิทธิ์จัดส่งฟรี`}
            </p>
            <div className="mt-2 h-1 w-full overflow-hidden bg-zinc-200">
              <div
                className="h-full bg-[#09090B] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-9 w-9 stroke-[1.25] text-zinc-300" />
              <p className="mt-3 text-sm font-medium text-zinc-800">
                ยังไม่มีสินค้าในตะกร้า
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                เลือกชมรองเท้าและเพิ่มลงตะกร้าได้ทันทีโดยไม่ต้องสมัครสมาชิกก่อน
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-6 h-10 bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
              >
                เลือกชมสินค้า
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {cart.map((entry) => {
                const product = products.find((p) => p.id === entry.productId);
                if (!product) return null;
                return (
                  <li key={`${entry.productId}-${entry.size}`} className="flex gap-4 py-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden bg-[#F4F4F5]">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        objectPosition={product.imagePosition}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#09090B]">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-500">
                            EU {entry.size} · {product.colorway}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(entry.productId, entry.size)}
                          className="p-1 text-zinc-400 hover:text-red-700 cursor-pointer"
                          aria-label={`ลบ ${product.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-zinc-200">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(entry.productId, entry.size, entry.quantity - 1)
                            }
                            className="inline-flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                            aria-label="ลดจำนวน"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-medium tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(entry.productId, entry.size, entry.quantity + 1)
                            }
                            className="inline-flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                            aria-label="เพิ่มจำนวน"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="tabular-nums text-sm font-semibold text-[#09090B]">
                          {formatTHB(product.price * entry.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer summary */}
        {cart.length > 0 && (
          <div className="border-t border-zinc-200 bg-white px-6 py-5 space-y-4">
            {/* Promo code input */}
            <div>
              {cartTotals.appliedPromo ? (
                <div className="flex items-center justify-between border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs">
                  <div>
                    <span className="font-mono font-semibold text-[#09090B]">
                      {cartTotals.appliedPromo.code}
                    </span>
                    <span className="ml-2 text-zinc-600">
                      {cartTotals.appliedPromo.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="text-zinc-500 hover:text-red-700 cursor-pointer whitespace-nowrap shrink-0 ml-2"
                  >
                    ยกเลิก
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      if (promoError) setPromoError('');
                    }}
                    placeholder="กรอกโค้ดส่วนลด (เช่น WELCOME10)"
                    className="h-10 flex-1 border border-zinc-200 px-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 border border-zinc-900 px-4 text-xs font-medium text-[#09090B] hover:bg-zinc-900 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    ใช้โค้ด
                  </button>
                </form>
              )}
              {promoError && <p className="mt-1.5 text-xs text-red-700">{promoError}</p>}
              {!cartTotals.appliedPromo && activePromos.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-500">
                  <span>โค้ดที่ใช้ได้:</span>
                  {activePromos.slice(0, 3).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPromoInput(p.code);
                        const res = applyPromoCode(p.code);
                        setPromoError(res.ok ? '' : res.message ?? '');
                      }}
                      className="font-mono underline decoration-zinc-300 underline-offset-2 hover:text-zinc-900 cursor-pointer"
                    >
                      {p.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-1.5 border-t border-zinc-100 pt-3 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>ยอดรวมสินค้า</span>
                <span className="tabular-nums">{formatTHB(cartTotals.subtotal)}</span>
              </div>
              {cartTotals.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>ส่วนลดโปรโมชั่น</span>
                  <span className="tabular-nums">-{formatTHB(cartTotals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>ค่าจัดส่ง</span>
                <span className="tabular-nums">
                  {cartTotals.shippingFee === 0 ? 'ฟรี' : formatTHB(cartTotals.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-2.5 text-base font-semibold text-[#09090B]">
                <span>ยอดชำระสุทธิ</span>
                <span className="tabular-nums">{formatTHB(cartTotals.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={proceedToCheckout}
              className="h-11 w-full bg-[#09090B] text-sm font-medium text-white transition-colors hover:bg-zinc-800 cursor-pointer"
            >
              {currentMember
                ? 'ดำเนินการชำระเงิน'
                : 'สมัครสมาชิก / เข้าสู่ระบบ เพื่อชำระเงิน'}
            </button>
            {!currentMember && (
              <p className="text-center text-xs text-zinc-500">
                สินค้าในตะกร้าของคุณจะถูกบันทึกไว้หลังสมัครสมาชิก
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
