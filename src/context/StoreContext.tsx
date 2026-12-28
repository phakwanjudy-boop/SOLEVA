import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  INITIAL_MEMBERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_PROMOTIONS,
  STANDARD_SHIPPING_FEE,
} from '../data/seedData';
import {
  CartItem,
  Member,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  Promotion,
  ToastMessage,
  ViewPage,
} from '../types/store';

const STORAGE_KEY = 'soleva_store_v1';

interface PersistedState {
  products: Product[];
  members: Member[];
  promotions: Promotion[];
  orders: Order[];
  cart: CartItem[];
  currentMemberId: string | null;
  appliedPromoCode: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.promotions) &&
        Array.isArray(parsed.orders)
      ) {
        return {
          products: parsed.products,
          members: parsed.members,
          promotions: parsed.promotions,
          orders: parsed.orders,
          cart: Array.isArray(parsed.cart) ? parsed.cart : [],
          currentMemberId: parsed.currentMemberId ?? null,
          appliedPromoCode: typeof parsed.appliedPromoCode === 'string' ? parsed.appliedPromoCode : '',
        };
      }
    }
  } catch {
    // Fallback to initial seed data if localStorage is unavailable or malformed
  }
  return {
    products: INITIAL_PRODUCTS,
    members: INITIAL_MEMBERS,
    promotions: INITIAL_PROMOTIONS,
    orders: INITIAL_ORDERS,
    cart: [],
    currentMemberId: null,
    appliedPromoCode: '',
  };
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  appliedPromo: Promotion | null;
}

interface AuthResult {
  ok: boolean;
  message?: string;
}

interface PlaceOrderInput {
  shippingPhone: string;
  shippingAddress: string;
  shippingPostalCode: string;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
}

interface PlaceOrderResult {
  ok: boolean;
  order?: Order;
  message?: string;
}

interface StoreContextValue {
  products: Product[];
  members: Member[];
  promotions: Promotion[];
  orders: Order[];
  cart: CartItem[];
  currentMember: Member | null;
  appliedPromoCode: string;
  cartTotals: CartTotals;
  activeView: ViewPage;
  setActiveView: (view: ViewPage) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register', redirectToCheckout?: boolean) => void;
  closeAuthModal: () => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  pendingCheckoutAfterAuth: boolean;
  proceedToCheckout: () => void;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Cart
  addToCart: (productId: string, size: number, quantity?: number) => boolean;
  updateCartQty: (productId: string, size: number, quantity: number) => void;
  removeFromCart: (productId: string, size: number) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => AuthResult;
  removePromoCode: () => void;

  // Auth / Member self-service
  login: (email: string, password: string) => AuthResult;
  registerMember: (input: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
    postalCode: string;
  }) => AuthResult;
  logout: () => void;
  updateProfile: (input: {
    name: string;
    phone: string;
    address: string;
    postalCode: string;
  }) => AuthResult;

  // Checkout
  placeOrder: (input: PlaceOrderInput) => PlaceOrderResult;

  // Admin CRUD
  addProduct: (input: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, input: Partial<Omit<Product, 'id'>>) => void;
  deleteProduct: (id: string) => void;

  addMember: (input: Omit<Member, 'id' | 'joinedAt'>) => AuthResult;
  updateMember: (id: string, input: Partial<Omit<Member, 'id'>>) => AuthResult;
  deleteMember: (id: string) => AuthResult;

  addPromo: (input: Omit<Promotion, 'id' | 'usedCount'>) => AuthResult;
  updatePromo: (id: string, input: Partial<Omit<Promotion, 'id'>>) => AuthResult;
  deletePromo: (id: string) => void;

  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<ViewPage>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('register');
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (text: string, tone: ToastMessage['tone'] = 'neutral') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const currentMember = useMemo(() => {
    if (!state.currentMemberId) return null;
    const found = state.members.find((m) => m.id === state.currentMemberId);
    if (!found || found.status === 'suspended') return null;
    return found;
  }, [state.members, state.currentMemberId]);

  const cartTotals = useMemo<CartTotals>(() => {
    let itemCount = 0;
    let subtotal = 0;

    for (const entry of state.cart) {
      const product = state.products.find((p) => p.id === entry.productId);
      if (!product) continue;
      itemCount += entry.quantity;
      subtotal += product.price * entry.quantity;
    }

    let appliedPromo: Promotion | null = null;
    let discount = 0;

    if (state.appliedPromoCode && subtotal > 0) {
      const today = new Date().toISOString().slice(0, 10);
      const promo = state.promotions.find(
        (p) => p.code.toUpperCase() === state.appliedPromoCode.toUpperCase()
      );
      if (promo && promo.active && promo.expiresAt >= today && subtotal >= promo.minSpend) {
        appliedPromo = promo;
        if (promo.type === 'percentage') {
          discount = Math.round((subtotal * promo.value) / 100);
        } else {
          discount = Math.min(subtotal, promo.value);
        }
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const shippingFee =
      subtotal === 0 ? 0 : afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = afterDiscount + shippingFee;

    return { itemCount, subtotal, discount, shippingFee, total, appliedPromo };
  }, [state.cart, state.products, state.promotions, state.appliedPromoCode]);

  const openAuthModal = (mode: 'login' | 'register' = 'register', redirectToCheckout = false) => {
    setAuthModalMode(mode);
    setPendingCheckoutAfterAuth(redirectToCheckout);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setPendingCheckoutAfterAuth(false);
  };

  const proceedToCheckout = () => {
    if (state.cart.length === 0) {
      showToast('ยังไม่มีสินค้าในตะกร้า', 'error');
      return;
    }
    setCartOpen(false);
    if (!currentMember) {
      openAuthModal('register', true);
      showToast('กรุณาสมัครสมาชิกหรือเข้าสู่ระบบก่อนชำระเงิน', 'neutral');
      return;
    }
    setCheckoutOpen(true);
  };

  const addToCart = (productId: string, size: number, quantity = 1): boolean => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return false;
    if (product.stock <= 0) {
      showToast('สินค้านี้หมดชั่วคราว', 'error');
      return false;
    }

    const currentProductQty = state.cart
      .filter((c) => c.productId === productId)
      .reduce((sum, c) => sum + c.quantity, 0);

    if (currentProductQty + quantity > product.stock) {
      showToast(`สต็อกคงเหลือเพียง ${product.stock} คู่`, 'error');
      return false;
    }

    setState((prev) => {
      const existingIndex = prev.cart.findIndex(
        (c) => c.productId === productId && c.size === size
      );
      const nextCart = [...prev.cart];
      if (existingIndex >= 0) {
        nextCart[existingIndex] = {
          ...nextCart[existingIndex],
          quantity: nextCart[existingIndex].quantity + quantity,
        };
      } else {
        nextCart.push({ productId, size, quantity });
      }
      return { ...prev, cart: nextCart };
    });

    showToast(`เพิ่ม ${product.name} (EU ${size}) ลงตะกร้าแล้ว`, 'success');
    return true;
  };

  const updateCartQty = (productId: string, size: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    const otherSizeQty = state.cart
      .filter((c) => c.productId === productId && c.size !== size)
      .reduce((sum, c) => sum + c.quantity, 0);

    if (otherSizeQty + quantity > product.stock) {
      showToast(`สินค้าคงเหลือ ${product.stock} คู่`, 'error');
      return;
    }

    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) =>
        c.productId === productId && c.size === size ? { ...c, quantity } : c
      ),
    }));
  };

  const removeFromCart = (productId: string, size: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => !(c.productId === productId && c.size === size)),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [], appliedPromoCode: '' }));
  };

  const applyPromoCode = (code: string): AuthResult => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'กรุณากรอกโค้ดส่วนลด' };
    const promo = state.promotions.find((p) => p.code.toUpperCase() === normalized);
    if (!promo) return { ok: false, message: 'ไม่พบโค้ดส่วนลดนี้' };
    if (!promo.active) return { ok: false, message: 'โค้ดส่วนลดนี้ถูกปิดใช้งานแล้ว' };
    const today = new Date().toISOString().slice(0, 10);
    if (promo.expiresAt < today) return { ok: false, message: 'โค้ดส่วนลดนี้หมดอายุแล้ว' };
    if (cartTotals.subtotal < promo.minSpend) {
      return {
        ok: false,
        message: `ยอดสั่งซื้อขั้นต่ำ ฿${promo.minSpend.toLocaleString('th-TH')} เพื่อใช้โค้ดนี้`,
      };
    }

    setState((prev) => ({ ...prev, appliedPromoCode: promo.code.toUpperCase() }));
    showToast(`ใช้โค้ด ${promo.code.toUpperCase()} เรียบร้อยแล้ว`, 'success');
    return { ok: true };
  };

  const removePromoCode = () => {
    setState((prev) => ({ ...prev, appliedPromoCode: '' }));
  };

  const login = (email: string, password: string): AuthResult => {
    const normalizedEmail = email.trim().toLowerCase();
    const member = state.members.find((m) => m.email.toLowerCase() === normalizedEmail);
    if (!member || member.password !== password) {
      return { ok: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
    }
    if (member.status === 'suspended') {
      return { ok: false, message: 'บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ' };
    }

    setState((prev) => ({ ...prev, currentMemberId: member.id }));
    showToast(`ยินดีต้อนรับ ${member.name}`, 'success');

    if (pendingCheckoutAfterAuth && state.cart.length > 0) {
      setAuthModalOpen(false);
      setPendingCheckoutAfterAuth(false);
      setCheckoutOpen(true);
    } else {
      setAuthModalOpen(false);
      setPendingCheckoutAfterAuth(false);
    }
    return { ok: true };
  };

  const registerMember = (input: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
    postalCode: string;
  }): AuthResult => {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (!input.name.trim() || !normalizedEmail || !input.password.trim()) {
      return { ok: false, message: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' };
    }
    if (input.password.length < 4) {
      return { ok: false, message: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' };
    }
    if (state.members.some((m) => m.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, message: 'อีเมลนี้ถูกสมัครสมาชิกแล้ว' };
    }

    const newMember: Member = {
      id: `mem-${Date.now()}`,
      name: input.name.trim(),
      email: normalizedEmail,
      password: input.password,
      phone: input.phone.trim(),
      address: input.address.trim(),
      postalCode: input.postalCode.trim(),
      role: 'member',
      status: 'active',
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      members: [newMember, ...prev.members],
      currentMemberId: newMember.id,
    }));

    showToast(`สมัครสมาชิกสำเร็จ ยินดีต้อนรับ ${newMember.name}`, 'success');

    if (pendingCheckoutAfterAuth && state.cart.length > 0) {
      setAuthModalOpen(false);
      setPendingCheckoutAfterAuth(false);
      setCheckoutOpen(true);
    } else {
      setAuthModalOpen(false);
      setPendingCheckoutAfterAuth(false);
    }
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentMemberId: null }));
    showToast('ออกจากระบบแล้ว', 'neutral');
  };

  const updateProfile = (input: {
    name: string;
    phone: string;
    address: string;
    postalCode: string;
  }): AuthResult => {
    if (!currentMember) return { ok: false, message: 'กรุณาเข้าสู่ระบบ' };
    if (!input.name.trim()) return { ok: false, message: 'กรุณากรอกชื่อ-นามสกุล' };

    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === currentMember.id
          ? {
              ...m,
              name: input.name.trim(),
              phone: input.phone.trim(),
              address: input.address.trim(),
              postalCode: input.postalCode.trim(),
            }
          : m
      ),
    }));
    showToast('บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว', 'success');
    return { ok: true };
  };

  const placeOrder = (input: PlaceOrderInput): PlaceOrderResult => {
    if (!currentMember) {
      return { ok: false, message: 'กรุณาสมัครสมาชิกหรือเข้าสู่ระบบก่อนชำระเงิน' };
    }
    if (state.cart.length === 0) {
      return { ok: false, message: 'ไม่พบสินค้าในตะกร้า' };
    }
    if (!input.shippingPhone.trim() || !input.shippingAddress.trim() || !input.shippingPostalCode.trim()) {
      return { ok: false, message: 'กรุณากรอกเบอร์โทรและที่อยู่จัดส่งให้ครบถ้วน' };
    }

    // Verify stock for every item
    const productQtyMap = new Map<string, number>();
    for (const item of state.cart) {
      productQtyMap.set(item.productId, (productQtyMap.get(item.productId) ?? 0) + item.quantity);
    }

    const orderItems = [];
    for (const entry of state.cart) {
      const product = state.products.find((p) => p.id === entry.productId);
      if (!product) return { ok: false, message: 'พบสินค้าที่ถูกลบออกจากระบบ กรุณาตรวจสอบตะกร้า' };
      const needed = productQtyMap.get(entry.productId) ?? 0;
      if (needed > product.stock) {
        return { ok: false, message: `สินค้า ${product.name} มีสต็อกคงเหลือ ${product.stock} คู่` };
      }
      orderItems.push({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        size: entry.size,
        price: product.price,
        quantity: entry.quantity,
        image: product.image,
      });
    }

    const nextNumber = 1044 + state.orders.length;
    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `SLV-${nextNumber}`,
      memberId: currentMember.id,
      memberName: currentMember.name,
      memberEmail: currentMember.email,
      shippingPhone: input.shippingPhone.trim(),
      shippingAddress: input.shippingAddress.trim(),
      shippingPostalCode: input.shippingPostalCode.trim(),
      items: orderItems,
      subtotal: cartTotals.subtotal,
      discount: cartTotals.discount,
      shippingFee: cartTotals.shippingFee,
      total: cartTotals.total,
      promoCode: cartTotals.appliedPromo?.code,
      paymentMethod: input.paymentMethod,
      paymentRef: input.paymentRef,
      status: input.paymentMethod === 'cod' ? 'preparing' : 'pending_payment',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      products: prev.products.map((p) => {
        const used = productQtyMap.get(p.id) ?? 0;
        return used > 0 ? { ...p, stock: Math.max(0, p.stock - used) } : p;
      }),
      promotions: prev.promotions.map((promo) =>
        cartTotals.appliedPromo && promo.id === cartTotals.appliedPromo.id
          ? { ...promo, usedCount: promo.usedCount + 1 }
          : promo
      ),
      members: prev.members.map((m) =>
        m.id === currentMember.id
          ? {
              ...m,
              phone: m.phone || input.shippingPhone.trim(),
              address: m.address || input.shippingAddress.trim(),
              postalCode: m.postalCode || input.shippingPostalCode.trim(),
            }
          : m
      ),
      cart: [],
      appliedPromoCode: '',
    }));

    showToast(`สร้างคำสั่งซื้อ ${order.orderNumber} เรียบร้อยแล้ว`, 'success');
    return { ok: true, order };
  };

  // Admin: Products
  const addProduct = (input: Omit<Product, 'id' | 'createdAt'>): Product => {
    const newProduct: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }));
    showToast(`เพิ่มสินค้า ${newProduct.name} แล้ว`, 'success');
    return newProduct;
  };

  const updateProduct = (id: string, input: Partial<Omit<Product, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...input } : p)),
    }));
    showToast('อัปเดตข้อมูลสินค้าแล้ว', 'success');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      cart: prev.cart.filter((c) => c.productId !== id),
    }));
    showToast('ลบสินค้าเรียบร้อยแล้ว', 'neutral');
  };

  // Admin: Members
  const addMember = (input: Omit<Member, 'id' | 'joinedAt'>): AuthResult => {
    const email = input.email.trim().toLowerCase();
    if (!input.name.trim() || !email || !input.password.trim()) {
      return { ok: false, message: 'กรุณากรอกชื่อ อีเมล และรหัสผ่าน' };
    }
    if (state.members.some((m) => m.email.toLowerCase() === email)) {
      return { ok: false, message: 'อีเมลนี้มีในระบบแล้ว' };
    }
    const newMember: Member = {
      ...input,
      email,
      name: input.name.trim(),
      id: `mem-${Date.now()}`,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, members: [newMember, ...prev.members] }));
    showToast(`เพิ่มสมาชิก ${newMember.name} แล้ว`, 'success');
    return { ok: true };
  };

  const updateMember = (id: string, input: Partial<Omit<Member, 'id'>>): AuthResult => {
    if (input.email) {
      const email = input.email.trim().toLowerCase();
      if (state.members.some((m) => m.id !== id && m.email.toLowerCase() === email)) {
        return { ok: false, message: 'อีเมลนี้ถูกใช้งานโดยสมาชิกอื่นแล้ว' };
      }
      input = { ...input, email };
    }
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...input } : m)),
    }));
    showToast('อัปเดตข้อมูลสมาชิกแล้ว', 'success');
    return { ok: true };
  };

  const deleteMember = (id: string): AuthResult => {
    if (currentMember && currentMember.id === id) {
      return { ok: false, message: 'ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้' };
    }
    setState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));
    showToast('ลบสมาชิกเรียบร้อยแล้ว', 'neutral');
    return { ok: true };
  };

  // Admin: Promotions
  const addPromo = (input: Omit<Promotion, 'id' | 'usedCount'>): AuthResult => {
    const code = input.code.trim().toUpperCase();
    if (!code || !input.title.trim() || input.value <= 0) {
      return { ok: false, message: 'กรุณากรอกข้อมูลโปรโมชั่นให้ถูกต้อง' };
    }
    if (state.promotions.some((p) => p.code.toUpperCase() === code)) {
      return { ok: false, message: 'โค้ดโปรโมชั่นนี้มีอยู่แล้ว' };
    }
    const newPromo: Promotion = {
      ...input,
      code,
      title: input.title.trim(),
      id: `promo-${Date.now()}`,
      usedCount: 0,
    };
    setState((prev) => ({ ...prev, promotions: [newPromo, ...prev.promotions] }));
    showToast(`สร้างโปรโมชั่น ${code} แล้ว`, 'success');
    return { ok: true };
  };

  const updatePromo = (id: string, input: Partial<Omit<Promotion, 'id'>>): AuthResult => {
    if (input.code) {
      const code = input.code.trim().toUpperCase();
      if (state.promotions.some((p) => p.id !== id && p.code.toUpperCase() === code)) {
        return { ok: false, message: 'โค้ดโปรโมชั่นนี้ซ้ำกับรายการอื่น' };
      }
      input = { ...input, code };
    }
    setState((prev) => ({
      ...prev,
      promotions: prev.promotions.map((p) => (p.id === id ? { ...p, ...input } : p)),
    }));
    showToast('อัปเดตโปรโมชั่นแล้ว', 'success');
    return { ok: true };
  };

  const deletePromo = (id: string) => {
    setState((prev) => {
      const target = prev.promotions.find((p) => p.id === id);
      return {
        ...prev,
        promotions: prev.promotions.filter((p) => p.id !== id),
        appliedPromoCode:
          target && prev.appliedPromoCode.toUpperCase() === target.code.toUpperCase()
            ? ''
            : prev.appliedPromoCode,
      };
    });
    showToast('ลบโปรโมชั่นแล้ว', 'neutral');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
    showToast('อัปเดตสถานะคำสั่งซื้อแล้ว', 'success');
  };

  return (
    <StoreContext.Provider
      value={{
        products: state.products,
        members: state.members,
        promotions: state.promotions,
        orders: state.orders,
        cart: state.cart,
        currentMember,
        appliedPromoCode: state.appliedPromoCode,
        cartTotals,
        activeView,
        setActiveView,
        selectedProduct,
        setSelectedProduct,
        cartOpen,
        setCartOpen,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        checkoutOpen,
        setCheckoutOpen,
        pendingCheckoutAfterAuth,
        proceedToCheckout,
        toasts,
        showToast,
        dismissToast,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        applyPromoCode,
        removePromoCode,
        login,
        registerMember,
        logout,
        updateProfile,
        placeOrder,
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
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
