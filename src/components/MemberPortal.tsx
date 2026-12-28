import React, { useEffect, useState } from 'react';
import { LogOut, Package, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatTHB,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../data/seedData';

export const MemberPortal: React.FC = () => {
  const {
    currentMember,
    orders,
    openAuthModal,
    logout,
    updateProfile,
    setActiveView,
  } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentMember) {
      setName(currentMember.name);
      setPhone(currentMember.phone);
      setAddress(currentMember.address);
      setPostalCode(currentMember.postalCode);
    }
  }, [currentMember]);

  if (!currentMember) {
    return (
      <section className="mx-auto max-w-[1280px] px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-xl border border-zinc-200 bg-white p-10 text-center">
          <User className="mx-auto h-9 w-9 stroke-[1.25] text-zinc-400" />
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#09090B]">
            พื้นที่สมาชิก SOLEVA
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600">
            คุณสามารถเลือกชมรองเท้าและหยิบสินค้าใส่ตะกร้าได้โดยไม่จำเป็นต้องสมัครสมาชิก
            แต่หากต้องการสั่งซื้อและชำระเงินจริง กรุณาสมัครสมาชิกเพื่อบันทึกที่อยู่และติดตามสถานะพัสดุ
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => openAuthModal('register', false)}
              className="h-11 bg-[#09090B] px-6 text-sm font-medium text-white hover:bg-zinc-800 cursor-pointer"
            >
              สมัครสมาชิกใหม่
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('login', false)}
              className="h-11 border border-zinc-300 px-6 text-sm font-medium text-zinc-900 hover:border-zinc-900 cursor-pointer"
            >
              เข้าสู่ระบบ
            </button>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-zinc-100 pt-6 text-left text-xs text-zinc-500">
            <div>
              <p className="font-semibold text-zinc-900">01. ตะกร้าต่อเนื่อง</p>
              <p className="mt-1">บันทึกสินค้าที่เลือกไว้ข้ามหน้าได้ทันที</p>
            </div>
            <div>
              <p className="font-semibold text-zinc-900">02. โค้ดส่วนลด</p>
              <p className="mt-1">รับสิทธิ์โปรโมชั่นสมาชิก WELCOME10</p>
            </div>
            <div>
              <p className="font-semibold text-zinc-900">03. หลายช่องทางจ่าย</p>
              <p className="mt-1">PromptPay, บัตร, โอนเงิน และ COD</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const myOrders = orders.filter((o) => o.memberId === currentMember.id);
  const totalSpent = myOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    updateProfile({ name, phone, address, postalCode });
    window.setTimeout(() => setSaving(false), 300);
  };

  return (
    <section className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-zinc-500">
            {currentMember.role === 'admin' ? 'ผู้ดูแลระบบ' : 'สมาชิก SOLEVA'} · เข้าร่วมเมื่อ{' '}
            {currentMember.joinedAt}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#09090B]">
            สวัสดี, {currentMember.name}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {currentMember.role === 'admin' && (
            <button
              type="button"
              onClick={() => setActiveView('admin')}
              className="h-10 border border-zinc-900 px-4 text-xs font-medium text-[#09090B] hover:bg-zinc-900 hover:text-white cursor-pointer"
            >
              เปิดระบบแอดมิน
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex h-10 items-center gap-2 border border-zinc-200 px-4 text-xs font-medium text-zinc-700 hover:border-zinc-900 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {/* Compact stats */}
      <div className="grid grid-cols-1 gap-6 border-b border-zinc-200 py-6 sm:grid-cols-3">
        <div>
          <p className="text-xs text-zinc-500">จำนวนคำสั่งซื้อ</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#09090B]">
            {myOrders.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">ยอดสั่งซื้อสะสม</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#09090B]">
            {formatTHB(totalSpent)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">สถานะบัญชี</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">ใช้งานปกติ</p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Profile form */}
        <form onSubmit={handleSave} className="space-y-4 lg:col-span-4">
          <h2 className="font-display text-lg font-semibold text-[#09090B]">
            ข้อมูลส่วนตัวและที่อยู่จัดส่ง
          </h2>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">อีเมล</label>
            <input
              type="email"
              value={currentMember.email}
              disabled
              className="h-10 w-full border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              ชื่อ - นามสกุล
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                เบอร์โทรศัพท์
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                รหัสไปรษณีย์
              </label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              ที่อยู่จัดส่ง
            </label>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-10 w-full bg-[#09090B] text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
          >
            {saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
          </button>
        </form>

        {/* Orders history */}
        <div className="lg:col-span-8">
          <h2 className="font-display text-lg font-semibold text-[#09090B]">
            ประวัติคำสั่งซื้อ
          </h2>
          {myOrders.length === 0 ? (
            <div className="mt-4 border border-zinc-200 bg-white p-12 text-center">
              <Package className="mx-auto h-8 w-8 stroke-[1.25] text-zinc-300" />
              <p className="mt-3 text-sm text-zinc-700">ยังไม่มีประวัติคำสั่งซื้อ</p>
              <button
                type="button"
                onClick={() => setActiveView('collection')}
                className="mt-4 h-10 bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
              >
                เลือกซื้อรองเท้า
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {myOrders.map((order) => {
                const statusInfo = ORDER_STATUS_LABELS[order.status];
                return (
                  <div
                    key={order.id}
                    className="border border-zinc-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[#09090B]">
                          {order.orderNumber}
                        </span>
                        <span aria-hidden="true" className="text-zinc-300">·</span>
                        <span className="text-zinc-500">
                          {new Date(order.createdAt).toLocaleDateString('th-TH', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span aria-hidden="true" className="text-zinc-300">·</span>
                        <span className="text-zinc-600">
                          {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                        </span>
                      </div>
                      <span className={`font-semibold ${statusInfo.className}`}>
                        {statusInfo.label}
                      </span>
                    </div>

                    <div className="divide-y divide-zinc-100 py-2">
                      {order.items.map((item) => (
                        <div
                          key={`${item.productId}-${item.size}`}
                          className="flex items-center justify-between gap-3 py-2 text-sm"
                        >
                          <div>
                            <p className="font-medium text-[#09090B]">{item.name}</p>
                            <p className="text-xs text-zinc-500">
                              EU {item.size} × {item.quantity}
                            </p>
                          </div>
                          <span className="tabular-nums text-zinc-800">
                            {formatTHB(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-sm">
                      <span className="text-xs text-zinc-500">
                        {order.promoCode ? `ใช้โค้ด ${order.promoCode}` : 'ไม่มีโค้ดส่วนลด'}
                      </span>
                      <span className="tabular-nums font-semibold text-[#09090B]">
                        ยอดสุทธิ {formatTHB(order.total)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
