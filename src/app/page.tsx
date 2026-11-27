import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Instagram } from "lucide-react";
import { getCatalogProducts, getCategories } from "@/services/products";
import { ProductGrid } from "@/components/product/ProductGrid";
import { NewsletterForm } from "@/components/home/NewsletterForm";

export const dynamic = "force-dynamic";

const SOCIAL_LOOKS = [
  { src: "/images/hero-campaign.jpg", label: "LOOK 01 — DROP 01" },
  { src: "/images/sev7n-oversized-black.jpg", label: "OVERSIZED 280GSM" },
  { src: "/images/drop01-campaign.jpg", label: "ESSENTIAL HOODIE" },
  { src: "/images/sev7n-cargo-black.jpg", label: "CARGO ARCHITECTURE" },
];

export default async function HomePage() {
  let featuredProducts: Awaited<ReturnType<typeof getCatalogProducts>>["products"] = [];
  let bestSellers: Awaited<ReturnType<typeof getCatalogProducts>>["products"] = [];
  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  let dbConnected = true;

  try {
    const [featuredRes, bestRes, cats] = await Promise.all([
      getCatalogProducts({ featured: true, limit: 4 }),
      getCatalogProducts({ bestSeller: true, limit: 4, sort: "best_sellers" }),
      getCategories(false),
    ]);
    featuredProducts = featuredRes.products;
    bestSellers = bestRes.products;
    categories = cats;
  } catch {
    dbConnected = false;
  }

  return (
    <div className="bg-white">
      {/* 1. HERO CAMPAIGN */}
      <section className="relative h-[84vh] min-h-[560px] max-h-[880px] w-full overflow-hidden bg-neutral-950">
        <Image
          src="/images/hero-campaign.jpg"
          alt="Campanha SEV7N DROP 01 — Streetwear Masculino"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-4 pb-16 sm:px-6 md:justify-center md:pb-0 lg:px-10">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-neutral-300">
              COLEÇÃO INAUGURAL • DROP 01
            </p>
            <h1 className="mt-4 font-display text-5xl font-bold tracking-[0.22em] text-white sm:text-6xl lg:text-7xl">
              SEV7N
            </h1>
            <p className="mt-3 font-display text-lg font-medium uppercase tracking-[0.18em] text-neutral-100 sm:text-xl">
              NÃO SIGA O PADRÃO.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-300">
              Peças masculinas de alta gramatura, corte arquitetônico e presença monocromática
              desenvolvidas para o ritmo urbano contemporâneo.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="inline-flex h-12 items-center gap-3 bg-white px-8 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-950 transition-colors hover:bg-neutral-200"
              >
                COMPRAR AGORA
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#drop-01"
                className="inline-flex h-12 items-center border border-white/40 px-7 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:border-white hover:bg-white/10"
              >
                VER DROP 01
              </Link>
            </div>
          </div>
        </div>
      </section>

      {!dbConnected ? (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs text-amber-900">
          Banco de dados ainda não inicializado neste ambiente. Configure{" "}
          <code className="font-mono font-semibold">DATABASE_URL</code> e execute{" "}
          <code className="font-mono font-semibold">npx prisma db push &amp;&amp; npm run db:seed</code>{" "}
          para carregar o catálogo.
        </div>
      ) : null}

      {/* 2. DROP 01 — CAMPAIGN + FEATURED LAUNCHES */}
      <section id="drop-01" className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100 lg:col-span-6">
            <Image
              src="/images/drop01-campaign.jpg"
              alt="Editorial SEV7N DROP 01"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-6 lg:pl-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
              LANÇAMENTO OFICIAL
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-[0.12em] text-neutral-950 sm:text-4xl">
              DROP 01 — SILHUETA URBANA
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-neutral-600">
              Nosso primeiro capítulo traduz o essencial em proporções precisas. Algodão penteado
              280gsm, moletom estruturado 420gsm e sarja utilitária com acabamento fosco sem
              elementos supérfluos.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-6 border-y border-neutral-200 py-6">
              <div>
                <p className="font-display text-xl font-bold text-neutral-950">280–420</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                  Gramatura GSM
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-neutral-950">BOXY</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                  Corte Assinatura
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-neutral-950">LIMITADO</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                  Tiragem Numerada
                </p>
              </div>
            </div>
            <Link
              href="/shop"
              className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-950 underline underline-offset-8 transition-opacity hover:opacity-65"
            >
              Explorar Coleção Completa
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Featured Drops Grid */}
        <div className="mt-16">
          <div className="mb-8 flex items-end justify-between border-b border-neutral-200 pb-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                EM DESTAQUE
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold uppercase tracking-[0.14em] text-neutral-950">
                Lançamentos DROP 01
              </h3>
            </div>
            <Link
              href="/shop?sort=newest"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-700 hover:text-neutral-950"
            >
              Ver todos →
            </Link>
          </div>

          <ProductGrid products={featuredProducts} columns={4} />
        </div>
      </section>

      {/* 3. CATEGORIES STRIP */}
      <section className="border-y border-neutral-200 bg-neutral-50 py-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                NAVEGUE POR LINHA
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold uppercase tracking-[0.14em] text-neutral-950">
                Categorias
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {(categories.length > 0
              ? categories
              : [
                  { id: "1", name: "Camisetas", slug: "camisetas" },
                  { id: "2", name: "Oversized", slug: "oversized" },
                  { id: "3", name: "Bermudas", slug: "bermudas" },
                  { id: "4", name: "Calças", slug: "calcas" },
                  { id: "5", name: "Moletons", slug: "moletons" },
                  { id: "6", name: "Bonés", slug: "bones" },
                  { id: "7", name: "Acessórios", slug: "acessorios" },
                ]
            ).map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col justify-between border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
              >
                <span className="text-[10px] uppercase tracking-[0.18em] text-neutral-400 group-hover:text-neutral-400">
                  SEV7N
                </span>
                <span className="mt-6 font-display text-xs font-semibold uppercase tracking-[0.16em]">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. BEST SELLERS */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="mb-8 flex items-end justify-between border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
              MAIS PROCURADOS
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold uppercase tracking-[0.14em] text-neutral-950">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/shop?sort=best_sellers"
            className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-700 hover:text-neutral-950"
          >
            Ver coleção →
          </Link>
        </div>

        <ProductGrid products={bestSellers} columns={4} />
      </section>

      {/* 5. MANIFESTO */}
      <section id="manifesto" className="bg-neutral-950 py-20 text-white lg:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-neutral-400">
              MANIFESTO SEV7N
            </p>
            <h2 className="mt-5 font-display text-3xl font-bold uppercase leading-tight tracking-[0.08em] sm:text-4xl lg:text-5xl">
              &ldquo;A SEV7N nasceu para representar quem escolhe construir o próprio caminho.&rdquo;
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              Rejeitamos o ruído visual e as tendências passageiras. Cada peça é desenhada com
              estética urbana minimalista, matérias-primas densas e disciplina nos detalhes — sem
              regras desnecessárias, feita para durar e impor presença em silêncio.
            </p>
            <div className="mt-10">
              <Link
                href="/shop"
                className="inline-flex h-12 items-center gap-2 border border-white px-8 text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-neutral-950"
              >
                Conhecer as Peças
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PROMOTIONAL BANNER */}
      <section className="border-b border-neutral-200 bg-neutral-100">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-10">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-neutral-500">
              BENEFÍCIO DE LANÇAMENTO
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.1em] text-neutral-950">
              10% OFF NO PRIMEIRO DROP COM O CUPOM <span className="underline">SEV7N10</span>
            </h3>
            <p className="mt-1 text-xs text-neutral-600">
              Válido para compras acima de R$ 150. Frete grátis Standard a partir de R$ 499.
            </p>
          </div>
          <Link
            href="/shop"
            className="shrink-0 bg-neutral-950 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
          >
            Aproveitar Agora
          </Link>
        </div>
      </section>

      {/* 7. INSTAGRAM / SOCIAL GRID */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
              COMUNIDADE URBANA
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold uppercase tracking-[0.14em] text-neutral-950">
              @SEV7N.STUDIO
            </h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-neutral-800 hover:text-neutral-950"
          >
            <Instagram className="h-4 w-4" />
            Seguir no Instagram
          </a>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {SOCIAL_LOOKS.map((item) => (
            <Link
              key={item.label}
              href="/shop"
              className="group relative aspect-[3/4] overflow-hidden bg-neutral-100"
            >
              <Image
                src={item.src}
                alt={item.label}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white">
                  {item.label}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. NEWSLETTER */}
      <section className="border-t border-neutral-200 bg-neutral-50 py-16 lg:py-20">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-lg">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-neutral-500">
              ACESSO ANTECIPADO
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.12em] text-neutral-950">
              Receba os próximos drops antes de todo mundo.
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Cadastre seu e-mail para alertas de reposição, lançamentos exclusivos e editoriais.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
