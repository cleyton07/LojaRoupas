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
        title: `${product.name} | SEV7N`,
        description: product.description.slice(0, 155),
        images: primaryImg ? [{ url: primaryImg }] : undefined,
      },
    };
  } catch {
    return { title: "Produto SEV7N" };
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);

  if (!data) {
    notFound();
  }

  const { product, relatedProducts } = data;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-neutral-500">
        <Link href="/" className="hover:text-neutral-950">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-neutral-950">
          Shop
        </Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-neutral-950">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-neutral-950">{product.name}</span>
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
        <section className="mt-20 border-t border-neutral-200 pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                COMPLETE O VISUAL
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold uppercase tracking-[0.14em] text-neutral-950">
                Produtos Relacionados
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-700 hover:text-neutral-950"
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
