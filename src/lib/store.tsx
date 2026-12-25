import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Order, Product, Session } from '../types';
import { api } from './api';
import { getProduct } from './catalog';
import { haptic, tgUnsafeUser } from './telegram';

const CART_KEY = 'sever_tma_cart_v1';
const FAVORITES_KEY = 'sever_tma_favorites_v1';
const ORDERS_KEY = 'sever_tma_orders_v1';

const DEMO_SESSION: Session = {
  user: { id: 999000111, first_name: 'Тагир', username: 'demo_preview' },
  isAdmin: true,
  demo: true,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be unavailable in private mode — ignore */
  }
}

function readCart(): CartItem[] {
  const raw = readJson<unknown>(CART_KEY, []);
  if (!Array.isArray(raw)) return [];
  const result: CartItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<CartItem>;
    if (typeof item.key !== 'string' || typeof item.productId !== 'string') continue;
    if (typeof item.size !== 'string' || typeof item.color !== 'string' || typeof item.qty !== 'number') continue;
    if (!getProduct(item.productId)) continue;
    result.push({
      key: item.key,
      productId: item.productId,
      size: item.size,
      color: item.color,
      qty: Math.min(10, Math.max(1, Math.floor(item.qty))),
    });
  }
  return result;
}

function readFavorites(): string[] {
  const raw = readJson<unknown>(FAVORITES_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((id): id is string => typeof id === 'string' && Boolean(getProduct(id)));
}

function readLocalOrders(): Order[] {
  const raw = readJson<unknown>(ORDERS_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((order): order is Order => Boolean(order && typeof order === 'object' && typeof (order as Order).id === 'string'));
}

export type CartLine = { item: CartItem; product: Product };

type StoreValue = {
  session: Session | null;
  cart: CartItem[];
  favorites: string[];
  localOrders: Order[];
  cartDetailed: CartLine[];
  cartCount: number;
  addToCart: (productId: string, size: string, color: string, qty?: number) => void;
  updateQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  rememberOrder: (order: Order) => void;
  notify: (message: string) => void;
  toast: string | null;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [cart, setCart] = useState<CartItem[]>(readCart);
  const [favorites, setFavorites] = useState<string[]>(readFavorites);
  const [localOrders, setLocalOrders] = useState<Order[]>(readLocalOrders);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    writeJson(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeJson(FAVORITES_KEY, favorites);
  }, [favorites]);

  useEffect(() => {
    writeJson(ORDERS_KEY, localOrders);
  }, [localOrders]);

  useEffect(() => {
    let cancelled = false;
    api
      .session()
      .then((value) => {
        if (!cancelled) setSession(value);
      })
      .catch(() => {
        if (cancelled) return;
        const unsafe = tgUnsafeUser();
        if (unsafe) setSession({ user: unsafe, isAdmin: false, demo: true });
        else setSession(DEMO_SESSION);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const cartDetailed = useMemo<CartLine[]>(() => {
    return cart.flatMap((item) => {
      const product = getProduct(item.productId);
      return product ? [{ item, product }] : [];
    });
  }, [cart]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  const addToCart = useCallback((productId: string, size: string, color: string, qty = 1) => {
    const product = getProduct(productId);
    if (!product || !product.inStock) return;
    const key = `${productId}|${size}|${color}`;
    const amount = Math.min(10, Math.max(1, Math.floor(qty)));
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) => (item.key === key ? { ...item, qty: Math.min(10, item.qty + amount) } : item));
      }
      return [...prev, { key, productId, size, color, qty: amount }];
    });
    haptic('medium');
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      haptic('light');
      return;
    }
    setCart((prev) => prev.map((item) => (item.key === key ? { ...item, qty: Math.min(10, Math.floor(qty)) } : item)));
    haptic('light');
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    haptic('light');
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]));
    haptic('light');
  }, []);

  const rememberOrder = useCallback((order: Order) => {
    setLocalOrders((prev) => [order, ...prev.filter((item) => item.id !== order.id)].slice(0, 30));
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      session,
      cart,
      favorites,
      localOrders,
      cartDetailed,
      cartCount,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      toggleFavorite,
      rememberOrder,
      notify,
      toast,
    }),
    [
      session,
      cart,
      favorites,
      localOrders,
      cartDetailed,
      cartCount,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      toggleFavorite,
      rememberOrder,
      notify,
      toast,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}
