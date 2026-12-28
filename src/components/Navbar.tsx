import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ViewPage } from '../types/store';

const NAV_ITEMS: { id: ViewPage; label: string }[] = [
  { id: 'home', label: 'หน้าแรก' },
  { id: 'collection', label: 'คอลเลกชัน' },
  { id: 'story', label: 'เรื่องราว' },
  { id: 'member', label: 'สมาชิก' },
  { id: 'admin', label: 'ผู้ดูแล' },
];

export const Navbar: React.FC = () => {
  const { activeView, setActiveView, cartTotals, setCartOpen, currentMember } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (view: ViewPage) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-display text-xl font-bold tracking-[0.14em] text-[#09090B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
        >
          SOLEVA
        </button>

        {/* Zone 2: 5 clean single-line text links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const displayLabel =
              item.id === 'member' && currentMember ? 'บัญชีของฉัน' : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 ${
                  isActive ? 'text-[#09090B] font-semibold' : ''
                }`}
              >
                {displayLabel}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#09090B]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#09090B] px-4 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
            aria-label={`เปิดตะกร้าสินค้า ${cartTotals.itemCount} ชิ้น`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>ตะกร้า</span>
            <span className="tabular-nums text-zinc-300">({cartTotals.itemCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 text-zinc-700 md:hidden cursor-pointer"
            aria-label="เมนูนำทาง"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-200 bg-white px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              const displayLabel =
                item.id === 'member' && currentMember ? 'บัญชีของฉัน' : item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex h-11 items-center justify-between border-b border-zinc-100 text-left text-sm cursor-pointer ${
                    isActive ? 'font-semibold text-[#09090B]' : 'text-zinc-600'
                  }`}
                >
                  <span>{displayLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
