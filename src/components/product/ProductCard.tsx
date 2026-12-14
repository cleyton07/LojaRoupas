"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Plus, X } from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatBRL } from "@/lib/format";
import { getProductColorOptions, inferProductColor } from "@/lib/product-meta";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const [addingSize, setAddingSize] = useState<string | null>(null);
  const [mobileSizesOpen, setMobileSizesOpen] = useState(false);

  const primaryImage = product.images[0]?.url ?? "/images/sev7n-oversized-black.jpg";
  const secondaryImage = product.images[1]?.url;
  const hasPromo = product.promoPrice !== null && product.promoPrice < product.price;
  const displayPrice = hasPromo ? product.promoPrice! : product.price;
  const isSoldOut = product.totalStock <= 0;
  const discountPct = hasPromo
    ? Math.round(((product.price - product.promoPrice!) / product.price) * 100)
    : 0;
  const wishlisted = isWishlisted(product.id);
  const colorMeta = inferProductColor(product);
  const colorOptions = getProductColorOptions(product);
  const defaultColor = colorOptions[0]?.label ?? colorMeta.label;

  const handleQuickAdd = async (e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();
    setAddingSize(size);
    await addToCart(product.id, size, 1, true, defaultColor);
    setAddingSize(null);
    setMobileSizesOpen(false);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article className="group relative flex flex-col">
      <Link href={`/produto/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-surface)]">
          <Image
            src={primaryImage}
            alt={product.images[0]?.alt || product.name}
            fill
            unoptimized={primaryImage.startsWith("http")}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-all duration-500 ease-out group-hover:scale-[1.03] ${
              secondaryImage ? "group-hover:opacity-0" : ""
            }`}
          />
          {secondaryImage ? (
            <Image
              src={secondaryImage}
              alt={product.images[1]?.alt || `${product.name} detalhe`}
              fill
              unoptimized={secondaryImage.startsWith("http")}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
            />
          ) : null}

          {/* Top Left Minimalist Badges */}
          <div className="absolute left-2.5 top-2.5 z-10 flex flex-col gap-1 sm:left-3 sm:top-3">
            {product.dropTag ? (
              <span className="bg-[var(--color-ink)]/90 px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-white backdrop-blur-sm">
                {product.dropTag}
              </span>
            ) : null}
            {hasPromo ? (
              <span className="bg-[var(--color-accent)] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-white">
                -{discountPct}%
              </span>
            ) : null}
            {isSoldOut ? (
              <span className="bg-neutral-900/90 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-200">
                ESGOTADO
              </span>
            ) : null}
          </div>

          {/* Wishlist Toggle */}
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={wishlisted ? `Remover ${product.name} dos favoritos` : `Salvar ${product.name} nos favoritos`}
            aria-pressed={wishlisted}
            className={`absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/90 backdrop-blur-sm transition-all duration-200 hover:scale-105 sm:right-3 sm:top-3 ${
              wishlisted
                ? "opacity-100"
                : "opacity-90 lg:opacity-0 lg:group-hover:opacity-100"
            }`}
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                wishlisted ? "fill-[var(--color-ink)] text-[var(--color-ink)]" : "text-neutral-700"
              }`}
            />
          </button>

          {/* Desktop Quick-Add Size Bar on Hover */}
          {!isSoldOut ? (
            <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 items-center justify-between border border-[var(--color-border)] bg-white/95 px-3 py-2 opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                + SACOLA
              </span>
              <div className="flex items-center gap-1">
                {product.sizes.map((s) => {
                  const disabled = s.stock <= 0 || addingSize === s.size;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={disabled}
                      onClick={(e) => handleQuickAdd(e, s.size)}
                      title={s.stock > 0 ? `Adicionar tamanho ${s.size}` : `${s.size} esgotado`}
                      className={`min-w-7 px-1.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                        s.stock <= 0
                          ? "cursor-not-allowed text-neutral-300 line-through"
                          : addingSize === s.size
                            ? "bg-[var(--color-ink)] text-white"
                            : "text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white"
                      }`}
                    >
                      {s.size}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Mobile Quick-Add Trigger & Inline Picker */}
          {!isSoldOut ? (
            <div className="lg:hidden">
              {!mobileSizesOpen ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setMobileSizesOpen(true);
                  }}
                  aria-label={`Adicionar ${product.name} rápido`}
                  className="absolute bottom-2.5 right-2.5 z-10 flex h-9 items-center gap-1 border border-[var(--color-border)] bg-white/95 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--color-ink)] shadow-sm backdrop-blur-sm"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              ) : (
                <div
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  className="absolute inset-x-2 bottom-2 z-20 border border-[var(--color-ink)] bg-white/98 p-2 shadow-lg backdrop-blur-md"
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[var(--color-ink-secondary)]">
                      Tamanho
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileSizesOpen(false)}
                      aria-label="Fechar tamanhos"
                      className="p-0.5 text-neutral-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {product.sizes.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        disabled={s.stock <= 0 || addingSize === s.size}
                        onClick={(e) => handleQuickAdd(e, s.size)}
                        className={`min-w-8 flex-1 border py-1.5 font-mono text-[10px] font-semibold ${
                          s.stock <= 0
                            ? "border-neutral-200 text-neutral-300 line-through"
                            : "border-neutral-300 bg-white text-[var(--color-ink)] active:bg-[var(--color-ink)] active:text-white"
                        }`}
                      >
                        {s.size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="mt-3.5 flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {colorOptions.slice(0, 4).map((c) => (
                  <span
                    key={c.id}
                    title={c.label}
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-neutral-300"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              <p className="truncate font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
                {product.category.name}
              </p>
            </div>
            <h3 className="mt-1 truncate font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-ink-secondary)] sm:text-[13px]">
              {product.name}
            </h3>
            <p className="mt-0.5 font-mono text-[10px] text-[var(--color-ink-muted)]">
              6x de {formatBRL(displayPrice / 6)} sem juros
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-mono text-xs font-bold text-[var(--color-ink)] sm:text-[13px]">
              {formatBRL(displayPrice)}
            </p>
            {hasPromo ? (
              <p className="font-mono text-[10px] text-neutral-400 line-through">
                {formatBRL(product.price)}
              </p>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
}
