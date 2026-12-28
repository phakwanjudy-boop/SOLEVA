export type ProductCategory = 'Sneakers' | 'Boots' | 'Loafers' | 'Trail';

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sizes: number[];
  colorway: string;
  material: string;
  description: string;
  image: string;
  imagePosition?: string;
  tag?: string;
  featured?: boolean;
  createdAt: string;
}

export type MemberRole = 'member' | 'admin';
export type MemberStatus = 'active' | 'suspended';

export interface Member {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  postalCode: string;
  role: MemberRole;
  status: MemberStatus;
  joinedAt: string;
}

export type PromoType = 'percentage' | 'fixed';

export interface Promotion {
  id: string;
  code: string;
  title: string;
  type: PromoType;
  value: number;
  minSpend: number;
  active: boolean;
  expiresAt: string;
  usedCount: number;
}

export interface CartItem {
  productId: string;
  size: number;
  quantity: number;
}

export type PaymentMethod = 'promptpay' | 'card' | 'transfer' | 'cod';

export type OrderStatus =
  | 'pending_payment'
  | 'preparing'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  size: number;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingPostalCode: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  status: OrderStatus;
  createdAt: string;
}

export type ViewPage = 'home' | 'collection' | 'story' | 'member' | 'admin';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'neutral' | 'success' | 'error';
}
