"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/types";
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
    activeCategory || activeSize || activeQ || activeMaxPrice || activeSort !== "newest"
  );

  const filterPanel = (
    <div className="space-y-8">
      {/* Categories */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-950">
          Categorias
        </h3>
        <ul className="mt-3 space-y-2 text-xs">
          <li>
            <button
              type="button"
              onClick={() => updateFilter("category", "")}
              className={`uppercase tracking-[0.12em] transition-colors ${
                !activeCategory
                  ? "font-semibold text-neutral-950 underline underline-offset-4"
                  : "text-neutral-500 hover:text-neutral-950"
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
                className={`flex w-full items-center justify-between uppercase tracking-[0.12em] transition-colors ${
                  activeCategory === cat.slug
                    ? "font-semibold text-neutral-950 underline underline-offset-4"
                    : "text-neutral-500 hover:text-neutral-950"
                }`}
              >
                <span>{cat.name}</span>
                {cat._count ? (
                  <span className="text-[10px] text-neutral-400">({cat._count.products})</span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Size Filter */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-950">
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
                className={`min-w-10 border px-3 py-2 text-[11px] font-medium uppercase tracking-wider transition-colors ${
                  selected
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-950"
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Ceiling */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-950">
          Faixa de Preço
        </h3>
        <div className="mt-3 space-y-2 text-xs">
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
              className={`block text-left transition-colors ${
                activeMaxPrice === opt.value
                  ? "font-semibold text-neutral-950 underline underline-offset-4"
                  : "text-neutral-500 hover:text-neutral-950"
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
          className="w-full border border-neutral-300 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-800 transition-colors hover:border-neutral-950 hover:text-neutral-950"
        >
          Limpar Filtros
        </button>
      ) : null}
    </div>
  );

  return (
    <div>
      {/* Top Toolbar */}
      <div className="mb-8 flex flex-col gap-4 border-b border-neutral-200 pb-6 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleSearch} className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Buscar peça, SKU ou modelo..."
            className="h-10 w-full border border-neutral-300 bg-white pl-9 pr-4 text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
          />
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 border border-neutral-300 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-900 lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros
          </button>

          <p className="text-xs text-neutral-500">
            {total} {total === 1 ? "peça encontrada" : "peças encontradas"}
          </p>

          <select
            value={activeSort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            aria-label="Ordenar produtos"
            className="h-10 border border-neutral-300 bg-white px-3 text-xs uppercase tracking-[0.1em] text-neutral-900 focus:border-neutral-950 focus:outline-none"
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

        <div className={`lg:col-span-10 ${isPending ? "opacity-60 transition-opacity" : ""}`}>
          <ProductGrid
            products={products}
            columns={3}
            emptyMessage="Nenhuma peça encontrada com os filtros selecionados."
          />

          {page < totalPages ? (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loading}
                className="border border-neutral-950 px-8 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-neutral-950 transition-colors hover:bg-neutral-950 hover:text-white disabled:opacity-50"
              >
                {loading ? "Carregando..." : "Carregar mais produtos"}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-6">
            <div className="mb-6 flex items-center justify-between border-b border-neutral-200 pb-4">
              <span className="font-display text-xs font-semibold uppercase tracking-[0.2em]">
                Filtros
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Fechar filtros"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      ) : null}
    </div>
  );
}
