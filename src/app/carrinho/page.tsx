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
    settings,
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

  const threshold = settings.freeShippingThreshold || FREE_SHIPPING_THRESHOLD;
  const freeShippingLeft = Math.max(0, threshold - cart.subtotal);
  const freeShippingProgress = threshold > 0 ? Math.min(100, (cart.subtotal / threshold) * 100) : 100;

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="mb-10 h-8 w-48 animate-skeleton bg-neutral-200" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {[1, 2].map((i) => (
              <div key={i} className="flex gap-5 border border-[var(--color-border)] p-4">
                <div className="aspect-[4/5] w-20 animate-skeleton bg-[var(--color-surface)]" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-4 w-3/4 animate-skeleton bg-[var(--color-surface)]" />
                  <div className="h-3 w-1/3 animate-skeleton bg-[var(--color-surface)]" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-80 animate-skeleton bg-[var(--color-surface)] lg:col-span-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between border-b border-[var(--color-border)] pb-6">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
              JJM STORE SACOLA
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.1em] text-[var(--color-ink)] sm:text-3xl">
              Meu Carrinho
              {cart.items.length > 0 ? (
                <span className="ml-3 font-mono text-base font-normal text-neutral-400">
                  ({cart.itemCount} {cart.itemCount === 1 ? "item" : "itens"})
                </span>
              ) : null}
            </h1>
          </div>
          <Link
            href="/shop"
            className="hidden items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-ink-secondary)] transition-colors hover:text-[var(--color-ink)] sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continuar comprando
          </Link>
        </div>

        {cart.items.length === 0 ? (
          <div className="border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-24 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[var(--color-border)] bg-white">
              <ShoppingBag className="h-7 w-7 stroke-[1.4] text-neutral-400" />
            </div>
            <h2 className="font-display text-lg font-semibold uppercase tracking-[0.1em] text-[var(--color-ink)]">
              Seu carrinho está vazio
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm text-[var(--color-ink-secondary)]">
              Explore o DROP 01 e adicione as peças que você quer ao carrinho.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-flex h-12 items-center gap-2 bg-[var(--color-ink)] px-8 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
            >
              Ir para a Loja
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Items Column */}
            <div className="lg:col-span-7 xl:col-span-8">
              {freeShippingLeft > 0 ? (
                <div className="mb-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-[var(--color-ink-secondary)]">
                      <Truck className="h-4 w-4 text-[var(--color-accent)]" />
                      Faltam{" "}
                      <strong className="text-[var(--color-ink)]">
                        {formatBRL(freeShippingLeft)}
                      </strong>{" "}
                      para frete grátis Standard
                    </span>
                    <span className="font-mono text-[10px] text-[var(--color-ink-muted)]">
                      {Math.round(freeShippingProgress)}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden bg-neutral-200">
                    <div
                      className="h-full bg-[var(--color-accent)] transition-all duration-500"
                      style={{ width: `${freeShippingProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mb-6 flex items-center gap-2 border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] px-4 py-3 text-xs font-medium text-[var(--color-accent)]">
                  <Truck className="h-4 w-4" />
                  Você desbloqueou Frete Grátis Standard!
                </div>
              )}

              <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
                {cart.items.map((item) => (
                  <div key={item.id} className="group flex gap-4 py-6 sm:gap-6">
                    <Link
                      href={`/produto/${item.slug}`}
                      className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-[var(--color-surface)] sm:w-24"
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

                    <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row">
                      <div className="min-w-0">
                        <Link
                          href={`/produto/${item.slug}`}
                          className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-[var(--color-ink)] transition-colors hover:text-[var(--color-ink-secondary)]"
                        >
                          {item.name}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                            Tamanho:{" "}
                            <span className="font-semibold text-[var(--color-ink)]">
                              {item.size}
                            </span>
                          </span>
                          {item.color ? (
                            <>
                              <span className="font-mono text-[10px] text-neutral-400">•</span>
                              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                                Cor:{" "}
                                <span className="font-semibold text-[var(--color-ink)]">
                                  {item.color}
                                </span>
                              </span>
                            </>
                          ) : null}
                          <span className="font-mono text-[10px] text-neutral-400">•</span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                            {formatBRL(item.unitPrice)}/un
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-between">
                        <p className="font-mono text-sm font-semibold text-[var(--color-ink)]">
                          {formatBRL(item.unitPrice * item.quantity)}
                        </p>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-[var(--color-border-strong)]">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                              aria-label="Diminuir quantidade"
                              className="flex h-9 w-9 items-center justify-center text-neutral-700 transition-colors hover:bg-[var(--color-surface)]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-9 text-center font-mono text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= item.maxStock}
                              aria-label="Aumentar quantidade"
                              className="flex h-9 w-9 items-center justify-center text-neutral-700 transition-colors hover:bg-[var(--color-surface)] disabled:opacity-30"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeCartItem(item.id)}
                            aria-label={`Remover ${item.name}`}
                            className="p-2 text-neutral-400 transition-colors hover:text-[var(--color-danger)]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 sm:hidden">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Continuar comprando
                </Link>
              </div>
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="sticky top-24 border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-7">
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                  Resumo do Pedido
                </h2>

                <div className="mt-5 border-b border-[var(--color-border)] pb-5">
                  <label
                    htmlFor="coupon-input"
                    className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    Cupom de Desconto
                  </label>

                  {cart.coupon ? (
                    <div className="mt-3 flex items-center justify-between border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] px-3 py-2.5 text-xs text-[var(--color-accent)]">
                      <span>
                        Cupom <strong>{cart.coupon.code}</strong> aplicado
                      </span>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        aria-label="Remover cupom"
                        className="p-0.5 hover:opacity-70"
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
                        className="h-11 flex-1 border border-[var(--color-border-strong)] bg-white px-3 text-xs uppercase tracking-wider text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        size="md"
                        loading={couponLoading}
                        className="h-11"
                      >
                        Aplicar
                      </Button>
                    </form>
                  )}
                  {couponError ? (
                    <p className="mt-2 text-xs text-[var(--color-danger)]">{couponError}</p>
                  ) : null}
                </div>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-[var(--color-ink-secondary)]">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatBRL(cart.subtotal)}</span>
                  </div>
                  {cart.discount > 0 ? (
                    <div className="flex justify-between font-medium text-[var(--color-accent)]">
                      <span>Desconto</span>
                      <span className="font-mono">-{formatBRL(cart.discount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-[var(--color-ink-secondary)]">
                    <span>Frete Standard</span>
                    <span className="font-mono">
                      {cart.subtotal >= threshold ? (
                        <span className="font-medium text-[var(--color-accent)]">Grátis</span>
                      ) : (
                        "Calculado no checkout"
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[var(--color-border-strong)] pt-4 text-base font-bold text-[var(--color-ink)]">
                    <span>Total</span>
                    <span className="font-mono">{formatBRL(cart.total)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 bg-[var(--color-ink)] text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
                >
                  Finalizar Compra
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <div className="mt-5 flex flex-col gap-2.5 border-t border-[var(--color-border)] pt-5">
                  <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink-secondary)]">
                    <Lock className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                    Compra 100% segura • Dados protegidos
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink-secondary)]">
                    <RefreshCw className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                    Primeira troca grátis em 7 dias
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink-secondary)]">
                    <Truck className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                    Frete grátis a partir de {formatBRL(threshold)}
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
