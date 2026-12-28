import React, { useMemo, useState } from 'react';
import {
  Lock,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatTHB,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  STUDIO_IMAGE_PRESETS,
} from '../data/seedData';
import {
  Member,
  MemberRole,
  MemberStatus,
  OrderStatus,
  Product,
  ProductCategory,
  PromoType,
  Promotion,
} from '../types/store';
import { ProductImage } from './ProductImage';

type AdminTab = 'products' | 'members' | 'promotions' | 'orders';

const CATEGORIES: ProductCategory[] = ['Sneakers', 'Boots', 'Loafers', 'Trail'];
const DEFAULT_SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44];

export const AdminConsole: React.FC = () => {
  const {
    currentMember,
    login,
    products,
    members,
    promotions,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    addMember,
    updateMember,
    deleteMember,
    addPromo,
    updatePromo,
    deletePromo,
    updateOrderStatus,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('products');
  const [search, setSearch] = useState('');

  // Admin login gate state
  const [adminEmail, setAdminEmail] = useState('admin@soleva.co.th');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pForm, setPForm] = useState({
    name: '',
    sku: '',
    subtitle: '',
    category: 'Sneakers' as ProductCategory,
    price: 3990,
    compareAtPrice: '',
    stock: 10,
    sizes: [38, 39, 40, 41, 42, 43],
    colorway: '',
    material: '',
    description: '',
    image: STUDIO_IMAGE_PRESETS[0].url,
    tag: '',
  });

  // Member modal state
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [memberFormError, setMemberFormError] = useState('');
  const [mForm, setMForm] = useState({
    name: '',
    email: '',
    password: 'password',
    phone: '',
    address: '',
    postalCode: '',
    role: 'member' as MemberRole,
    status: 'active' as MemberStatus,
  });

  // Promotion modal state
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<Promotion | null>(null);
  const [promoFormError, setPromoFormError] = useState('');
  const [prForm, setPrForm] = useState({
    code: '',
    title: '',
    type: 'percentage' as PromoType,
    value: 10,
    minSpend: 1500,
    active: true,
    expiresAt: '2027-06-30',
  });

  // Confirmation modal for deletes
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'product' | 'member' | 'promo';
    id: string;
    label: string;
  } | null>(null);

  // Selected order details modal
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const isAdmin = currentMember?.role === 'admin';

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const activePromos = promotions.filter((p) => p.active).length;
    return { revenue, orderCount: orders.length, memberCount: members.length, totalStock, activePromos };
  }, [orders, products, members, promotions]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
    );
  }, [members, search]);

  const filteredPromos = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return promotions;
    return promotions.filter(
      (p) => p.code.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)
    );
  }, [promotions, search]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.memberName.toLowerCase().includes(q) ||
        o.memberEmail.toLowerCase().includes(q)
    );
  }, [orders, search]);

  if (!isAdmin) {
    const handleAdminLogin = (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError('');
      const res = login(adminEmail, adminPassword);
      if (!res.ok) {
        setLoginError(res.message ?? 'ไม่สามารถเข้าสู่ระบบแอดมินได้');
        return;
      }
      const matched = members.find(
        (m) => m.email.toLowerCase() === adminEmail.trim().toLowerCase()
      );
      if (matched && matched.role !== 'admin') {
        setLoginError('บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ');
      }
    };

    return (
      <section className="mx-auto max-w-[1280px] px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-md border border-zinc-200 bg-white p-8">
          <Lock className="h-6 w-6 stroke-[1.5] text-zinc-700" />
          <h1 className="mt-3 font-display text-2xl font-semibold text-[#09090B]">
            เข้าสู่ระบบผู้ดูแล (Admin)
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
            จัดการสมาชิก ราคาสินค้า จำนวนสต็อก โปรโมชั่น และตรวจสอบคำสั่งซื้อของแบรนด์ SOLEVA
          </p>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                อีเมลแอดมิน
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                รหัสผ่าน
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="กรอกรหัสผ่านแอดมิน"
                className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="h-11 w-full bg-[#09090B] text-sm font-medium text-white hover:bg-zinc-800 cursor-pointer"
            >
              เข้าสู่ระบบผู้ดูแล
            </button>
          </form>

          <div className="mt-5 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
            <p>บัญชีทดสอบแอดมิน:</p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-zinc-700">
                admin@soleva.co.th / admin
              </span>
              <button
                type="button"
                onClick={() => {
                  setAdminEmail('admin@soleva.co.th');
                  setAdminPassword('admin');
                }}
                className="border border-zinc-200 px-2.5 py-1 text-[11px] text-zinc-700 hover:border-zinc-900 cursor-pointer"
              >
                กรอกอัตโนมัติ
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Open Product Modal
  const openAddProduct = () => {
    setEditingProduct(null);
    setPForm({
      name: '',
      sku: `SLV-NEW-${String(products.length + 1).padStart(3, '0')}`,
      subtitle: '',
      category: 'Sneakers',
      price: 3990,
      compareAtPrice: '',
      stock: 10,
      sizes: [38, 39, 40, 41, 42, 43],
      colorway: 'Chalk / Charcoal',
      material: 'Full-Grain Leather',
      description: '',
      image: STUDIO_IMAGE_PRESETS[0].url,
      tag: '',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setPForm({
      name: product.name,
      sku: product.sku,
      subtitle: product.subtitle,
      category: product.category,
      price: product.price,
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      stock: product.stock,
      sizes: product.sizes,
      colorway: product.colorway,
      material: product.material,
      description: product.description,
      image: product.image,
      tag: product.tag ?? '',
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: pForm.name.trim(),
      sku: pForm.sku.trim().toUpperCase(),
      subtitle: pForm.subtitle.trim() || 'รองเท้าสไตล์มินิมอลจาก SOLEVA',
      category: pForm.category,
      price: Math.max(0, Number(pForm.price) || 0),
      compareAtPrice: pForm.compareAtPrice ? Number(pForm.compareAtPrice) : undefined,
      stock: Math.max(0, Math.floor(Number(pForm.stock) || 0)),
      sizes: pForm.sizes.length > 0 ? [...pForm.sizes].sort((a, b) => a - b) : [40, 41, 42],
      colorway: pForm.colorway.trim() || 'Standard',
      material: pForm.material.trim() || 'Synthetic & Leather',
      description: pForm.description.trim() || 'ดีไซน์ร่วมสมัยสำหรับทุกการแต่งกาย',
      image: pForm.image.trim() || STUDIO_IMAGE_PRESETS[0].url,
      tag: pForm.tag.trim() || undefined,
      featured: true,
    };
    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
    } else {
      addProduct(payload);
    }
    setProductModalOpen(false);
  };

  // Open Member Modal
  const openAddMember = () => {
    setEditingMember(null);
    setMemberFormError('');
    setMForm({
      name: '',
      email: '',
      password: 'password',
      phone: '',
      address: '',
      postalCode: '',
      role: 'member',
      status: 'active',
    });
    setMemberModalOpen(true);
  };

  const openEditMember = (member: Member) => {
    setEditingMember(member);
    setMemberFormError('');
    setMForm({
      name: member.name,
      email: member.email,
      password: member.password,
      phone: member.phone,
      address: member.address,
      postalCode: member.postalCode,
      role: member.role,
      status: member.status,
    });
    setMemberModalOpen(true);
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    setMemberFormError('');
    if (editingMember) {
      const res = updateMember(editingMember.id, mForm);
      if (!res.ok) {
        setMemberFormError(res.message ?? 'บันทึกไม่สำเร็จ');
        return;
      }
    } else {
      const res = addMember(mForm);
      if (!res.ok) {
        setMemberFormError(res.message ?? 'เพิ่มสมาชิกไม่สำเร็จ');
        return;
      }
    }
    setMemberModalOpen(false);
  };

  // Open Promo Modal
  const openAddPromo = () => {
    setEditingPromo(null);
    setPromoFormError('');
    setPrForm({
      code: '',
      title: '',
      type: 'percentage',
      value: 10,
      minSpend: 1500,
      active: true,
      expiresAt: '2027-06-30',
    });
    setPromoModalOpen(true);
  };

  const openEditPromo = (promo: Promotion) => {
    setEditingPromo(promo);
    setPromoFormError('');
    setPrForm({
      code: promo.code,
      title: promo.title,
      type: promo.type,
      value: promo.value,
      minSpend: promo.minSpend,
      active: promo.active,
      expiresAt: promo.expiresAt,
    });
    setPromoModalOpen(true);
  };

  const handleSavePromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoFormError('');
    const payload = {
      code: prForm.code.trim().toUpperCase(),
      title: prForm.title.trim(),
      type: prForm.type,
      value: Number(prForm.value) || 0,
      minSpend: Math.max(0, Number(prForm.minSpend) || 0),
      active: prForm.active,
      expiresAt: prForm.expiresAt,
    };
    const res = editingPromo
      ? updatePromo(editingPromo.id, payload)
      : addPromo(payload);
    if (!res.ok) {
      setPromoFormError(res.message ?? 'บันทึกโปรโมชั่นไม่สำเร็จ');
      return;
    }
    setPromoModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'product') deleteProduct(deleteTarget.id);
    if (deleteTarget.kind === 'member') deleteMember(deleteTarget.id);
    if (deleteTarget.kind === 'promo') deletePromo(deleteTarget.id);
    setDeleteTarget(null);
  };

  const toggleSizeSelection = (size: number) => {
    setPForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size].sort((a, b) => a - b),
    }));
  };

  const primaryAddAction = () => {
    if (tab === 'products') openAddProduct();
    if (tab === 'members') openAddMember();
    if (tab === 'promotions') openAddPromo();
  };

  const primaryAddLabel =
    tab === 'products'
      ? 'เพิ่มสินค้าใหม่'
      : tab === 'members'
        ? 'เพิ่มสมาชิกใหม่'
        : tab === 'promotions'
          ? 'สร้างโปรโมชั่น'
          : '';

  return (
    <section className="mx-auto max-w-[1280px] px-6 py-10 lg:px-10">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-zinc-500">ระบบหลังบ้าน · SOLEVA Admin Console</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#09090B]">
            จัดการร้านค้า
          </h1>
        </div>
        <p className="text-xs text-zinc-500">
          การแก้ไขราคา สต็อก โปรโมชั่น และสมาชิก จะอัปเดตหน้าร้านทันที
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-6 border-b border-zinc-200 py-6 md:grid-cols-4">
        <div>
          <p className="text-xs text-zinc-500">ยอดขายรวม</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#09090B]">
            {formatTHB(stats.revenue)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">สต็อกพร้อมขาย</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#09090B]">
            {stats.totalStock} <span className="text-sm font-normal text-zinc-500">คู่</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">สมาชิกทั้งหมด</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#09090B]">
            {stats.memberCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">โปรโมชั่นที่เปิดอยู่</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#09090B]">
            {stats.activePromos}
          </p>
        </div>
      </div>

      {/* Tabs & Toolbar */}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-6 overflow-x-auto border-b border-zinc-200 text-sm md:border-b-0">
          {(
            [
              { id: 'products', label: `สินค้า & สต็อก (${products.length})` },
              { id: 'members', label: `สมาชิก (${members.length})` },
              { id: 'promotions', label: `โปรโมชั่น (${promotions.length})` },
              { id: 'orders', label: `คำสั่งซื้อ (${orders.length})` },
            ] as { id: AdminTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSearch('');
              }}
              className={`border-b-2 pb-2.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === item.id
                  ? 'border-[#09090B] font-semibold text-[#09090B]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหารายการ..."
              className="h-10 w-full border border-zinc-200 bg-white pl-9 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
            />
          </div>
          {primaryAddLabel && (
            <button
              type="button"
              onClick={primaryAddAction}
              className="inline-flex h-10 items-center gap-1.5 bg-[#09090B] px-4 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-zinc-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{primaryAddLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-6 overflow-x-auto border border-zinc-200 bg-white">
        {tab === 'products' && (
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500">
                <th className="px-4 py-3">สินค้า</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">หมวดหมู่</th>
                <th className="px-4 py-3 text-right">ราคาขาย</th>
                <th className="px-4 py-3 text-center">จำนวนสต็อก</th>
                <th className="px-4 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden bg-[#F4F4F5]">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          objectPosition={product.imagePosition}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#09090B]">
                          {product.name}
                        </p>
                        <p className="truncate text-xs text-zinc-500">{product.colorway}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-600">
                    {product.sku}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-700">{product.category}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <p className="font-medium text-[#09090B]">{formatTHB(product.price)}</p>
                    {product.compareAtPrice && product.compareAtPrice > product.price && (
                      <p className="text-[11px] text-zinc-400 line-through">
                        {formatTHB(product.compareAtPrice)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(product.id, {
                            stock: Math.max(0, product.stock - 1),
                          })
                        }
                        className="inline-flex h-7 w-7 items-center justify-center border border-zinc-200 text-zinc-600 hover:border-zinc-900 cursor-pointer"
                        aria-label={`ลดสต็อก ${product.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span
                        className={`w-10 text-center tabular-nums text-xs font-semibold ${
                          product.stock === 0
                            ? 'text-red-700'
                            : product.stock <= 6
                              ? 'text-amber-700'
                              : 'text-zinc-900'
                        }`}
                      >
                        {product.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(product.id, { stock: product.stock + 1 })
                        }
                        className="inline-flex h-7 w-7 items-center justify-center border border-zinc-200 text-zinc-600 hover:border-zinc-900 cursor-pointer"
                        aria-label={`เพิ่มสต็อก ${product.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditProduct(product)}
                        className="inline-flex h-8 items-center gap-1 border border-zinc-200 px-2.5 text-xs text-zinc-700 hover:border-zinc-900 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>แก้ไข</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            kind: 'product',
                            id: product.id,
                            label: product.name,
                          })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center border border-zinc-200 text-zinc-500 hover:border-red-600 hover:text-red-700 cursor-pointer"
                        aria-label={`ลบ ${product.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-zinc-500">
                    ไม่พบสินค้าที่ตรงกับคำค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {tab === 'members' && (
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500">
                <th className="px-4 py-3">ชื่อสมาชิก</th>
                <th className="px-4 py-3">อีเมล / โทรศัพท์</th>
                <th className="px-4 py-3">บทบาท</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3 text-right">ยอดซื้อสะสม</th>
                <th className="px-4 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredMembers.map((member) => {
                const spent = orders
                  .filter((o) => o.memberId === member.id && o.status !== 'cancelled')
                  .reduce((sum, o) => sum + o.total, 0);
                return (
                  <tr key={member.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#09090B]">{member.name}</p>
                      <p className="text-xs text-zinc-500">สมัครเมื่อ {member.joinedAt}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="text-zinc-900">{member.email}</p>
                      <p className="text-zinc-500">{member.phone || '-'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-zinc-800">
                      {member.role === 'admin' ? 'ผู้ดูแลระบบ' : 'สมาชิกทั่วไป'}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      <span
                        className={
                          member.status === 'active'
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }
                      >
                        {member.status === 'active' ? 'ใช้งานปกติ' : 'ระงับการใช้งาน'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-sm text-zinc-900">
                      {formatTHB(spent)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditMember(member)}
                          className="inline-flex h-8 items-center gap-1 border border-zinc-200 px-2.5 text-xs text-zinc-700 hover:border-zinc-900 cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>แก้ไข</span>
                        </button>
                        <button
                          type="button"
                          disabled={currentMember.id === member.id}
                          onClick={() =>
                            setDeleteTarget({
                              kind: 'member',
                              id: member.id,
                              label: member.name,
                            })
                          }
                          className="inline-flex h-8 w-8 items-center justify-center border border-zinc-200 text-zinc-500 hover:border-red-600 hover:text-red-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-35"
                          aria-label={`ลบ ${member.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {tab === 'promotions' && (
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500">
                <th className="px-4 py-3">โค้ด</th>
                <th className="px-4 py-3">รายละเอียดโปรโมชั่น</th>
                <th className="px-4 py-3 text-right">ส่วนลด</th>
                <th className="px-4 py-3 text-right">ขั้นต่ำ</th>
                <th className="px-4 py-3 text-center">ใช้แล้ว</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredPromos.map((promo) => (
                <tr key={promo.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#09090B]">
                    {promo.code}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-zinc-900">{promo.title}</p>
                    <p className="text-xs text-zinc-500">หมดอายุ {promo.expiresAt}</p>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-medium text-[#09090B]">
                    {promo.type === 'percentage'
                      ? `${promo.value}%`
                      : formatTHB(promo.value)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-xs text-zinc-700">
                    {formatTHB(promo.minSpend)}
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums text-xs text-zinc-700">
                    {promo.usedCount}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => updatePromo(promo.id, { active: !promo.active })}
                      className={`border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                        promo.active
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-500'
                      }`}
                    >
                      {promo.active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditPromo(promo)}
                        className="inline-flex h-8 items-center gap-1 border border-zinc-200 px-2.5 text-xs text-zinc-700 hover:border-zinc-900 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>แก้ไข</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            kind: 'promo',
                            id: promo.id,
                            label: promo.code,
                          })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center border border-zinc-200 text-zinc-500 hover:border-red-600 hover:text-red-700 cursor-pointer"
                        aria-label={`ลบ ${promo.code}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'orders' && (
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500">
                <th className="px-4 py-3">คำสั่งซื้อ</th>
                <th className="px-4 py-3">สมาชิก / ผู้รับ</th>
                <th className="px-4 py-3">ช่องทางชำระ</th>
                <th className="px-4 py-3 text-right">ยอดสุทธิ</th>
                <th className="px-4 py-3">สถานะคำสั่งซื้อ</th>
                <th className="px-4 py-3 text-right">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                return (
                  <React.Fragment key={order.id}>
                    <tr className="hover:bg-zinc-50/70">
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-semibold text-[#09090B]">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {new Date(order.createdAt).toLocaleDateString('th-TH')}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-medium text-zinc-900">{order.memberName}</p>
                        <p className="text-zinc-500">{order.shippingPhone}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-700">
                        <p>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</p>
                        {order.paymentRef && (
                          <p className="font-mono text-[11px] text-zinc-400">
                            {order.paymentRef}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#09090B]">
                        {formatTHB(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className={`h-8 border border-zinc-200 bg-white px-2 text-xs font-medium focus:border-zinc-900 focus:outline-none cursor-pointer ${ORDER_STATUS_LABELS[order.status].className}`}
                        >
                          {Object.entries(ORDER_STATUS_LABELS).map(([key, info]) => (
                            <option key={key} value={key} className="text-zinc-900">
                              {info.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrderId(isExpanded ? null : order.id)
                          }
                          className="border border-zinc-200 px-2.5 py-1 text-xs text-zinc-700 hover:border-zinc-900 cursor-pointer"
                        >
                          {isExpanded ? 'ซ่อน' : 'ดูรายการ'}
                        </button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-zinc-50/70">
                        <td colSpan={6} className="px-6 py-4 text-xs">
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                              <p className="font-semibold text-zinc-900">รายการสินค้า</p>
                              <ul className="mt-2 space-y-1 text-zinc-700">
                                {order.items.map((item) => (
                                  <li key={`${item.productId}-${item.size}`}>
                                    {item.name} (EU {item.size}) × {item.quantity} —{' '}
                                    <span className="tabular-nums font-medium">
                                      {formatTHB(item.price * item.quantity)}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="font-semibold text-zinc-900">ที่อยู่จัดส่ง</p>
                              <p className="mt-2 text-zinc-700">
                                {order.shippingAddress} {order.shippingPostalCode}
                              </p>
                              <p className="mt-1 text-zinc-500">
                                {order.memberEmail} · โทร {order.shippingPhone}
                              </p>
                              {order.promoCode && (
                                <p className="mt-1 text-emerald-700">
                                  โค้ดส่วนลด: {order.promoCode} (-{formatTHB(order.discount)})
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Product Add/Edit Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setProductModalOpen(false)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up max-h-[92vh] w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <h2 className="font-display text-lg font-semibold text-[#09090B]">
                {editingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ชื่อสินค้า *
                </label>
                <input
                  type="text"
                  required
                  value={pForm.name}
                  onChange={(e) => setPForm({ ...pForm, name: e.target.value })}
                  className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  รหัสสินค้า (SKU) *
                </label>
                <input
                  type="text"
                  required
                  value={pForm.sku}
                  onChange={(e) => setPForm({ ...pForm, sku: e.target.value })}
                  className="h-10 w-full border border-zinc-200 px-3 font-mono text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  คำโปรยสั้น ๆ
                </label>
                <input
                  type="text"
                  value={pForm.subtitle}
                  onChange={(e) => setPForm({ ...pForm, subtitle: e.target.value })}
                  className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  หมวดหมู่
                </label>
                <select
                  value={pForm.category}
                  onChange={(e) =>
                    setPForm({ ...pForm, category: e.target.value as ProductCategory })
                  }
                  className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  สี (Colorway)
                </label>
                <input
                  type="text"
                  value={pForm.colorway}
                  onChange={(e) => setPForm({ ...pForm, colorway: e.target.value })}
                  className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ราคาขาย (บาท) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={pForm.price}
                  onChange={(e) => setPForm({ ...pForm, price: Number(e.target.value) })}
                  className="h-10 w-full border border-zinc-200 px-3 tabular-nums text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ราคาเต็มก่อนลด (ไม่บังคับ)
                </label>
                <input
                  type="number"
                  min={0}
                  value={pForm.compareAtPrice}
                  onChange={(e) => setPForm({ ...pForm, compareAtPrice: e.target.value })}
                  placeholder="เว้นว่างหากไม่มีส่วนลด"
                  className="h-10 w-full border border-zinc-200 px-3 tabular-nums text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  จำนวนสต็อก (คู่) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={pForm.stock}
                  onChange={(e) => setPForm({ ...pForm, stock: Number(e.target.value) })}
                  className="h-10 w-full border border-zinc-200 px-3 tabular-nums text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ป้ายกำกับสั้น ๆ (เช่น New, Limited)
                </label>
                <input
                  type="text"
                  value={pForm.tag}
                  onChange={(e) => setPForm({ ...pForm, tag: e.target.value })}
                  className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ไซส์ที่มีจำหน่าย (EU)
                </label>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_SIZES.map((s) => {
                    const active = pForm.sizes.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSizeSelection(s)}
                        className={`h-9 w-11 border text-xs tabular-nums cursor-pointer ${
                          active
                            ? 'border-[#09090B] bg-[#09090B] text-white'
                            : 'border-zinc-200 text-zinc-700 hover:border-zinc-900'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  เลือกรูปภาพสตูดิโอ หรือระบุ URL
                </label>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {STUDIO_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPForm({ ...pForm, image: preset.url })}
                      className={`border px-2 py-1 text-[11px] cursor-pointer ${
                        pForm.image === preset.url
                          ? 'border-[#09090B] bg-zinc-900 text-white'
                          : 'border-zinc-200 text-zinc-700 hover:border-zinc-900'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={pForm.image}
                  onChange={(e) => setPForm({ ...pForm, image: e.target.value })}
                  className="h-10 w-full border border-zinc-200 px-3 text-xs font-mono focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  รายละเอียดสินค้า
                </label>
                <textarea
                  rows={2}
                  value={pForm.description}
                  onChange={(e) => setPForm({ ...pForm, description: e.target.value })}
                  className="w-full border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="h-10 border border-zinc-200 px-4 text-xs font-medium text-zinc-700 hover:border-zinc-900 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="h-10 bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
              >
                {editingProduct ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้า'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Member Add/Edit Modal */}
      {memberModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setMemberModalOpen(false)}
        >
          <form
            onSubmit={handleSaveMember}
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up max-h-[92vh] w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <h2 className="font-display text-lg font-semibold text-[#09090B]">
                {editingMember ? 'แก้ไขข้อมูลสมาชิก' : 'เพิ่มสมาชิกใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                className="p-2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ชื่อ - นามสกุล *
                </label>
                <input
                  type="text"
                  required
                  value={mForm.name}
                  onChange={(e) => setMForm({ ...mForm, name: e.target.value })}
                  className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    อีเมล *
                  </label>
                  <input
                    type="email"
                    required
                    value={mForm.email}
                    onChange={(e) => setMForm({ ...mForm, email: e.target.value })}
                    className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    รหัสผ่าน *
                  </label>
                  <input
                    type="text"
                    required
                    value={mForm.password}
                    onChange={(e) => setMForm({ ...mForm, password: e.target.value })}
                    className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    เบอร์โทรศัพท์
                  </label>
                  <input
                    type="tel"
                    value={mForm.phone}
                    onChange={(e) => setMForm({ ...mForm, phone: e.target.value })}
                    className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    รหัสไปรษณีย์
                  </label>
                  <input
                    type="text"
                    value={mForm.postalCode}
                    onChange={(e) => setMForm({ ...mForm, postalCode: e.target.value })}
                    className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ที่อยู่จัดส่ง
                </label>
                <textarea
                  rows={2}
                  value={mForm.address}
                  onChange={(e) => setMForm({ ...mForm, address: e.target.value })}
                  className="w-full border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    บทบาท
                  </label>
                  <select
                    value={mForm.role}
                    onChange={(e) =>
                      setMForm({ ...mForm, role: e.target.value as MemberRole })
                    }
                    className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
                  >
                    <option value="member">สมาชิกทั่วไป</option>
                    <option value="admin">ผู้ดูแลระบบ</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    สถานะบัญชี
                  </label>
                  <select
                    value={mForm.status}
                    onChange={(e) =>
                      setMForm({ ...mForm, status: e.target.value as MemberStatus })
                    }
                    className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
                  >
                    <option value="active">ใช้งานปกติ</option>
                    <option value="suspended">ระงับการใช้งาน</option>
                  </select>
                </div>
              </div>

              {memberFormError && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {memberFormError}
                </p>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                className="h-10 border border-zinc-200 px-4 text-xs font-medium text-zinc-700 hover:border-zinc-900 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="h-10 bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
              >
                {editingMember ? 'บันทึกการแก้ไข' : 'เพิ่มสมาชิก'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Promotion Add/Edit Modal */}
      {promoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setPromoModalOpen(false)}
        >
          <form
            onSubmit={handleSavePromo}
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up w-full max-w-lg bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <h2 className="font-display text-lg font-semibold text-[#09090B]">
                {editingPromo ? 'แก้ไขโปรโมชั่น' : 'สร้างโปรโมชั่นใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="p-2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  โค้ดโปรโมชั่น *
                </label>
                <input
                  type="text"
                  required
                  value={prForm.code}
                  onChange={(e) =>
                    setPrForm({ ...prForm, code: e.target.value.toUpperCase() })
                  }
                  placeholder="เช่น SUMMER20"
                  className="h-10 w-full border border-zinc-200 px-3 font-mono text-sm uppercase focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  ชื่อ / คำอธิบายโปรโมชั่น *
                </label>
                <input
                  type="text"
                  required
                  value={prForm.title}
                  onChange={(e) => setPrForm({ ...prForm, title: e.target.value })}
                  placeholder="เช่น ส่วนลดพิเศษประจำฤดูกาล 20%"
                  className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    ประเภทส่วนลด
                  </label>
                  <select
                    value={prForm.type}
                    onChange={(e) =>
                      setPrForm({ ...prForm, type: e.target.value as PromoType })
                    }
                    className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm focus:border-zinc-900 focus:outline-none"
                  >
                    <option value="percentage">เปอร์เซ็นต์ (%)</option>
                    <option value="fixed">จำนวนเงินคงที่ (บาท)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    มูลค่าส่วนลด *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={prForm.type === 'percentage' ? 90 : undefined}
                    value={prForm.value}
                    onChange={(e) =>
                      setPrForm({ ...prForm, value: Number(e.target.value) })
                    }
                    className="h-10 w-full border border-zinc-200 px-3 tabular-nums text-sm focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    ยอดซื้อขั้นต่ำ (บาท)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={prForm.minSpend}
                    onChange={(e) =>
                      setPrForm({ ...prForm, minSpend: Number(e.target.value) })
                    }
                    className="h-10 w-full border border-zinc-200 px-3 tabular-nums text-sm focus:border-zinc-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    วันหมดอายุ
                  </label>
                  <input
                    type="date"
                    required
                    value={prForm.expiresAt}
                    onChange={(e) => setPrForm({ ...prForm, expiresAt: e.target.value })}
                    className="h-10 w-full border border-zinc-200 px-3 text-sm focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prForm.active}
                  onChange={(e) => setPrForm({ ...prForm, active: e.target.checked })}
                  className="h-4 w-4 accent-[#09090B]"
                />
                <span>เปิดใช้งานโปรโมชั่นนี้ทันที</span>
              </label>

              {promoFormError && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {promoFormError}
                </p>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="h-10 border border-zinc-200 px-4 text-xs font-medium text-zinc-700 hover:border-zinc-900 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="h-10 bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer"
              >
                {editingPromo ? 'บันทึกการแก้ไข' : 'สร้างโปรโมชั่น'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up w-full max-w-sm bg-white p-6 shadow-2xl"
          >
            <h3 className="font-display text-lg font-semibold text-[#09090B]">
              ยืนยันการลบข้อมูล
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              ต้องการลบ <strong>{deleteTarget.label}</strong> ออกจากระบบใช่หรือไม่?
              การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-10 border border-zinc-200 px-4 text-xs font-medium text-zinc-700 hover:border-zinc-900 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-10 bg-red-700 px-4 text-xs font-medium text-white hover:bg-red-800 cursor-pointer"
              >
                ยืนยันลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
