import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { ProductDTO } from "@/types";
import { formatBRL } from "@/lib/format";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images[0]?.url ?? "/images/sev7n-oversized-black.jpg";
  const secondaryImage = product.images[1]?.url;
  const hasPromo = product.promoPrice !== null && product.promoPrice < product.price;
  const displayPrice = hasPromo ? product.promoPrice! : product.price;
  const isSoldOut = product.totalStock <= 0;

  return (
    <Link
      href={`/produto/${product.slug}`}
      className="group block"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          unoptimized={primaryImage.startsWith("http")}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
            secondaryImage ? "group-hover:opacity-0" : ""
          }`}
        />
        {secondaryImage ? (
          <Image
            src={secondaryImage}
            alt={`${product.name} editorial`}
            fill
            unoptimized={secondaryImage.startsWith("http")}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
          />
        ) : null}

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.dropTag ? (
            <span className="bg-neutral-950 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white">
              {product.dropTag}
            </span>
          ) : null}
          {hasPromo ? (
            <span className="bg-white px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-950">
              OFF
            </span>
          ) : null}
          {isSoldOut ? (
            <span className="bg-neutral-800 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-200">
              ESGOTADO
            </span>
          ) : null}
        </div>

        {/* Available sizes quick bar on hover */}
        <div className="absolute inset-x-0 bottom-0 hidden translate-y-full items-center justify-center gap-2 bg-white/90 py-2.5 backdrop-blur-sm transition-transform duration-300 group-hover:translate-y-0 lg:flex">
          {product.sizes.map((s) => (
            <span
              key={s.id}
              className={`text-[10px] font-medium tracking-wider ${
                s.stock > 0 ? "text-neutral-900" : "text-neutral-400 line-through"
              }`}
            >
              {s.size}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-neutral-500">
            {product.category.name}
          </p>
          <h3 className="mt-0.5 text-xs font-medium uppercase tracking-[0.08em] text-neutral-950 transition-colors group-hover:text-neutral-600 sm:text-sm">
            {product.name}
          </h3>
        </div>

        <div className="text-right">
          <p className="text-xs font-semibold text-neutral-950 sm:text-sm">
            {formatBRL(displayPrice)}
          </p>
          {hasPromo ? (
            <p className="text-[11px] text-neutral-400 line-through">
              {formatBRL(product.price)}
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
