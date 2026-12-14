"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartStateDTO, ProductDTO, SessionUserDTO, StoreSettingsDTO } from "@/types";

interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "error";
}

export interface WishlistItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  promoPrice: number | null;
  image: string | null;
  categoryName: string;
}

const DEFAULT_SETTINGS: StoreSettingsDTO = {
  storeName: "JJM STORE",
  whatsappNumber: "5511999990000",
  contactEmail: "contato@sev7n.com.br",
  instagramHandle: "@JJM.STORE",
  pickupAddress: "Rua Bela Cintra, 1240 — Consolação, São Paulo - SP",
  announcementText:
    "FRETE GRÁTIS ACIMA DE R$ 499 • CUPOM SEV7N10 — 10% NO PRIMEIRO PEDIDO",
  freeShippingThreshold: 499,
  standardShippingCost: 24.9,
  expressShippingCost: 44.9,
};

interface StoreContextValue {
  cart: CartStateDTO;
  cartLoading: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  wishlist: WishlistItem[];
  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: ProductDTO) => void;
  removeWishlistItem: (productId: string) => void;
  user: SessionUserDTO | null;
  authLoading: boolean;
  settings: StoreSettingsDTO;
  refreshSettings: () => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshUser: () => Promise<void>;
  addToCart: (
    productId: string,
    size: string,
    quantity?: number,
    openDrawer?: boolean,
    color?: string
  ) => Promise<boolean>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => Promise<void>;
  notify: (text: string, type?: "success" | "error") => void;
  logout: () => Promise<void>;
}

const WISHLIST_STORAGE_KEY = "sev7n_wishlist_v1";

const EMPTY_CART: CartStateDTO = {
  items: [],
  coupon: null,
  subtotal: 0,
  discount: 0,
  total: 0,
  itemCount: 0,
};

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartStateDTO>(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [user, setUser] = useState<SessionUserDTO | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [settings, setSettings] = useState<StoreSettingsDTO>(DEFAULT_SETTINGS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, type: "success" | "error" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setWishlist(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistWishlist = useCallback((items: WishlistItem[]) => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.some((item) => item.id === productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (product: ProductDTO) => {
      setWishlist((prev) => {
        const exists = prev.some((i) => i.id === product.id);
        const next = exists
          ? prev.filter((i) => i.id !== product.id)
          : [
              {
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                promoPrice: product.promoPrice,
                image: product.images[0]?.url ?? null,
                categoryName: product.category.name,
              },
              ...prev,
            ];
        persistWishlist(next);
        notify(exists ? "Removido dos favoritos." : "Salvo nos favoritos.", "success");
        return next;
      });
    },
    [notify, persistWishlist]
  );

  const removeWishlistItem = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const next = prev.filter((i) => i.id !== productId);
        persistWishlist(next);
        return next;
      });
      notify("Removido dos favoritos.", "success");
    },
    [notify, persistWishlist]
  );

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
      }
    } catch {
      // keep defaults on transient error
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCart(data.cart ?? EMPTY_CART);
      }
    } catch {
      // keep existing state on transient error
    } finally {
      setCartLoading(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
    refreshUser();
    refreshSettings();
  }, [refreshCart, refreshUser, refreshSettings]);

  const addToCart = useCallback(
    async (
      productId: string,
      size: string,
      quantity = 1,
      openDrawer = true,
      color = ""
    ) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, size, quantity, color }),
        });
        const data = await res.json();
        if (!res.ok) {
          notify(data.error ?? "Não foi possível adicionar ao carrinho.", "error");
          return false;
        }
        setCart(data.cart);
        if (openDrawer) {
          setIsWishlistOpen(false);
          setIsCartOpen(true);
        } else {
          notify("Produto adicionado à sacola.", "success");
        }
        return true;
      } catch {
        notify("Erro de conexão ao adicionar produto.", "error");
        return false;
      }
    },
    [notify]
  );

  const updateCartQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          notify(data.error ?? "Erro ao atualizar quantidade.", "error");
          return;
        }
        setCart(data.cart);
      } catch {
        notify("Erro ao atualizar carrinho.", "error");
      }
    },
    [notify]
  );

  const removeCartItem = useCallback(
    async (itemId: string) => {
      try {
        const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (res.ok) {
          setCart(data.cart);
          notify("Item removido da sacola.", "success");
        }
      } catch {
        notify("Erro ao remover item.", "error");
      }
    },
    [notify]
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      try {
        const res = await fetch("/api/cart/coupon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error ?? "Cupom inválido." };
        }
        setCart(data.cart);
        notify(`Cupom ${code.toUpperCase()} aplicado.`, "success");
        return { ok: true };
      } catch {
        return { ok: false, error: "Erro ao validar cupom." };
      }
    },
    [notify]
  );

  const removeCoupon = useCallback(async () => {
    const res = await fetch("/api/cart/coupon", { method: "DELETE" });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
      notify("Cupom removido.", "success");
    }
  }, [notify]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    await refreshCart();
    notify("Você saiu da sua conta.", "success");
  }, [notify, refreshCart]);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartLoading,
        isCartOpen,
        openCart: () => {
          setIsWishlistOpen(false);
          setIsCartOpen(true);
        },
        closeCart: () => setIsCartOpen(false),
        wishlist,
        isWishlistOpen,
        openWishlist: () => {
          setIsCartOpen(false);
          setIsWishlistOpen(true);
        },
        closeWishlist: () => setIsWishlistOpen(false),
        isWishlisted,
        toggleWishlist,
        removeWishlistItem,
        user,
        authLoading,
        settings,
        refreshSettings,
        refreshCart,
        refreshUser,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        applyCoupon,
        removeCoupon,
        notify,
        logout,
      }}
    >
      {children}

      {/* Minimalist Toast Feedback */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-50 flex flex-col gap-2 sm:bottom-6 sm:right-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-fade-up pointer-events-auto border px-4 py-3 text-xs font-medium uppercase tracking-wider shadow-lg ${
              toast.type === "error"
                ? "border-red-900 bg-red-950 text-white"
                : "border-neutral-800 bg-[#0A0A0A] text-white"
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider.");
  }
  return ctx;
}
