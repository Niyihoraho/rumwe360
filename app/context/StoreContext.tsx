"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { useSession } from "next-auth/react";

export type Product = {
  id: number;
  name: string;
  category: string;
  categoryName?: string;
  categorySlug: string;
  subcategoryName?: string | null;
  subcategorySlug?: string | null;
  price: number;
  priceDisplay: string;
  rating: number;
  reviews: number;
  fresh: boolean;
  image: string;
  bg: string;
  description: string;
  unit: string;
  origin: string;
  inStock: boolean;
  stockCount: number;
  featured?: boolean;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  bg: string;
  parentId?: number | null;
  subcategories?: Category[];
  itemCount?: number;
};

export type CartItem = {
  id: number;
  name: string;
  price: number;
  priceDisplay: string;
  qty: number;
  image: string;
};

export type TrackingUpdate = {
  time: string;
  title: string;
  description: string;
};

export type Order = {
  id: string;
  createdAt: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    district: string;
    deliveryNote?: string;
  };
  items: {
    id: number;
    name: string;
    price: number;
    qty: number;
    image: string;
  }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  paymentStatus: "Paid" | "Pending Payment" | "Cash on Delivery";
  status: "Pending" | "Confirmed" | "Processing" | "Out for Delivery" | "Delivered" | "Cancelled";
  trackingUpdates: TrackingUpdate[];
};

// Normalise a product from API (categoryName) into our local shape (category)
function normaliseProduct(p: any): Product {
  return {
    ...p,
    category: p.category || p.categoryName || "General",
    categoryName: p.categoryName || p.category,
  };
}

type StoreContextType = {
  products: Product[];
  categories: Category[];
  orders: Order[];
  cart: CartItem[];
  wishlist: number[];
  isLoading: boolean;
  addToCart: (p: { id: number; name: string; price: number; priceDisplay: string; image: string }, qty?: number) => void;
  updateQty: (id: number, qty: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  placeOrder: (orderData: Omit<Order, "id" | "createdAt" | "status" | "trackingUpdates">) => Promise<Order>;
  getOrder: (query: string) => Promise<Order | undefined>;
  addProduct: (product: Omit<Product, "id">) => Promise<Product>;
  updateProduct: (id: number, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  addCategory: (category: Omit<Category, "id">) => Promise<Category>;
  updateCategory: (id: number, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order["status"], note?: string, paymentStatus?: Order["paymentStatus"]) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  refreshProducts: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  refreshOrders: () => Promise<void>;
};

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { data: session, status: sessionStatus } = useSession();
  const userEmail = session?.user?.email?.trim().toLowerCase() || null;
  const syncedEmailRef = useRef<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  // ─── Fetch from API ──────────────────────────────────────────────────────────

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        if (data.success) setProducts(data.products.map(normaliseProduct));
      }
    } catch (e) {
      console.error("refreshProducts error:", e);
    }
  }, []);

  const refreshCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        if (data.success) setCategories(data.categories);
      }
    } catch (e) {
      console.error("refreshCategories error:", e);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        if (data.success) setOrders(data.orders);
      }
    } catch (e) {
      console.error("refreshOrders error:", e);
    }
  }, []);

  // ─── Bootstrap: load cart/wishlist from localStorage, fetch data from API ──

  useEffect(() => {
    const init = async () => {
      try {
        const storedCart = localStorage.getItem("rumwe360_cart");
        if (storedCart) setCart(JSON.parse(storedCart));
        const storedWishlist = localStorage.getItem("rumwe360_wishlist");
        if (storedWishlist) setWishlist(JSON.parse(storedWishlist));
      } catch (_) {}

      await Promise.all([refreshProducts(), refreshCategories(), refreshOrders()]);
      setHydrated(true);
      setIsLoading(false);
    };
    init();
  }, [refreshProducts, refreshCategories, refreshOrders]);

  // ─── Persist cart & wishlist to localStorage ─────────────────────────────────

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("rumwe360_cart", JSON.stringify(cart));
      localStorage.setItem("rumwe360_wishlist", JSON.stringify(wishlist));
    } catch (_) {}
  }, [cart, wishlist, hydrated]);

  // ─── Cart ─────────────────────────────────────────────────────────────────────

  const addToCart = useCallback((p: { id: number; name: string; price: number; priceDisplay: string; image: string }, qty = 1) => {
    setCart((prev) => {
      const ex = prev.find((i) => i.id === p.id);
      if (ex) return prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { ...p, qty }];
    });
  }, []);

  const updateQty = useCallback((id: number, qty: number) => {
    if (qty <= 0) setCart((prev) => prev.filter((i) => i.id !== id));
    else setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
  }, []);

  const removeItem = useCallback((id: number) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // ─── Sync wishlist with DB when user signs in ───────────────────────────────

  useEffect(() => {
    if (!hydrated || sessionStatus === "loading") return;

    if (!userEmail) {
      syncedEmailRef.current = null;
      return;
    }

    if (syncedEmailRef.current === userEmail) return;
    syncedEmailRef.current = userEmail;

    const syncWishlist = async () => {
      try {
        let localIds: number[] = [];
        try {
          const raw = localStorage.getItem("rumwe360_wishlist");
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) localIds = parsed;
          }
        } catch (_) {}

        const res =
          localIds.length > 0
            ? await fetch("/api/wishlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "sync", productIds: localIds }),
              })
            : await fetch("/api/wishlist");

        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.wishlist)) {
            setWishlist(data.wishlist);
          }
        }
      } catch (e) {
        console.error("Wishlist sync error:", e);
      }
    };

    syncWishlist();
  }, [hydrated, sessionStatus, userEmail]);

  // ─── Wishlist ─────────────────────────────────────────────────────────────────

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
      );

      if (userEmail) {
        fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data?.success && Array.isArray(data.wishlist)) {
              setWishlist(data.wishlist);
            }
          })
          .catch((e) => console.error("toggleWishlist sync error:", e));
      }
    },
    [userEmail]
  );

  const isWishlisted = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  // ─── Orders ───────────────────────────────────────────────────────────────────

  const placeOrder = useCallback(
    async (orderData: Omit<Order, "id" | "createdAt" | "status" | "trackingUpdates">): Promise<Order> => {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to place order");
      const newOrder: Order = data.order;
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      return newOrder;
    },
    []
  );

  const getOrder = useCallback(async (query: string): Promise<Order | undefined> => {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (data.success) return data.order;
    } catch (_) {}
    return undefined;
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, status: Order["status"], note?: string, paymentStatus?: Order["paymentStatus"]) => {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, note, paymentStatus }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to update order status");
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o)));
    },
    []
  );

  const deleteOrder = useCallback(async (orderId: string) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to delete order");
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  }, []);

  // ─── Products ─────────────────────────────────────────────────────────────────

  const addProduct = useCallback(async (productData: Omit<Product, "id">): Promise<Product> => {
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...productData,
        category: productData.category,
        categorySlug: productData.categorySlug,
      }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to create product");
    const newProduct = normaliseProduct(data.product);
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  }, []);

  const updateProduct = useCallback(async (id: number, updates: Partial<Product>) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to update product");
    setProducts((prev) => prev.map((p) => (p.id === id ? normaliseProduct(data.product) : p)));
  }, []);

  const deleteProduct = useCallback(async (id: number) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to delete product");
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // ─── Categories ───────────────────────────────────────────────────────────────

  const addCategory = useCallback(async (categoryData: Omit<Category, "id">): Promise<Category> => {
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoryData),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to create category");
    const newCat: Category = data.category;
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  }, []);

  const updateCategory = useCallback(async (id: number, updates: Partial<Category>) => {
    const res = await fetch(`/api/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to update category");
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...data.category } : c)));
    await refreshProducts();
  }, [refreshProducts]);

  const deleteCategory = useCallback(async (id: number) => {
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to delete category");
    setCategories((prev) => prev.filter((c) => c.id !== id));
    await refreshProducts();
  }, [refreshProducts]);

  // ─── Derived ──────────────────────────────────────────────────────────────────

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        orders,
        cart,
        wishlist,
        isLoading,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        cartCount,
        subtotal,
        toggleWishlist,
        isWishlisted,
        placeOrder,
        getOrder,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        updateOrderStatus,
        deleteOrder,
        refreshProducts,
        refreshCategories,
        refreshOrders,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function useCart() {
  const store = useStore();
  return {
    items: store.cart,
    addToCart: (p: { id: number; name: string; price: number; priceDisplay: string; image: string }, qty = 1) =>
      store.addToCart(p, qty),
    updateQty: store.updateQty,
    removeItem: store.removeItem,
    clearCart: store.clearCart,
    cartCount: store.cartCount,
    subtotal: store.subtotal,
  };
}
