"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import type { ProductImageDTO } from "@/types";

interface ProductGalleryProps {
  images: ProductImageDTO[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages =
    images.length > 0
      ? images
      : [
          {
            id: "fallback",
            url: "/images/sev7n-oversized-black.jpg",
            alt: productName,
            sortOrder: 0,
            isPrimary: true,
          },
        ];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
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
                  : "border-neutral-200 opacity-55 hover:opacity-100"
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

      <div className="group relative aspect-[3/4] w-full flex-1 overflow-hidden bg-[#F4F4F4]">
        <Image
          src={current.url}
          alt={current.alt ?? productName}
          fill
          priority
          unoptimized={current.url.startsWith("http")}
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />

        <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-neutral-900 backdrop-blur-sm">
          0{selectedIndex + 1} / 0{safeImages.length}
        </div>

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Ampliar imagem"
          className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center border border-neutral-200 bg-white/90 text-neutral-900 backdrop-blur-sm transition-colors hover:bg-neutral-950 hover:text-white"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Lightbox Modal */}
      {zoomOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Fechar ampliação"
            className="absolute right-6 top-6 p-2 text-white hover:opacity-70"
          >
            <X className="h-6 w-6" />
          </button>
          <div
            className="relative h-[85vh] w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={current.url}
              alt={current.alt ?? productName}
              fill
              unoptimized={current.url.startsWith("http")}
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
