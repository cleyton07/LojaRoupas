"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ProductDTO } from "@/types";
import { formatBRL } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { Heart } from "lucide-react";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, notify } = useStore();
  const [addingSize, setAddingSize] = useState<string | null>(null);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const primaryImage = product.images[0]?.url ?? "/images/sev7n-oversized-black.jpg";
  const secondaryImage = product.images[1]?.url;
  const hasPromo = product.promoPrice !== null && product.promoPrice < product.price;
  const displayPrice = hasPromo ? product.promoPrice! : product.price;
  const isSoldOut = product.totalStock <= 0;
  const discountPct = hasPromo
    ? Math.round(((product.price - product.promoPrice!) / product.price) * 100)
    : 0;

  const handleQuickAdd = async (e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();
    setAddingSize(size);
    await addToCart(product.id, size, 1, true);
    setAddingSize(null);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted((prev) => {
      const next = !prev;
      notify(next ? "Adicionado aos favoritos" : "Removido dos favoritos", "success");
      return next;
    });
  };

  return (
    <div className="group relative flex flex-col">
      <Link href={`/produto/${product.slug}`} className="block flex-1">
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2F2F2]">
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            unoptimized={primaryImage.startsWith("http")}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
              secondaryImage ? "group-hover:opacity-0" : ""
            }`}
          />
          {secondaryImage ? (
            <Image
              src={secondaryImage}
              alt={`${product.name} lookbook`}
              fill
              unoptimized={secondaryImage.startsWith("http")}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
            />
          ) : null}

          {/* Minimalist Top Badges */}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5 z-10">
            {product.dropTag ? (
              <span className="bg-neutral-950/90 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-white backdrop-blur-sm">
                {product.dropTag}
              </span>
            ) : null}
            {hasPromo ? (
              <span className="bg-white/95 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-950 shadow-sm">
                -{discountPct}%
              </span>
            ) : null}
            {isSoldOut ? (
              <span className="bg-neutral-900/90 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-neutral-200">
                ESGOTADO
              </span>
            ) : null}
          </div>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label="Adicionar aos favoritos"
            className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-md text-neutral-800 opacity-0 transition-all duration-300 hover:scale-110 group-hover:opacity-100 sm:flex"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isWishlisted ? "fill-neutral-950 text-neutral-950" : "text-neutral-700"
              }`}
            />
          </button>

          {/* Interactive Quick-Add Size Bar on Hover */}
          {!isSoldOut ? (
            <div className="absolute inset-x-3 bottom-3 hidden translate-y-3 items-center justify-between border border-neutral-200/90 bg-white/95 px-3 py-2 opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex shadow-sm">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-400">
                + SACOLA
              </span>
              <div className="flex items-center gap-1.5">
                {product.sizes.map((s) => {
                  const disabled = s.stock <= 0 || addingSize === s.size;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={disabled}
                      onClick={(e) => handleQuickAdd(e, s.size)}
                      title={s.stock > 0 ? `Adicionar tamanho ${s.size}` : `${s.size} esgotado`}
                      className={`min-w-6 px-1.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                        s.stock <= 0
                          ? "cursor-not-allowed text-neutral-300 line-through"
                          : addingSize === s.size
                            ? "bg-neutral-950 text-white"
                            : "text-neutral-900 hover:bg-neutral-950 hover:text-white"
                      }`}
                    >
                      {s.size}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-3.5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-neutral-400">
              {product.category.name}
            </p>
            <h3 className="mt-1 truncate font-display text-xs font-semibold uppercase tracking-[0.08em] text-neutral-950 transition-colors group-hover:text-neutral-600 sm:text-[13px]">
              {product.name}
            </h3>
            <p className="mt-1 font-mono text-[10px] text-neutral-500">
              6x de {formatBRL(displayPrice / 6)}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-mono text-xs font-bold text-neutral-950 sm:text-[13px]">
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
    </div>
  );
}
