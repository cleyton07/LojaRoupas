"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBRL } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeCartItem,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const missingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cart.subtotal);
  const progressPct = Math.min(100, Math.round((cart.subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Sacola de compras">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[1px] transition-opacity"
        onClick={closeCart}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-neutral-950" />
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-neutral-950">
              Sacola ({cart.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Fechar sacola"
            className="p-1 text-neutral-500 transition-colors hover:text-neutral-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-neutral-100 bg-neutral-50 px-6 py-3">
          <p className="text-[11px] font-medium text-neutral-700">
            {missingForFreeShipping === 0
              ? "Você desbloqueou Frete Grátis Standard."
              : `Faltam ${formatBRL(missingForFreeShipping)} para Frete Grátis.`}
          </p>
          <div className="mt-2 h-1 w-full bg-neutral-200">
            <div
              className="h-full bg-neutral-950 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 stroke-[1.25] text-neutral-300" />
              <p className="mt-4 font-display text-sm font-medium uppercase tracking-[0.14em] text-neutral-900">
                Sua sacola está vazia
              </p>
              <p className="mt-1.5 text-xs text-neutral-500">
                Explore o DROP 01 e adicione peças essenciais.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-6 bg-neutral-950 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
              >
                Explorar Loja
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    href={`/produto/${item.slug}`}
                    onClick={closeCart}
                    className="relative h-24 w-20 shrink-0 overflow-hidden bg-neutral-100"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized={item.image.startsWith("http")}
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : null}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/produto/${item.slug}`}
                          onClick={closeCart}
                          className="text-xs font-semibold uppercase tracking-[0.08em] text-neutral-950 hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-[11px] uppercase tracking-wider text-neutral-500">
                          Tamanho: <span className="font-medium text-neutral-900">{item.size}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        aria-label={`Remover ${item.name}`}
                        className="p-1 text-neutral-400 transition-colors hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-neutral-300">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          aria-label="Diminuir quantidade"
                          className="flex h-7 w-7 items-center justify-center text-neutral-700 hover:bg-neutral-100"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          aria-label="Aumentar quantidade"
                          className="flex h-7 w-7 items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-xs font-semibold text-neutral-950">
                        {formatBRL(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 ? (
          <div className="border-t border-neutral-200 bg-white px-6 py-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>{formatBRL(cart.subtotal)}</span>
              </div>
              {cart.discount > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <span>Desconto ({cart.coupon?.code})</span>
                  <span>-{formatBRL(cart.discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between pt-1.5 text-sm font-semibold text-neutral-950">
                <span>Total estimado</span>
                <span>{formatBRL(cart.total)}</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                href="/carrinho"
                onClick={closeCart}
                className="flex h-11 items-center justify-center border border-neutral-950 text-[11px] font-medium uppercase tracking-[0.15em] text-neutral-950 transition-colors hover:bg-neutral-100"
              >
                Ver Sacola
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex h-11 items-center justify-center gap-1.5 bg-neutral-950 text-[11px] font-medium uppercase tracking-[0.15em] text-white transition-colors hover:bg-neutral-800"
              >
                Finalizar <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
