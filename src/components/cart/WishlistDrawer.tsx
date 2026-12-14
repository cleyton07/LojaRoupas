"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Heart, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBRL } from "@/lib/format";

export function WishlistDrawer() {
  const { wishlist, isWishlistOpen, closeWishlist, removeWishlistItem } = useStore();

  useEffect(() => {
    if (!isWishlistOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeWishlist();
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isWishlistOpen, closeWishlist]);

  if (!isWishlistOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Lista de favoritos"
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[1px] transition-opacity"
        onClick={closeWishlist}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-[var(--shadow-drawer)]">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <Heart className="h-4 w-4 text-[var(--color-ink)]" />
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)]">
              Favoritos ({wishlist.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeWishlist}
            aria-label="Fechar favoritos"
            className="flex h-9 w-9 items-center justify-center text-neutral-500 transition-colors hover:text-[var(--color-ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {wishlist.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Heart className="h-10 w-10 stroke-[1.25] text-neutral-300" />
              <p className="mt-4 font-display text-sm font-medium uppercase tracking-[0.14em] text-[var(--color-ink)]">
                Nenhum item salvo
              </p>
              <p className="mt-1.5 max-w-xs text-xs text-[var(--color-ink-secondary)]">
                Toque no ícone de coração nos produtos para salvar suas peças preferidas aqui.
              </p>
              <Link
                href="/shop"
                onClick={closeWishlist}
                className="mt-6 bg-[var(--color-ink)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
              >
                Explorar Catálogo
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {wishlist.map((item) => {
                const hasPromo = item.promoPrice !== null && item.promoPrice < item.price;
                const displayPrice = hasPromo ? item.promoPrice! : item.price;

                return (
                  <li key={item.id} className="flex gap-4 py-4 first:pt-0">
                    <Link
                      href={`/produto/${item.slug}`}
                      onClick={closeWishlist}
                      className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-[var(--color-surface)]"
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized={item.image.startsWith("http")}
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : null}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-neutral-400">
                            {item.categoryName}
                          </p>
                          <Link
                            href={`/produto/${item.slug}`}
                            onClick={closeWishlist}
                            className="mt-0.5 block text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-ink)] hover:underline"
                          >
                            {item.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeWishlistItem(item.id)}
                          aria-label={`Remover ${item.name} dos favoritos`}
                          className="p-1 text-neutral-400 transition-colors hover:text-[var(--color-danger)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                            {formatBRL(displayPrice)}
                          </span>
                          {hasPromo ? (
                            <span className="font-mono text-[10px] text-neutral-400 line-through">
                              {formatBRL(item.price)}
                            </span>
                          ) : null}
                        </div>
                        <Link
                          href={`/produto/${item.slug}`}
                          onClick={closeWishlist}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)] underline underline-offset-4 hover:opacity-70"
                        >
                          Escolher Tam <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
