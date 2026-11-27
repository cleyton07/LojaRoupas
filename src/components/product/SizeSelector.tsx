"use client";

import React from "react";
import type { ProductSizeDTO } from "@/types";

interface SizeSelectorProps {
  sizes: ProductSizeDTO[];
  selectedSize: string | null;
  onSelect: (size: string) => void;
}

export function SizeSelector({ sizes, selectedSize, onSelect }: SizeSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
      {sizes.map((entry) => {
        const outOfStock = entry.stock <= 0;
        const isSelected = selectedSize === entry.size;

        return (
          <button
            key={entry.id}
            type="button"
            disabled={outOfStock}
            onClick={() => onSelect(entry.size)}
            aria-pressed={isSelected}
            className={`relative flex h-12 items-center justify-center border text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
              outOfStock
                ? "cursor-not-allowed border-neutral-200 bg-neutral-50 text-neutral-300 line-through"
                : isSelected
                  ? "border-neutral-950 bg-neutral-950 text-white ring-1 ring-neutral-950"
                  : "border-neutral-300 bg-white text-neutral-900 hover:border-neutral-950"
            }`}
          >
            {entry.size}
          </button>
        );
      })}
    </div>
  );
}
