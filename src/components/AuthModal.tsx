import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    login,
    registerMember,
    pendingCheckoutAfterAuth,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>(authModalMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(authModalMode);
    setError('');
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    if (authModalOpen) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const res = login(email, password);
      if (!res.ok) setError(res.message ?? 'ไม่สามารถเข้าสู่ระบบได้');
    } else {
      const res = registerMember({ name, email, password, phone, address, postalCode });
      if (!res.ok) setError(res.message ?? 'ไม่สามารถสมัครสมาชิกได้');
    }
  };

  const quickFillDemo = (demoEmail: string, demoPassword: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={closeAuthModal}
    >
      <div
        className="animate-fade-up relative max-h-[90vh] w-full max-w-md overflow-y-auto bg-white p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer"
          aria-label="ปิดหน้าต่างสมาชิก"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-display text-sm font-bold tracking-[0.14em] text-[#09090B]">
          SOLEVA
        </p>
        <h2
          id="auth-modal-title"
          className="mt-2 font-display text-2xl font-semibold text-[#09090B]"
        >
          {mode === 'register' ? 'สมัครสมาชิกใหม่' : 'เข้าสู่ระบบสมาชิก'}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          {pendingCheckoutAfterAuth
            ? 'เพื่อยืนยันคำสั่งซื้อและช่องทางชำระเงิน กรุณาสมัครสมาชิกหรือเข้าสู่ระบบก่อนดำเนินการต่อ'
            : 'สมัครสมาชิกฟรีเพื่อสั่งซื้อสินค้า ติดตามพัสดุ และใช้โค้ดส่วนลดพิเศษ'}
        </p>

        {/* Segmented tabs */}
        <div className="mt-5 grid grid-cols-2 border-b border-zinc-200 text-sm">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`pb-2.5 font-medium cursor-pointer transition-colors ${
              mode === 'register'
                ? 'border-b-2 border-[#09090B] text-[#09090B]'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            สมัครสมาชิก
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`pb-2.5 font-medium cursor-pointer transition-colors ${
              mode === 'login'
                ? 'border-b-2 border-[#09090B] text-[#09090B]'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            เข้าสู่ระบบ
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                ชื่อ - นามสกุล *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น กิตติพงศ์ ใจดี"
                className="h-10 w-full border border-zinc-200 px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              อีเมล *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-10 w-full border border-zinc-200 px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              รหัสผ่าน *
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="อย่างน้อย 4 ตัวอักษร"
              className="h-10 w-full border border-zinc-200 px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            />
          </div>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    เบอร์โทรศัพท์
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08x-xxx-xxxx"
                    className="h-10 w-full border border-zinc-200 px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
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
                    placeholder="10110"
                    className="h-10 w-full border border-zinc-200 px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ที่อยู่จัดส่ง
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด"
                  className="w-full border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </>
          )}

          {error && (
            <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="h-11 w-full bg-[#09090B] text-sm font-medium text-white transition-colors hover:bg-zinc-800 cursor-pointer"
          >
            {mode === 'register' ? 'สมัครสมาชิกและดำเนินการต่อ' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        {/* Demo quick fill for review convenience */}
        <div className="mt-5 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
          <p className="font-medium text-zinc-700">บัญชีทดลองใช้งาน</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => quickFillDemo('nattapong@mail.com', 'password')}
              className="border border-zinc-200 px-2.5 py-1.5 text-[11px] text-zinc-700 hover:border-zinc-900 cursor-pointer"
            >
              สมาชิก: nattapong@mail.com
            </button>
            <button
              type="button"
              onClick={() => quickFillDemo('admin@soleva.co.th', 'admin')}
              className="border border-zinc-200 px-2.5 py-1.5 text-[11px] text-zinc-700 hover:border-zinc-900 cursor-pointer"
            >
              แอดมิน: admin@soleva.co.th
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
