"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { ProductImageDTO } from "@/types";

interface ProductGalleryProps {
  images: ProductImageDTO[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages =
    images.length > 0
      ? images
      : [{ id: "fallback", url: "/images/sev7n-oversized-black.jpg", alt: productName, sortOrder: 0, isPrimary: true }];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = safeImages[selectedIndex] ?? safeImages[0];

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {safeImages.length > 1 ? (
        <div className="flex gap-3 overflow-x-auto md:w-20 md:flex-col">
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`relative aspect-[3/4] w-16 shrink-0 overflow-hidden border transition-all md:w-full ${
                selectedIndex === idx
                  ? "border-neutral-950 opacity-100"
                  : "border-neutral-200 opacity-60 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt ?? `${productName} miniatura ${idx + 1}`}
                fill
                unoptimized={img.url.startsWith("http")}
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      <div className="relative aspect-[3/4] w-full flex-1 overflow-hidden bg-neutral-100">
        <Image
          src={current.url}
          alt={current.alt ?? productName}
          fill
          priority
          unoptimized={current.url.startsWith("http")}
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
