"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  CartItem,
  DiscountCode,
  Order,
  Product,
  SalesRecord,
  StoreSettings,
} from "./types";
import { SEED_DISCOUNTS, SEED_PRODUCTS, SEED_SALES, SEED_SETTINGS } from "./catalog";

const LS_PRODUCTS = "afp_products_v1";
const LS_CART = "afp_cart_v1";
const LS_ORDERS = "afp_orders_v1";
const LS_DISCOUNTS = "afp_discounts_v1";
const LS_SETTINGS = "afp_settings_v1";
const LS_SALES = "afp_sales_v1";
const LS_WISHLIST = "afp_wishlist_v1";

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export interface StoreContextValue {
  hydrated: boolean;
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  discounts: DiscountCode[];
  settings: StoreSettings;
  sales: SalesRecord[];
  wishlist: string[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (productId: string, size: string, color: string, qty: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  placeOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order["status"]) => void;
  upsertProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  upsertDiscount: (discount: DiscountCode) => void;
  deleteDiscount: (code: string) => void;
  updateSettings: (settings: StoreSettings) => void;
  resetStore: () => void;
  validateDiscount: (code: string) => DiscountCode | null;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>(SEED_DISCOUNTS);
  const [settings, setSettings] = useState<StoreSettings>(SEED_SETTINGS);
  const [sales, setSales] = useState<SalesRecord[]>(SEED_SALES);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    setProducts(readLS(LS_PRODUCTS, SEED_PRODUCTS));
    setCart(readLS(LS_CART, []));
    setOrders(readLS(LS_ORDERS, []));
    setDiscounts(readLS(LS_DISCOUNTS, SEED_DISCOUNTS));
    setSettings(readLS(LS_SETTINGS, SEED_SETTINGS));
    setSales(readLS(LS_SALES, SEED_SALES));
    setWishlist(readLS(LS_WISHLIST, []));
    setHydrated(true);
  }, []);

  useEffect(() => { if (hydrated) writeLS(LS_PRODUCTS, products); }, [products, hydrated]);
  useEffect(() => { if (hydrated) writeLS(LS_CART, cart); }, [cart, hydrated]);
  useEffect(() => { if (hydrated) writeLS(LS_ORDERS, orders); }, [orders, hydrated]);
  useEffect(() => { if (hydrated) writeLS(LS_DISCOUNTS, discounts); }, [discounts, hydrated]);
  useEffect(() => { if (hydrated) writeLS(LS_SETTINGS, settings); }, [settings, hydrated]);
  useEffect(() => { if (hydrated) writeLS(LS_SALES, sales); }, [sales, hydrated]);
  useEffect(() => { if (hydrated) writeLS(LS_WISHLIST, wishlist); }, [wishlist, hydrated]);

  const addToCart = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === item.productId && c.size === item.size && c.color === item.color
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [...prev, { ...item, qty }];
    });
  }, []);

  const updateQty = useCallback((productId: string, size: string, color: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((c) => !(c.productId === productId && c.size === size && c.color === color))
        : prev.map((c) =>
            c.productId === productId && c.size === size && c.color === color ? { ...c, qty } : c
          )
    );
  }, []);

  const removeFromCart = useCallback((productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter((c) => !(c.productId === productId && c.size === size && c.color === color))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const placeOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
    // Decrement stock + record today's sale
    setProducts((prev) =>
      prev.map((p) => {
        const bought = order.items
          .filter((i) => i.productId === p.id)
          .reduce((s, i) => s + i.qty, 0);
        return bought > 0 ? { ...p, stock: Math.max(0, p.stock - bought) } : p;
      })
    );
    const todayKey = new Date().toISOString().slice(0, 10);
    const units = order.items.reduce((s, i) => s + i.qty, 0);
    setSales((prev) => {
      const idx = prev.findIndex((r) => r.date === todayKey);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          revenue: next[idx].revenue + order.total,
          orders: next[idx].orders + 1,
          units: next[idx].units + units,
        };
        return next;
      }
      return [...prev, { date: todayKey, revenue: order.total, orders: 1, units }];
    });
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: Order["status"]) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }, []);

  const upsertProduct = useCallback((product: Product) => {
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = product;
        return next;
      }
      return [product, ...prev];
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const upsertDiscount = useCallback((discount: DiscountCode) => {
    setDiscounts((prev) => {
      const idx = prev.findIndex((d) => d.code.toUpperCase() === discount.code.toUpperCase());
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = discount;
        return next;
      }
      return [...prev, discount];
    });
  }, []);

  const deleteDiscount = useCallback((code: string) => {
    setDiscounts((prev) => prev.filter((d) => d.code.toUpperCase() !== code.toUpperCase()));
  }, []);

  const updateSettings = useCallback((s: StoreSettings) => setSettings(s), []);

  const resetStore = useCallback(() => {
    setProducts(SEED_PRODUCTS);
    setCart([]);
    setOrders([]);
    setDiscounts(SEED_DISCOUNTS);
    setSettings(SEED_SETTINGS);
    setSales(SEED_SALES);
    setWishlist([]);
  }, []);

  const validateDiscount = useCallback(
    (code: string) => {
      const found = discounts.find(
        (d) => d.code.toUpperCase() === code.trim().toUpperCase() && d.active
      );
      return found ?? null;
    },
    [discounts]
  );

  const cartCount = useMemo(() => cart.reduce((s, c) => s + c.qty, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((s, c) => s + c.price * c.qty, 0),
    [cart]
  );

  const value: StoreContextValue = {
    hydrated,
    products,
    cart,
    orders,
    discounts,
    settings,
    sales,
    wishlist,
    cartCount,
    cartSubtotal,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    placeOrder,
    updateOrderStatus,
    upsertProduct,
    deleteProduct,
    upsertDiscount,
    deleteDiscount,
    updateSettings,
    resetStore,
    validateDiscount,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
