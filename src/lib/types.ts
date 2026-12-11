export type Category = "Women" | "Men" | "Accessories";

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: Category;
  price: number;
  compareAtPrice?: number;
  image: string;
  gallery: string[];
  colors: string[];
  sizes: string[];
  stock: number;
  rating: number;
  reviews: number;
  featured: boolean;
  isNew?: boolean;
  bestseller?: boolean;
  fabric?: string;
  care?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color: string;
  qty: number;
}

export type PaymentMethod = "card" | "upi" | "cod";
export type OrderStatus = "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color: string;
  qty: number;
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "Paid" | "Pending" | "COD";
  /** UPI transaction reference (merchant ref) when paid via UPI gateway */
  upiTransactionRef?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface DiscountCode {
  code: string;
  percent: number;
  active: boolean;
  description: string;
}

export interface StoreSettings {
  storeName: string;
  announcement: string;
  freeShippingAbove: number;
  shippingFee: number;
  codEnabled: boolean;
  upiEnabled: boolean;
  cardEnabled: boolean;
  upiId: string;
}

export interface SalesRecord {
  date: string; // ISO date yyyy-mm-dd
  revenue: number;
  orders: number;
  units: number;
}
