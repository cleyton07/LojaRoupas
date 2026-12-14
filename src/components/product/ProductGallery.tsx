"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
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
  const touchStartX = useRef<number | null>(null);
  const current = safeImages[selectedIndex] ?? safeImages[0];

  const goPrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  };

  const goNext = () => {
    setSelectedIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || safeImages.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <div className="flex flex-col-reverse gap-3.5 md:flex-row">
      {safeImages.length > 1 ? (
        <div className="flex gap-2.5 overflow-x-auto pb-1 md:w-20 md:flex-col md:pb-0">
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`Ver imagem ${idx + 1} de ${productName}`}
              className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden border transition-all md:w-full ${
                selectedIndex === idx
                  ? "border-[var(--color-ink)] opacity-100"
                  : "border-[var(--color-border)] opacity-55 hover:opacity-100"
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

      <div
        className="group relative aspect-[4/5] w-full flex-1 select-none overflow-hidden bg-[var(--color-surface)]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Image
          src={current.url}
          alt={current.alt ?? productName}
          fill
          priority
          unoptimized={current.url.startsWith("http")}
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />

        {safeImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Imagem anterior"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[var(--color-border)] bg-white/85 text-[var(--color-ink)] backdrop-blur-sm transition-opacity hover:bg-white md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Próxima imagem"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[var(--color-border)] bg-white/85 text-[var(--color-ink)] backdrop-blur-sm transition-opacity hover:bg-white md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}

        <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[var(--color-ink)] backdrop-blur-sm">
          0{selectedIndex + 1} / 0{safeImages.length}
        </div>

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Ampliar imagem"
          className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center border border-[var(--color-border)] bg-white/90 text-[var(--color-ink)] backdrop-blur-sm transition-colors hover:bg-[var(--color-ink)] hover:text-white"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Lightbox Modal */}
      {zoomOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Ampliação de ${productName}`}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Fechar ampliação"
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center text-white hover:opacity-70"
          >
            <X className="h-6 w-6" />
          </button>

          {safeImages.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Foto anterior"
                className="absolute left-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Próxima foto"
                className="absolute right-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          ) : null}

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
