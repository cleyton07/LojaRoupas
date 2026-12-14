import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getCatalogProducts, getCategories } from "@/services/products";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    size?: string;
    color?: string;
    maxPrice?: string;
    minPrice?: string;
    sort?: "newest" | "price_asc" | "price_desc" | "best_sellers";
    q?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ searchParams }: ShopPageProps): Promise<Metadata> {
  const sp = await searchParams;
  const categoryLabel = sp.category
    ? sp.category.charAt(0).toUpperCase() + sp.category.slice(1)
    : null;
  const title = categoryLabel
    ? `${categoryLabel} — Catálogo JJM STORE`
    : sp.q
      ? `Busca: "${sp.q}" — Catálogo JJM STORE`
      : "Shop — Catálogo Completo";

  return {
    title,
    description:
      "Explore todo o catálogo JJM STORE: camisetas oversized, hoodies 420gsm, calças cargo, bermudas urbanas e headwear minimalista.",
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const sp = await searchParams;

  let catalog = {
    products: [] as Awaited<ReturnType<typeof getCatalogProducts>>["products"],
    total: 0,
    page: 1,
    totalPages: 1,
  };
  let categories: Awaited<ReturnType<typeof getCategories>> = [];

  try {
    const [catData, cats] = await Promise.all([
      getCatalogProducts({
        category: sp.category,
        size: sp.size,
        minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
        maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
        sort: sp.sort ?? "newest",
        q: sp.q,
        page: sp.page ? Number(sp.page) : 1,
        limit: 12,
      }),
      getCategories(false),
    ]);
    catalog = catData;
    categories = cats;
  } catch {
    // fallback if DB is not yet migrated
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mb-10">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
          JJM STORE CATÁLOGO
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[0.14em] text-[var(--color-ink)] sm:text-4xl">
          SHOP ALL
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[var(--color-ink-secondary)]">
          Peças projetadas com caimento preciso, algodão de alta gramatura e estética urbana
          atemporal.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="space-y-3">
                <div className="aspect-[4/5] animate-skeleton bg-[var(--color-surface)]" />
                <div className="h-3.5 w-2/3 animate-skeleton bg-[var(--color-surface)]" />
                <div className="h-3 w-1/3 animate-skeleton bg-[var(--color-surface)]" />
              </div>
            ))}
          </div>
        }
      >
        <ShopCatalogClient
          initialProducts={catalog.products}
          initialTotal={catalog.total}
          initialPage={catalog.page}
          initialTotalPages={catalog.totalPages}
          categories={categories}
        />
      </Suspense>
    </div>
  );
}
