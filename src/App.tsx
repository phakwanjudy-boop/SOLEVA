import React, { useMemo, useState } from 'react';
import { ArrowRight, Plus, Search, X } from 'lucide-react';
import { AdminConsole } from './components/AdminConsole';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { MemberPortal } from './components/MemberPortal';
import { Navbar } from './components/Navbar';
import { ProductImage } from './components/ProductImage';
import { ProductModal } from './components/ProductModal';
import { StoreProvider, useStore } from './context/StoreContext';
import { formatTHB, HERO_IMAGE } from './data/seedData';
import { Product, ProductCategory } from './types/store';

type CategoryFilter = 'All' | ProductCategory;
type SortOption = 'featured' | 'price_asc' | 'price_desc';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'All', label: 'ทั้งหมด' },
  { id: 'Sneakers', label: 'Sneakers' },
  { id: 'Boots', label: 'Boots' },
  { id: 'Loafers', label: 'Loafers' },
  { id: 'Trail', label: 'Trail' },
];

const SIZE_GUIDE = [
  { eu: 36, cm: '22.5' },
  { eu: 37, cm: '23.0' },
  { eu: 38, cm: '24.0' },
  { eu: 39, cm: '24.5' },
  { eu: 40, cm: '25.5' },
  { eu: 41, cm: '26.0' },
  { eu: 42, cm: '27.0' },
  { eu: 43, cm: '27.5' },
  { eu: 44, cm: '28.5' },
];

const ProductCard: React.FC<{
  product: Product;
  onOpen: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}> = ({ product, onOpen, onQuickAdd }) => {
  const isOut = product.stock <= 0;
  return (
    <article className="group flex flex-col">
      <div
        onClick={() => onOpen(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F4F5] cursor-pointer"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          objectPosition={product.imagePosition}
          className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <button
          type="button"
          disabled={isOut}
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product);
          }}
          className="absolute bottom-3 right-3 inline-flex h-9 items-center gap-1.5 bg-white/95 px-3 text-xs font-medium text-[#09090B] shadow-sm transition-all duration-200 hover:bg-[#09090B] hover:text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={`เพิ่ม ${product.name} ลงตะกร้า`}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{isOut ? 'หมด' : 'ใส่ตะกร้า'}</span>
        </button>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>{product.category}</span>
            {product.tag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-800">{product.tag}</span>
              </>
            )}
            {isOut && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-red-700 font-medium">สินค้าหมด</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpen(product)}
            className="mt-1 text-left font-display text-base font-semibold text-[#09090B] hover:underline cursor-pointer"
          >
            {product.name}
          </button>
          <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">{product.subtitle}</p>
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-[15px] font-semibold text-[#09090B]">
              {formatTHB(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="tabular-nums text-xs text-zinc-400 line-through">
                {formatTHB(product.compareAtPrice)}
              </span>
            )}
          </div>
          <span className="tabular-nums text-xs text-zinc-500">
            คงเหลือ {product.stock}
          </span>
        </div>
      </div>
    </article>
  );
};

const StorefrontContent: React.FC = () => {
  const {
    products,
    promotions,
    activeView,
    setActiveView,
    setSelectedProduct,
    addToCart,
    setCartOpen,
    openAuthModal,
    currentMember,
    toasts,
    dismissToast,
  } = useStore();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const leadPromo = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return promotions.find((p) => p.active && p.expiresAt >= today) ?? null;
  }, [promotions]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = categoryFilter === 'All' || p.category === categoryFilter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.colorway.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, categoryFilter, searchQuery, sortBy]);

  const handleQuickAdd = (product: Product) => {
    const defaultSize = product.sizes.includes(40)
      ? 40
      : product.sizes[0] ?? 40;
    const ok = addToCart(product.id, defaultSize, 1);
    if (ok) setCartOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#09090B]">
      {/* Slim dismissible promo bar (<= 36px) */}
      {!bannerDismissed && leadPromo && (
        <div className="relative flex h-9 items-center justify-center bg-[#09090B] px-10 text-[11px] font-medium text-zinc-100">
          <p className="truncate">
            {leadPromo.title} — ใช้โค้ด{' '}
            <span className="font-mono font-semibold text-white">{leadPromo.code}</span>{' '}
            เมื่อชำระเงิน · จัดส่งฟรีครบ ฿4,000
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            className="absolute right-3 inline-flex h-7 w-7 items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
            aria-label="ปิดแถบโปรโมชั่น"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <Navbar />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            {/* Section 1: Editorial Apparel & Footwear Hero */}
            <section className="relative w-full overflow-hidden bg-[#18181B]">
              <div className="relative h-[70vh] min-h-[480px] max-h-[680px] w-full">
                <img
                  src={HERO_IMAGE}
                  alt="SOLEVA เครื่องแต่งกายและรองเท้าสไตล์มินิมอล"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-[50%_72%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15" />

                <div className="absolute inset-0 mx-auto flex max-w-[1280px] flex-col justify-end px-6 pb-14 lg:px-10 lg:pb-16">
                  <div className="max-w-xl text-white">
                    <p className="text-xs font-medium tracking-[0.08em] text-zinc-200">
                      SOLEVA · Footwear &amp; Apparel Archive 2026
                    </p>
                    <h1
                      className="mt-3 font-display font-semibold leading-[1.08] tracking-tight text-white"
                      style={{
                        fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)',
                        textWrap: 'balance',
                      }}
                    >
                      รองเท้าที่เกิดมาเพื่อทุกการแต่งกาย
                    </h1>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-200 sm:text-base">
                      เส้นสายที่เรียบง่ายและวัสดุหนังแท้คัดพิเศษ สำหรับจับคู่กับเสื้อผ้าในชีวิตประจำวัน
                      เลือกชมและใส่ตะกร้าได้ทันที สมัครสมาชิกเมื่อพร้อมชำระเงิน
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveView('collection');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex h-11 items-center gap-2 bg-white px-6 text-sm font-medium text-[#09090B] transition-colors hover:bg-zinc-200 cursor-pointer whitespace-nowrap"
                      >
                        <span>เลือกชมคอลเลกชัน</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      {!currentMember && (
                        <button
                          type="button"
                          onClick={() => openAuthModal('register', false)}
                          className="inline-flex h-11 items-center border border-white/50 px-5 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
                        >
                          สมัครสมาชิก (ไม่บังคับ)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Featured Collection Grid */}
            <section className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10 lg:py-20">
              <div className="flex flex-col gap-5 border-b border-zinc-200 pb-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-[#09090B] sm:text-3xl">
                    คอลเลกชันประจำฤดูกาล
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-500">
                    6 ซิลลูเอตหลักที่ออกแบบให้สอดรับกับเครื่องแต่งกายทุกสไตล์
                  </p>
                </div>

                {/* Interactive category filter buttons */}
                <div className="flex items-center gap-1 overflow-x-auto bg-zinc-100 p-1">
                  {CATEGORY_TABS.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className={`h-8 px-3 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        categoryFilter === cat.id
                          ? 'bg-white text-[#09090B] shadow-sm'
                          : 'text-zinc-600 hover:text-[#09090B]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.slice(0, 6).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpen={setSelectedProduct}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <div className="py-16 text-center text-sm text-zinc-500">
                  ไม่พบสินค้าในหมวดหมู่นี้
                </div>
              )}
            </section>

            {/* Section 3: Apparel Philosophy & Craftsmanship */}
            <section className="border-t border-zinc-200 bg-white">
              <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-stretch lg:grid-cols-12">
                <div className="flex flex-col justify-center px-6 py-16 lg:col-span-6 lg:px-10 lg:py-20">
                  <p className="text-xs font-medium text-zinc-500">
                    ปรัชญาการออกแบบเครื่องแต่งกาย
                  </p>
                  <h2
                    className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#09090B]"
                    style={{ textWrap: 'balance' }}
                  >
                    สัดส่วนที่สมดุลระหว่างรองเท้าและเสื้อผ้า
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-600">
                    SOLEVA เริ่มต้นจากการมองรองเท้าเป็นส่วนหนึ่งของโครงสร้างชุด ไม่ใช่แค่อุปกรณ์เสริม
                    ทุกรุ่นจึงถูกเลือกโทนสีกลางและวัสดุผิวด้านที่กลมกลืนกับกางเกงเทเลอร์ เดนิม
                    และเสื้อผ้าลำลองได้อย่างลงตัว
                  </p>

                  <div className="mt-10 grid grid-cols-3 gap-6 border-t border-zinc-200 pt-7">
                    <div>
                      <p className="font-display text-lg font-semibold text-[#09090B]">
                        01. ไม่บังคับสมาชิก
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                        เดินชมสินค้าและใส่ตะกร้าได้อิสระ สมัครเฉพาะตอนสั่งซื้อจริง
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#09090B]">
                        02. ชำระหลายช่องทาง
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                        รองรับ PromptPay QR บัตรเครดิต โอนธนาคาร และเก็บเงินปลายทาง
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold text-[#09090B]">
                        03. ส่งฟรี ฿4,000+
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                        จัดส่งด่วนทั่วไทยพร้อมสิทธิ์เปลี่ยนไซส์ได้ภายใน 14 วัน
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative min-h-[340px] bg-[#F4F4F5] lg:col-span-6">
                  <ProductImage
                    src="/src/assets/images/shoe_court_classic_1798423324659.jpg"
                    alt="รายละเอียดงานตัดเย็บหนังแท้ SOLEVA Court Classic"
                    className="h-full w-full"
                  />
                </div>
              </div>
            </section>
          </>
        )}

        {activeView === 'collection' && (
          <section className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10">
            <div className="flex flex-col gap-5 border-b border-zinc-200 pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs text-zinc-500">Catalog · {filteredProducts.length} รายการ</p>
                <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#09090B]">
                  รองเท้าทั้งหมด
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ค้นหารุ่น หรือสี..."
                    className="h-10 w-full border border-zinc-200 bg-white pl-9 pr-3 text-xs focus:border-zinc-900 focus:outline-none"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-10 border border-zinc-200 bg-white px-3 text-xs text-zinc-800 focus:border-zinc-900 focus:outline-none cursor-pointer"
                >
                  <option value="featured">แนะนำ</option>
                  <option value="price_asc">ราคา: ต่ำไปสูง</option>
                  <option value="price_desc">ราคา: สูงไปต่ำ</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-1 overflow-x-auto bg-zinc-100 p-1 w-fit max-w-full">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`h-8 px-4 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    categoryFilter === cat.id
                      ? 'bg-white text-[#09090B] shadow-sm'
                      : 'text-zinc-600 hover:text-[#09090B]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpen={setSelectedProduct}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="py-20 text-center text-sm text-zinc-500">
                ไม่พบสินค้าที่ตรงกับเงื่อนไขการค้นหา
              </div>
            )}
          </section>
        )}

        {activeView === 'story' && (
          <section className="mx-auto max-w-[1280px] px-6 py-12 lg:px-10">
            <div className="grid grid-cols-1 gap-10 border-b border-zinc-200 pb-14 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs text-zinc-500">About SOLEVA</p>
                <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#09090B] sm:text-4xl">
                  ออกแบบเพื่อการสวมใส่ร่วมกับเสื้อผ้าในทุกฤดูกาล
                </h1>
                <p className="mt-5 text-sm leading-relaxed text-zinc-600">
                  เราเชื่อว่ารองเท้าที่ดีไม่ควรแย่งซีนเครื่องแต่งกาย แต่ควรเติมเต็มบุคลิกภาพให้สมบูรณ์ขึ้น
                  ทุกคู่ของ SOLEVA จึงพัฒนาจากรูปทรงเท้าคนเอเชีย ใช้วัสดุหนังลูกวัว ผ้าตาข่ายระบายอากาศ
                  และพื้นยางสูตรพิเศษที่รองรับการเดินในเมืองได้ตลอดวัน
                </p>
                <p className="mt-4 text-sm leading-relaxed text-zinc-600">
                  สำหรับการสั่งซื้อออนไลน์ คุณสามารถสำรวจสินค้า เปรียบเทียบไซส์ และหยิบสินค้าใส่ตะกร้าได้อิสระ
                  โดยระบบจะเชิญให้สมัครสมาชิกเฉพาะขั้นตอนยืนยันการชำระเงินเท่านั้น
                  เพื่อความปลอดภัยของข้อมูลจัดส่งและการติดตามสถานะพัสดุ
                </p>
              </div>
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4F4F5] lg:col-span-6">
                <ProductImage
                  src={HERO_IMAGE}
                  alt="SOLEVA Editorial Lookbook"
                  className="h-full w-full"
                />
              </div>
            </div>

            <div className="mt-12">
              <h2 className="font-display text-2xl font-semibold text-[#09090B]">
                ตารางเทียบไซส์ (EU – CM)
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                แนะนำให้วัดความยาวเท้าจากส้นถึงปลายนิ้วยาวที่สุด แล้วเผื่อ 0.5 ซม. เพื่อความสบาย
              </p>
              <div className="mt-5 overflow-x-auto border border-zinc-200 bg-white">
                <table className="w-full min-w-[540px] text-center text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500">
                      <th className="px-4 py-3 text-left">ขนาด</th>
                      {SIZE_GUIDE.map((s) => (
                        <th key={s.eu} className="px-3 py-3 tabular-nums">
                          EU {s.eu}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-3 text-left text-xs font-medium text-zinc-700">
                        ความยาวเท้า (ซม.)
                      </td>
                      {SIZE_GUIDE.map((s) => (
                        <td key={s.eu} className="px-3 py-3 tabular-nums text-zinc-900">
                          {s.cm}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeView === 'member' && <MemberPortal />}
        {activeView === 'admin' && <AdminConsole />}
      </main>

      {/* Section 4: Minimalist Footer */}
      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-6 py-12 md:flex-row md:items-start md:justify-between lg:px-10">
          <div>
            <p className="font-display text-lg font-bold tracking-[0.14em] text-[#09090B]">
              SOLEVA
            </p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-zinc-500">
              รองเท้าและเครื่องแต่งกายสไตล์มินิมอล ออกแบบสำหรับชีวิตเมือง
              เปิดให้ชมสินค้าอิสระ และชำระเงินได้หลายช่องทางสำหรับสมาชิก
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-[#09090B]">เมนูหลัก</p>
              <div className="flex flex-col gap-1.5 text-zinc-500">
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left hover:text-zinc-900 cursor-pointer"
                >
                  หน้าแรก
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('collection');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left hover:text-zinc-900 cursor-pointer"
                >
                  คอลเลกชันทั้งหมด
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('story');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left hover:text-zinc-900 cursor-pointer"
                >
                  เรื่องราว &amp; เทียบไซส์
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[#09090B]">สมาชิก &amp; ร้านค้า</p>
              <div className="flex flex-col gap-1.5 text-zinc-500">
                <button
                  type="button"
                  onClick={() => setActiveView('member')}
                  className="text-left hover:text-zinc-900 cursor-pointer"
                >
                  พื้นที่สมาชิก
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('admin')}
                  className="text-left hover:text-zinc-900 cursor-pointer"
                >
                  ระบบแอดมิน
                </button>
                <span className="text-zinc-400">ส่งฟรีครบ ฿4,000</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[#09090B]">ช่องทางชำระเงิน</p>
              <p className="leading-relaxed text-zinc-500">
                PromptPay QR · บัตรเครดิต/เดบิต
                <br />
                โอนเงินผ่านธนาคาร · เก็บเงินปลายทาง
              </p>
            </div>
          </div>
        </div>
        <div className="border-t border-zinc-100">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-6 py-4 text-[11px] text-zinc-400 lg:px-10">
            <span>© 2026 SOLEVA Studio. All rights reserved.</span>
            <span>สุขุมวิท 49, กรุงเทพมหานคร</span>
          </div>
        </div>
      </footer>

      {/* Overlays & Modals */}
      <ProductModal />
      <CartDrawer />
      <AuthModal />
      <CheckoutModal />

      {/* Subtle Toast Stack */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up flex items-center gap-3 border px-4 py-2.5 text-xs font-medium shadow-lg ${
              toast.tone === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : toast.tone === 'success'
                  ? 'border-zinc-800 bg-[#09090B] text-white'
                  : 'border-zinc-200 bg-white text-zinc-900'
            }`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="opacity-60 hover:opacity-100 cursor-pointer"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <StorefrontContent />
    </StoreProvider>
  );
}
