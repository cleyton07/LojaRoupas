"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/types";
import {
  getProductColorOptions,
  inferProductColor,
  normalizeColorId,
  STORE_COLORS,
} from "@/lib/product-meta";
import { ProductGrid } from "@/components/product/ProductGrid";

interface ShopCatalogClientProps {
  initialProducts: ProductDTO[];
  initialTotal: number;
  initialPage: number;
  initialTotalPages: number;
  categories: CategoryDTO[];
}

const SIZES = ["P", "M", "G", "GG", "Único"];

export function ShopCatalogClient({
  initialProducts,
  initialTotal,
  initialPage,
  initialTotalPages,
  categories,
}: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategory = searchParams.get("category") ?? "";
  const activeSize = searchParams.get("size") ?? "";
  const activeColor = searchParams.get("color") ?? "";
  const activeSort = searchParams.get("sort") ?? "newest";
  const activeQ = searchParams.get("q") ?? "";
  const activeMaxPrice = searchParams.get("maxPrice") ?? "";

  const [searchInput, setSearchInput] = useState(activeQ);

  useEffect(() => {
    setSearchInput(activeQ);
  }, [activeQ]);

  useEffect(() => {
    setProducts(initialProducts);
    setTotal(initialTotal);
    setPage(initialPage);
    setTotalPages(initialTotalPages);
  }, [initialProducts, initialTotal, initialPage, initialTotalPages]);

  const displayedProducts = useMemo(() => {
    if (!activeColor) return products;
    return products.filter((p) => {
      const opts = getProductColorOptions(p);
      return (
        opts.some((o) => o.id === activeColor) ||
        inferProductColor(p).id === activeColor
      );
    });
  }, [products, activeColor]);

  const availableColors = useMemo(() => {
    const map = new Map<string, { id: string; label: string; hex: string }>();
    for (const base of STORE_COLORS) {
      map.set(base.id, base);
    }
    for (const p of products) {
      for (const opt of getProductColorOptions(p)) {
        if (!map.has(opt.id)) {
          map.set(normalizeColorId(opt.label), opt);
        }
      }
    }
    return Array.from(map.values());
  }, [products]);

  const displayedTotal = activeColor ? displayedProducts.length : total;

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key !== "page") {
      params.delete("page");
    }
    startTransition(() => {
      router.push(`/shop?${params.toString()}`);
    });
  };

  const clearFilters = () => {
    setSearchInput("");
    startTransition(() => {
      router.push("/shop");
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("q", searchInput.trim());
  };

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    if (nextPage > totalPages) return;
    setLoading(true);
    try {
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", String(nextPage));
      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts((prev) => [...prev, ...(data.products ?? [])]);
        setPage(data.page);
        setTotalPages(data.totalPages);
        setTotal(data.total);
      }
    } finally {
      setLoading(false);
    }
  };

  const hasActiveFilters = Boolean(
    activeCategory || activeSize || activeColor || activeQ || activeMaxPrice || activeSort !== "newest"
  );

  const filterPanel = (
    <div className="space-y-8">
      {/* Categories */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)]">
          Categorias
        </h3>
        <ul className="mt-3 space-y-2 text-xs">
          <li>
            <button
              type="button"
              onClick={() => updateFilter("category", "")}
              className={`min-h-8 uppercase tracking-[0.12em] transition-colors ${
                !activeCategory
                  ? "font-semibold text-[var(--color-ink)] underline underline-offset-4"
                  : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              Todas
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() => updateFilter("category", cat.slug)}
                className={`flex min-h-8 w-full items-center justify-between uppercase tracking-[0.12em] transition-colors ${
                  activeCategory === cat.slug
                    ? "font-semibold text-[var(--color-ink)] underline underline-offset-4"
                    : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                <span>{cat.name}</span>
                {cat._count ? (
                  <span className="font-mono text-[10px] text-neutral-400">
                    ({cat._count.products})
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Size Filter */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)]">
          Tamanho
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {SIZES.map((sz) => {
            const selected = activeSize === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => updateFilter("size", selected ? "" : sz)}
                className={`min-h-10 min-w-11 border px-3 text-[11px] font-medium uppercase tracking-wider transition-colors ${
                  selected
                    ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                    : "border-[var(--color-border-strong)] bg-white text-[var(--color-ink)] hover:border-[var(--color-ink)]"
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Filter */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)]">
          Cor
        </h3>
        <div className="mt-3 space-y-2">
          {availableColors.map((clr) => {
            const selected = activeColor === clr.id;
            return (
              <button
                key={clr.id}
                type="button"
                onClick={() => updateFilter("color", selected ? "" : clr.id)}
                className={`flex min-h-9 w-full items-center gap-2.5 text-left text-xs transition-colors ${
                  selected
                    ? "font-semibold text-[var(--color-ink)]"
                    : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                <span
                  className={`h-4 w-4 shrink-0 border ${
                    selected
                      ? "border-[var(--color-ink)] ring-1 ring-[var(--color-ink)] ring-offset-1"
                      : "border-neutral-300"
                  }`}
                  style={{ backgroundColor: clr.hex }}
                />
                <span>{clr.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Ceiling */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)]">
          Faixa de Preço
        </h3>
        <div className="mt-3 space-y-1.5 text-xs">
          {[
            { label: "Todos os valores", value: "" },
            { label: "Até R$ 200", value: "200" },
            { label: "Até R$ 350", value: "350" },
            { label: "Até R$ 500", value: "500" },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateFilter("maxPrice", opt.value)}
              className={`block min-h-8 text-left transition-colors ${
                activeMaxPrice === opt.value
                  ? "font-semibold text-[var(--color-ink)] underline underline-offset-4"
                  : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters ? (
        <button
          type="button"
          onClick={clearFilters}
          className="min-h-11 w-full border border-[var(--color-border-strong)] py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
        >
          Limpar Filtros
        </button>
      ) : null}
    </div>
  );

  return (
    <div>
      {/* Quick Category Pills Bar */}
      <div className="scrollbar-none mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => updateFilter("category", "")}
          className={`min-h-10 shrink-0 border px-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] transition-colors ${
            !activeCategory
              ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
              : "border-[var(--color-border)] bg-white text-[var(--color-ink-secondary)] hover:border-[var(--color-ink)]"
          }`}
        >
          Todas
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => updateFilter("category", cat.slug)}
            className={`min-h-10 shrink-0 border px-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] transition-colors ${
              activeCategory === cat.slug
                ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                : "border-[var(--color-border)] bg-white text-[var(--color-ink-secondary)] hover:border-[var(--color-ink)]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters ? (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
            Filtros:
          </span>
          {activeQ ? (
            <button
              type="button"
              onClick={() => updateFilter("q", "")}
              className="flex min-h-8 items-center gap-1.5 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-[10px] font-medium uppercase tracking-wider text-[var(--color-ink)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
            >
              Busca: {activeQ}
              <X className="h-3 w-3" />
            </button>
          ) : null}
          {activeCategory ? (
            <button
              type="button"
              onClick={() => updateFilter("category", "")}
              className="flex min-h-8 items-center gap-1.5 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-[10px] font-medium uppercase tracking-wider text-[var(--color-ink)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
            >
              {categories.find((c) => c.slug === activeCategory)?.name ?? activeCategory}
              <X className="h-3 w-3" />
            </button>
          ) : null}
          {activeSize ? (
            <button
              type="button"
              onClick={() => updateFilter("size", "")}
              className="flex min-h-8 items-center gap-1.5 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-[10px] font-medium uppercase tracking-wider text-[var(--color-ink)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
            >
              Tam: {activeSize}
              <X className="h-3 w-3" />
            </button>
          ) : null}
          {activeColor ? (
            <button
              type="button"
              onClick={() => updateFilter("color", "")}
              className="flex min-h-8 items-center gap-1.5 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-[10px] font-medium uppercase tracking-wider text-[var(--color-ink)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
            >
              Cor: {STORE_COLORS.find((c) => c.id === activeColor)?.label ?? activeColor}
              <X className="h-3 w-3" />
            </button>
          ) : null}
          {activeMaxPrice ? (
            <button
              type="button"
              onClick={() => updateFilter("maxPrice", "")}
              className="flex min-h-8 items-center gap-1.5 border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-[10px] font-medium uppercase tracking-wider text-[var(--color-ink)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
            >
              Até R$ {activeMaxPrice}
              <X className="h-3 w-3" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={clearFilters}
            className="ml-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[var(--color-ink)]"
          >
            Limpar tudo
          </button>
        </div>
      ) : null}

      {/* Top Toolbar */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleSearch} className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Buscar peça, modelo ou SKU..."
            aria-label="Buscar no catálogo"
            className="h-11 w-full border border-[var(--color-border-strong)] bg-white pl-9 pr-4 text-xs text-[var(--color-ink)] placeholder:text-neutral-400 focus:border-[var(--color-ink)] focus:outline-none"
          />
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className={`inline-flex h-11 items-center gap-2 border px-4 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors lg:hidden ${
              hasActiveFilters
                ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                : "border-[var(--color-border-strong)] text-[var(--color-ink)] hover:border-[var(--color-ink)]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros{hasActiveFilters ? " •" : ""}
          </button>

          <p className="font-mono text-[11px] text-[var(--color-ink-muted)]">
            <span className="font-semibold text-[var(--color-ink)]">{displayedTotal}</span>{" "}
            {displayedTotal === 1 ? "peça" : "peças"}
          </p>

          <select
            value={activeSort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            aria-label="Ordenar produtos"
            className="h-11 border border-[var(--color-border-strong)] bg-white px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
          >
            <option value="newest">Mais recentes</option>
            <option value="best_sellers">Mais vendidos</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="hidden lg:col-span-2 lg:block">{filterPanel}</aside>

        <div className="lg:col-span-10">
          {isPending ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="space-y-3">
                  <div className="aspect-[4/5] animate-skeleton bg-[var(--color-surface)]" />
                  <div className="h-3.5 w-2/3 animate-skeleton bg-[var(--color-surface)]" />
                  <div className="h-3 w-1/3 animate-skeleton bg-[var(--color-surface)]" />
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid
              products={displayedProducts}
              columns={3}
              emptyMessage="Nenhuma peça encontrada com os filtros selecionados."
            />
          )}

          {!activeColor && page < totalPages ? (
            <div className="mt-14 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loading}
                className="h-12 border border-[var(--color-ink)] px-10 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-white disabled:opacity-40"
              >
                {loading ? "Carregando..." : "Ver mais produtos"}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filtros do catálogo"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 ml-auto flex h-full w-80 max-w-[88vw] flex-col bg-white">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
              <span className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)]">
                Filtros
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Fechar filtros"
                className="flex h-9 w-9 items-center justify-center text-neutral-500 hover:text-[var(--color-ink)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{filterPanel}</div>
            <div className="border-t border-[var(--color-border)] bg-white p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-12 w-full bg-[var(--color-ink)] text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
              >
                Ver {displayedTotal} {displayedTotal === 1 ? "peça" : "peças"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
