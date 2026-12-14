import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/services/products";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchasePanel } from "@/components/product/ProductPurchasePanel";
import { ProductGrid } from "@/components/product/ProductGrid";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await getProductBySlug(slug);
    if (!data) {
      return { title: "Produto não encontrado" };
    }
    const { product } = data;
    const primaryImg = product.images[0]?.url;
    return {
      title: product.name,
      description: product.description.slice(0, 155),
      openGraph: {
        title: `${product.name} | JJM STORE`,
        description: product.description.slice(0, 155),
        images: primaryImg ? [{ url: primaryImg }] : undefined,
      },
    };
  } catch {
    return { title: "Produto JJM STORE" };
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);

  if (!data) {
    notFound();
  }

  const { product, relatedProducts } = data;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const displayPrice = product.promoPrice ?? product.price;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.map((img) =>
      img.url.startsWith("http") ? img.url : `${siteUrl}${img.url}`
    ),
    description: product.description,
    sku: product.sku,
    brand: {
      "@type": "Brand",
      name: "JJM STORE",
    },
    category: product.category.name,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/produto/${product.slug}`,
      priceCurrency: "BRL",
      price: displayPrice.toFixed(2),
      availability:
        product.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-8 pb-24 sm:px-6 lg:px-10 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[var(--color-ink-muted)]"
      >
        <Link href="/" className="hover:text-[var(--color-ink)]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[var(--color-ink)]">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category.slug}`}
          className="hover:text-[var(--color-ink)]"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-[var(--color-ink)]">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} productName={product.name} />
        </div>
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <ProductPurchasePanel product={product} />
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section className="mt-20 border-t border-[var(--color-border)] pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-ink-muted)]">
                COMPLETE O VISUAL
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold uppercase tracking-[0.14em] text-[var(--color-ink)]">
                Produtos Relacionados
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]"
            >
              Ver todos →
            </Link>
          </div>
          <ProductGrid products={relatedProducts} columns={4} />
        </section>
      ) : null}
    </div>
  );
}
