"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
  Lock,
  RefreshCw,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBRL } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";

export default function CartPage() {
  const {
    cart,
    cartLoading,
    updateCartQuantity,
    removeCartItem,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError(null);
    const res = await applyCoupon(couponCode.trim());
    setCouponLoading(false);
    if (!res.ok) {
      setCouponError(res.error ?? "Cupom inválido.");
    } else {
      setCouponCode("");
    }
  };

  const freeShippingLeft = Math.max(0, FREE_SHIPPING_THRESHOLD - cart.subtotal);
  const freeShippingProgress = Math.min(100, (cart.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="mb-10 h-8 w-48 animate-skeleton bg-neutral-200" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {[1, 2].map((i) => (
              <div key={i} className="flex gap-5 border border-neutral-100 p-4">
                <div className="h-28 w-20 animate-skeleton bg-neutral-100" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-4 w-3/4 animate-skeleton bg-neutral-100" />
                  <div className="h-3 w-1/3 animate-skeleton bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-80 animate-skeleton bg-neutral-100 lg:col-span-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between border-b border-neutral-200 pb-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
              SEV7N SACOLA
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.1em] text-neutral-950 sm:text-3xl">
              Meu Carrinho
              {cart.items.length > 0 && (
                <span className="ml-3 font-mono text-base font-normal text-neutral-400">
                  ({cart.itemCount} {cart.itemCount === 1 ? "item" : "itens"})
                </span>
              )}
            </h1>
          </div>
          <Link
            href="/shop"
            className="hidden items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-600 transition-colors hover:text-neutral-950 sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continuar comprando
          </Link>
        </div>

        {cart.items.length === 0 ? (
          /* ── Empty State ───────────────────────────────── */
          <div className="border border-neutral-200 px-6 py-24 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
              <ShoppingBag className="h-7 w-7 stroke-[1.4] text-neutral-400" />
            </div>
            <h2 className="font-display text-lg font-semibold uppercase tracking-[0.1em] text-neutral-950">
              Seu carrinho está vazio
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm text-neutral-500">
              Explore o DROP 01 e adicione as peças que você quer ao carrinho.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-flex h-12 items-center gap-2 bg-neutral-950 px-8 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
            >
              Ir para a Loja
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* ── Items Column ──────────────────────────────── */}
            <div className="lg:col-span-7 xl:col-span-8">
              {/* Free shipping progress */}
              {freeShippingLeft > 0 ? (
                <div className="mb-6 border border-neutral-200 bg-neutral-50 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-neutral-700">
                      <Truck className="h-3.5 w-3.5" />
                      Falta{" "}
                      <strong className="text-neutral-950">{formatBRL(freeShippingLeft)}</strong>{" "}
                      para frete grátis
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400">
                      {Math.round(freeShippingProgress)}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-neutral-200">
                    <div
                      className="h-full bg-neutral-950 transition-all duration-500"
                      style={{ width: `${freeShippingProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mb-6 flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                  <Truck className="h-4 w-4" />
                  Você ganhou frete grátis Standard! 🎉
                </div>
              )}

              {/* Items List */}
              <div className="divide-y divide-neutral-200">
                {cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="group flex gap-4 py-6 sm:gap-6"
                  >
                    {/* Thumbnail */}
                    <Link
                      href={`/produto/${item.slug}`}
                      className="relative h-28 w-20 shrink-0 overflow-hidden bg-neutral-100 sm:h-32 sm:w-24"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized={item.image.startsWith("http")}
                          sizes="96px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : null}
                    </Link>

                    {/* Details */}
                    <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row">
                      <div className="min-w-0">
                        <Link
                          href={`/produto/${item.slug}`}
                          className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-neutral-950 hover:text-neutral-600 transition-colors"
                        >
                          {item.name}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                            Tamanho:{" "}
                            <span className="font-semibold text-neutral-900">{item.size}</span>
                          </span>
                          <span className="font-mono text-[10px] text-neutral-400">•</span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-500">
                            {formatBRL(item.unitPrice)}/un
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-between">
                        <p className="font-mono text-sm font-semibold text-neutral-950">
                          {formatBRL(item.unitPrice * item.quantity)}
                        </p>

                        <div className="flex items-center gap-3">
                          {/* Quantity */}
                          <div className="flex items-center border border-neutral-300">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                              aria-label="Diminuir quantidade"
                              className="flex h-8 w-8 items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= item.maxStock}
                              aria-label="Aumentar quantidade"
                              className="flex h-8 w-8 items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-30 transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          {/* Remove */}
                          <button
                            type="button"
                            onClick={() => removeCartItem(item.id)}
                            aria-label={`Remover ${item.name}`}
                            className="p-1.5 text-neutral-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile back link */}
              <div className="mt-6 sm:hidden">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-neutral-600 hover:text-neutral-950"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Continuar comprando
                </Link>
              </div>
            </div>

            {/* ── Summary Sidebar ───────────────────────────── */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="sticky top-24 border border-neutral-200 bg-neutral-50 p-6 sm:p-7">
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                  Resumo do Pedido
                </h2>

                {/* Coupon Form */}
                <div className="mt-5 border-b border-neutral-200 pb-5">
                  <label
                    htmlFor="coupon-input"
                    className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-700"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    Cupom de Desconto
                  </label>

                  {cart.coupon ? (
                    <div className="mt-3 flex items-center justify-between border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-900">
                      <span>
                        Cupom <strong>{cart.coupon.code}</strong> aplicado ✓
                      </span>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        aria-label="Remover cupom"
                        className="text-emerald-700 hover:text-emerald-950"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="mt-2.5 flex gap-2">
                      <input
                        id="coupon-input"
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Ex: SEV7N10"
                        className="h-10 flex-1 border border-neutral-300 bg-white px-3 text-xs uppercase tracking-wider text-neutral-950 focus:border-neutral-950 focus:outline-none"
                      />
                      <Button type="submit" variant="outline" size="sm" loading={couponLoading}>
                        Aplicar
                      </Button>
                    </form>
                  )}
                  {couponError ? (
                    <p className="mt-2 text-xs text-red-600">{couponError}</p>
                  ) : null}
                </div>

                {/* Price Breakdown */}
                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span>{formatBRL(cart.subtotal)}</span>
                  </div>
                  {cart.discount > 0 ? (
                    <div className="flex justify-between text-emerald-700">
                      <span>Desconto</span>
                      <span>-{formatBRL(cart.discount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-neutral-600">
                    <span>Frete</span>
                    <span>
                      {cart.subtotal >= FREE_SHIPPING_THRESHOLD ? (
                        <span className="text-emerald-700 font-medium">Grátis</span>
                      ) : (
                        "Calculado no checkout"
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-neutral-300 pt-4 text-base font-bold text-neutral-950">
                    <span>Total</span>
                    <span>{formatBRL(cart.total)}</span>
                  </div>
                </div>

                {/* CTA */}
                <Link
                  href="/checkout"
                  className="mt-6 flex h-13 w-full items-center justify-center gap-2 bg-neutral-950 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
                >
                  Finalizar Compra
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {/* Trust Strip */}
                <div className="mt-5 flex flex-col gap-2.5 border-t border-neutral-200 pt-5">
                  <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500">
                    <Lock className="h-3 w-3 text-neutral-400" />
                    Pagamento 100% seguro
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500">
                    <RefreshCw className="h-3 w-3 text-neutral-400" />
                    Primeira troca grátis em 7 dias
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500">
                    <Truck className="h-3 w-3 text-neutral-400" />
                    Frete grátis a partir de {formatBRL(FREE_SHIPPING_THRESHOLD)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
