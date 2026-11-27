import React from "react";
import type { ProductDTO } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";

interface ProductGridProps {
  products: ProductDTO[];
  columns?: 3 | 4;
  emptyMessage?: string;
}

export function ProductGrid({
  products,
  columns = 4,
  emptyMessage = "Nenhum produto encontrado nesta seleção.",
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="border border-neutral-200 bg-neutral-50 px-6 py-16 text-center">
        <p className="font-display text-sm uppercase tracking-[0.16em] text-neutral-900">
          {emptyMessage}
        </p>
      </div>
    );
  }

  const gridCols =
    columns === 3
      ? "grid-cols-2 md:grid-cols-3"
      : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <div className={`grid ${gridCols} gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
