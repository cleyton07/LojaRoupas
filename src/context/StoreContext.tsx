"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartStateDTO, SessionUserDTO } from "@/types";

interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "error";
}

interface StoreContextValue {
  cart: CartStateDTO;
  cartLoading: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  user: SessionUserDTO | null;
  authLoading: boolean;
  refreshCart: () => Promise<void>;
  refreshUser: () => Promise<void>;
  addToCart: (productId: string, size: string, quantity?: number, openDrawer?: boolean) => Promise<boolean>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => Promise<void>;
  notify: (text: string, type?: "success" | "error") => void;
  logout: () => Promise<void>;
}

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
  const [user, setUser] = useState<SessionUserDTO | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, type: "success" | "error" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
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
  }, [refreshCart, refreshUser]);

  const addToCart = useCallback(
    async (productId: string, size: string, quantity = 1, openDrawer = true) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, size, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          notify(data.error ?? "Não foi possível adicionar ao carrinho.", "error");
          return false;
        }
        setCart(data.cart);
        if (openDrawer) {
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
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        user,
        authLoading,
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
      <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto border px-4 py-3 text-xs font-medium tracking-wide uppercase shadow-lg transition-all ${
              toast.type === "error"
                ? "border-red-900 bg-red-950 text-white"
                : "border-neutral-800 bg-neutral-950 text-white"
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
