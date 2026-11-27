"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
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

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="h-8 w-48 animate-pulse bg-neutral-200" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-72 animate-pulse bg-neutral-100 lg:col-span-8" />
          <div className="h-72 animate-pulse bg-neutral-100 lg:col-span-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mb-10 border-b border-neutral-200 pb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
          SEV7N SACOLA
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[0.12em] text-neutral-950">
          Seu Carrinho ({cart.itemCount})
        </h1>
      </div>

      {cart.items.length === 0 ? (
        <div className="border border-neutral-200 bg-neutral-50 px-6 py-20 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 stroke-[1.25] text-neutral-300" />
          <h2 className="mt-4 font-display text-lg font-semibold uppercase tracking-[0.14em] text-neutral-950">
            Seu carrinho está vazio
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Adicione peças do DROP 01 para continuar com seu pedido.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex h-12 items-center gap-2 bg-neutral-950 px-8 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
          >
            Ir para a Loja
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Items Table */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-5">
                    <Link
                      href={`/produto/${item.slug}`}
                      className="relative h-28 w-22 shrink-0 overflow-hidden bg-neutral-100"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized={item.image.startsWith("http")}
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : null}
                    </Link>

                    <div>
                      <Link
                        href={`/produto/${item.slug}`}
                        className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-neutral-950 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs uppercase tracking-wider text-neutral-500">
                        Tamanho: <span className="font-semibold text-neutral-950">{item.size}</span>
                      </p>
                      <p className="mt-1 text-xs text-neutral-600">
                        Unitário: {formatBRL(item.unitPrice)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-6 sm:justify-end">
                    <div className="flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        aria-label="Diminuir quantidade"
                        className="flex h-9 w-9 items-center justify-center text-neutral-700 hover:bg-neutral-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        aria-label="Aumentar quantidade"
                        className="flex h-9 w-9 items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="min-w-24 text-right">
                      <p className="text-sm font-semibold text-neutral-950">
                        {formatBRL(item.unitPrice * item.quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeCartItem(item.id)}
                      aria-label={`Remover ${item.name}`}
                      className="p-2 text-neutral-400 transition-colors hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <Link
                href="/shop"
                className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-700 underline underline-offset-4 hover:text-neutral-950"
              >
                ← Continuar comprando
              </Link>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                Resumo do Pedido
              </h2>

              {/* Coupon Form */}
              <div className="mt-6 border-b border-neutral-200 pb-6">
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
                      Cupom <strong>{cart.coupon.code}</strong> ativo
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

              <div className="mt-6 space-y-3 text-sm">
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
                  <span>Frete Standard</span>
                  <span>
                    {cart.subtotal >= FREE_SHIPPING_THRESHOLD ? "Grátis" : "Calculado no checkout"}
                  </span>
                </div>
                <div className="flex justify-between border-t border-neutral-300 pt-4 text-base font-bold text-neutral-950">
                  <span>Total</span>
                  <span>{formatBRL(cart.total)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-7 flex h-12 w-full items-center justify-center gap-2 bg-neutral-950 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
              >
                Finalizar Compra
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
