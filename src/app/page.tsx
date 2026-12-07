import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Instagram, ShieldCheck, Truck, Sparkles, RefreshCw, Zap } from "lucide-react";
import { getCatalogProducts, getCategories } from "@/services/products";
import { ProductGrid } from "@/components/product/ProductGrid";
import { NewsletterForm } from "@/components/home/NewsletterForm";

export const dynamic = "force-dynamic";

const SOCIAL_LOOKS = [
  { src: "/images/hero-campaign.jpg", label: "LOOK 01 — DROP 01", tag: "OVERSIZED / CARGO" },
  { src: "/images/sev7n-oversized-black.jpg", label: "LOOK 02 — STUDIO ARCHIVE", tag: "280GSM COTTON" },
  { src: "/images/drop01-campaign.jpg", label: "LOOK 03 — HEAVY HOODIE", tag: "420GSM FLEECE" },
  { src: "/images/sev7n-cargo-black.jpg", label: "LOOK 04 — UTILITY", tag: "WIDE STRAIGHT" },
];

const MARQUEE_ITEMS = [
  "SEV7N STREETWEAR ARCHIVE",
  "NÃO SIGA O PADRÃO",
  "DROP 01 // LIMITED COLLECTION",
  "HEAVYWEIGHT COTTON 280–420 GSM",
  "ENVIO EXPRESSO BRASIL",
  "PARCELAMENTO EM 6X SEM JUROS",
  "5% OFF NO PIX",
];

const BENTO_CATEGORIES = [
  {
    name: "Oversized",
    slug: "oversized",
    num: "01",
    subtitle: "280GSM BOXY FIT",
    image: "/images/sev7n-oversized-black.jpg",
    span: "md:col-span-6 lg:col-span-5 aspect-[4/5] lg:aspect-auto lg:min-h-[480px]",
  },
  {
    name: "Moletons",
    slug: "moletons",
    num: "02",
    subtitle: "420GSM HEAVY FLEECE",
    image: "/images/drop01-campaign.jpg",
    span: "md:col-span-6 lg:col-span-4 aspect-[4/5] lg:aspect-auto lg:min-h-[480px]",
  },
  {
    name: "Calças Cargo",
    slug: "calcas",
    num: "03",
    subtitle: "WIDE UTILITY CARGO",
    image: "/images/sev7n-cargo-black.jpg",
    span: "md:col-span-6 lg:col-span-3 aspect-[4/5] lg:aspect-auto lg:min-h-[480px]",
  },
  {
    name: "Bermudas",
    slug: "bermudas",
    num: "04",
    subtitle: "FRENCH TERRY 360GSM",
    image: "/images/sev7n-urban-shorts.jpg",
    span: "md:col-span-6 lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:min-h-[320px]",
  },
  {
    name: "Headwear & Bonés",
    slug: "bones",
    num: "05",
    subtitle: "STONEWASHED 6-PANEL",
    image: "/images/sev7n-cap.jpg",
    span: "md:col-span-6 lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:min-h-[320px]",
  },
  {
    name: "Camisetas Heavy",
    slug: "camisetas",
    num: "06",
    subtitle: "ESSENTIALS 240GSM",
    image: "/images/sev7n-oversized-white.jpg",
    span: "md:col-span-6 lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:min-h-[320px]",
  },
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
      {/* 1. ARCHITECTURAL LUXURY HERO */}
      <section className="relative h-[92svh] min-h-[640px] max-h-[960px] w-full overflow-hidden bg-neutral-950">
        <Image
          src="/images/hero-campaign.jpg"
          alt="Campanha SEV7N DROP 01 — Luxury Streetwear"
          fill
          priority
          sizes="100vw"
          className="animate-sev7n-hero object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />

        {/* Top Editorial Coordinates */}
        <div className="absolute inset-x-0 top-6 z-10 mx-auto hidden max-w-[1440px] items-center justify-between px-10 font-mono text-[10px] uppercase tracking-[0.3em] text-neutral-400 md:flex">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            DROP 01 • IN STOCK
          </span>
          <span>SÃO PAULO // 23°33&apos;S 46°38&apos;W</span>
          <span>ARCHIVAL STREETWEAR — LIMITED EDITION</span>
        </div>

        {/* Hero Centerpiece Copy */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-4 pb-28 sm:px-6 md:justify-center md:pb-16 lg:px-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 border border-white/20 bg-black/50 px-4 py-1.5 backdrop-blur-md rounded-full">
              <Sparkles className="h-3 w-3 text-white" />
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.28em] text-neutral-200">
                COLEÇÃO EXCLUSIVA • DROP 01
              </p>
            </div>

            <h1 className="mt-6 font-display text-6xl font-extrabold tracking-[0.22em] text-white sm:text-8xl lg:text-[110px] lg:leading-[0.92]">
              SEV7N
            </h1>

            <p className="mt-3 font-display text-lg font-semibold uppercase tracking-[0.3em] text-neutral-200 sm:text-2xl">
              NÃO SIGA O PADRÃO.
            </p>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-neutral-300">
              Streetwear contemporâneo de alta densidade textil e proporções monumentais. Criado para quem lidera com presença sóbria e refinada.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="group inline-flex h-13 items-center gap-3 bg-white px-9 text-xs font-bold uppercase tracking-[0.22em] text-neutral-950 transition-all hover:bg-neutral-200 hover:shadow-[0_0_24px_rgba(255,255,255,0.25)]"
              >
                COMPRAR COLEÇÃO
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="#drop-01"
                className="inline-flex h-13 items-center border border-white/40 bg-black/40 px-8 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md transition-all hover:border-white hover:bg-white hover:text-neutral-950"
              >
                EXPLORAR LOOKBOOK
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Dock */}
        <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/10 bg-black/60 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-center gap-6 sm:gap-10 font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-300">
              <span className="flex items-center gap-2"><Truck className="h-3.5 w-3.5 text-neutral-400" /> FRETE GRÁTIS &gt; R$ 499</span>
              <span className="hidden sm:flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-neutral-400" /> 100% ALGODÃO 280–420 GSM</span>
              <span className="hidden md:flex items-center gap-2"><RefreshCw className="h-3.5 w-3.5 text-neutral-400" /> 1ª TROCA GRÁTIS EM 7 DIAS</span>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-white hover:underline"
            >
              VER CATÁLOGO COMPLETO <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* EDITORIAL MARQUEE RIBBON */}
      <div className="overflow-hidden border-b border-neutral-800 bg-neutral-950 py-3.5 text-white">
        <div className="animate-sev7n-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="mx-8 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.3em] text-neutral-300"
            >
              {item} <span className="ml-8 text-neutral-700">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. VALUE PROPOSITION STRIP */}
      <section className="border-b border-neutral-200 bg-[#FAFAFA] py-8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white border border-neutral-200 text-neutral-950 shadow-sm">
                <Truck className="h-5 w-5 stroke-[1.6]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-950">Envio para Todo Brasil</p>
                <p className="text-[11px] text-neutral-500">Frete grátis acima de R$ 499</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white border border-neutral-200 text-neutral-950 shadow-sm">
                <Zap className="h-5 w-5 stroke-[1.6] text-emerald-600 fill-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-950">5% OFF no PIX</p>
                <p className="text-[11px] text-neutral-500">Aprovação imediata</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white border border-neutral-200 text-neutral-950 shadow-sm">
                <RefreshCw className="h-5 w-5 stroke-[1.6]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-950">Troca Sem Complicação</p>
                <p className="text-[11px] text-neutral-500">7 dias para testar</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white border border-neutral-200 text-neutral-950 shadow-sm">
                <ShieldCheck className="h-5 w-5 stroke-[1.6]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-950">Até 6x Sem Juros</p>
                <p className="text-[11px] text-neutral-500">No cartão de crédito</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DROP 01 — SHOP THE LOOK CAMPAIGN */}
      <section id="drop-01" className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="group relative aspect-[4/5] w-full overflow-hidden bg-neutral-100 lg:col-span-6 shadow-md">
            <Image
              src="/images/drop01-campaign.jpg"
              alt="Editorial SEV7N DROP 01"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

            {/* Shop the Look Floating Card */}
            <Link
              href="/produto/sev7n-hoodie"
              className="absolute inset-x-5 bottom-5 flex items-center justify-between border border-white/20 bg-black/60 p-4 text-white backdrop-blur-md transition-all hover:bg-black/80"
            >
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-neutral-300">
                  SHOP THE LOOK // DROP 01
                </p>
                <p className="mt-1 font-display text-sm font-semibold uppercase tracking-[0.14em]">
                  SEV7N Hoodie 420GSM + Urban Shorts
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-white text-neutral-950 rounded">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>

          <div className="lg:col-span-6 lg:pl-12">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.3em] text-neutral-400">
              01 // LANÇAMENTO OFICIAL
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[1.05] tracking-[0.06em] text-neutral-950 sm:text-5xl">
              DROP 01 —<br />
              SILHUETA URBANA
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-base">
              Nosso primeiro capítulo traduz o essencial em proporções precisas. Algodão penteado
              280gsm, moletom estruturado 420gsm e sarja utilitária com acabamento fosco sem
              elementos supérfluos.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-6 border-y border-neutral-200 py-7">
              <div>
                <p className="font-display text-2xl font-bold text-neutral-950 sm:text-3xl">
                  280–420
                </p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                  Gramatura GSM
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-neutral-950 sm:text-3xl">BOXY</p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                  Corte Assinatura
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-neutral-950 sm:text-3xl">
                  SÉRIE 01
                </p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                  Tiragem Limitada
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link
                href="/shop"
                className="inline-flex h-13 items-center gap-3 bg-neutral-950 px-8 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-all hover:bg-neutral-800"
              >
                Explorar Coleção
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop?category=oversized"
                className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-700 underline underline-offset-8 transition-colors hover:text-neutral-950"
              >
                Ver Linha Oversized
              </Link>
            </div>
          </div>
        </div>

        {/* Featured Drops Grid */}
        <div className="mt-24">
          <div className="mb-10 flex items-end justify-between border-b border-neutral-200 pb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-neutral-400">
                SELEÇÃO DA CAMPANHA
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-neutral-950">
                Destaques DROP 01
              </h3>
            </div>
            <Link
              href="/shop?sort=newest"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-800 transition-colors hover:text-neutral-950"
            >
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ProductGrid products={featuredProducts} columns={4} />
        </div>
      </section>

      {/* 4. VISUAL BENTO CATEGORIES SHOWCASE */}
      <section className="border-y border-neutral-200 bg-[#F7F7F7] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-neutral-500">
                ARQUIVO DE SILHUETAS
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-neutral-950 sm:text-3xl">
                Categorias SEV7N
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-600 hover:text-neutral-950"
            >
              Catálogo Completo ({categories.length || 7} linhas) →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {BENTO_CATEGORIES.map((item) => (
              <Link
                key={item.slug}
                href={`/shop?category=${item.slug}`}
                className={`group relative overflow-hidden bg-neutral-900 ${item.span}`}
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10 transition-opacity duration-300 group-hover:from-black/90" />

                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 text-white/80">
                  <span className="font-mono text-[10px] tracking-[0.24em]">{item.num}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-neutral-300">
                    {item.subtitle}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold uppercase tracking-[0.16em]">
                    {item.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BEST SELLERS */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="mb-10 flex items-end justify-between border-b border-neutral-200 pb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-neutral-400">
              02 // MAIS PROCURADOS
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-neutral-950 sm:text-3xl">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/shop?sort=best_sellers"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-800 transition-colors hover:text-neutral-950"
          >
            Ver coleção <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ProductGrid products={bestSellers} columns={4} />
      </section>

      {/* 6. MANIFESTO — ARCHITECTURAL DARK EDITION */}
      <section
        id="manifesto"
        className="relative overflow-hidden bg-neutral-950 py-24 text-white lg:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[24vw] font-bold tracking-[0.2em] text-white/[0.025] select-none"
        >
          SEV7N
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-4xl text-center">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.32em] text-neutral-400">
              03 // MANIFESTO DA MARCA
            </p>
            <h2 className="mt-6 font-display text-3xl font-bold uppercase leading-[1.12] tracking-[0.06em] sm:text-5xl">
              &ldquo;A SEV7N nasceu para representar quem escolhe construir o próprio caminho.&rdquo;
            </h2>
            <p className="mx-auto mt-7 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              Rejeitamos o ruído visual e as tendências descartáveis. Cada peça é construída com
              estética urbana minimalista, tecidos encorpados e disciplina nos detalhes — sem
              regras desnecessárias, feita para impor presença em silêncio.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-px border border-neutral-800 bg-neutral-800 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "MATÉRIA-PRIMA PESADA",
                desc: "Malhas e sarjas selecionadas entre 240gsm e 420gsm com toque estruturado e zero transparência.",
              },
              {
                num: "02",
                title: "MODELAGEM PRECISA",
                desc: "Caimento boxy e wide desenvolvido com ombros deslocados e proporção contemporânea.",
              },
              {
                num: "03",
                title: "ESTÉTICA SILENCIOSA",
                desc: "Paleta monocromática atemporal pensada para combinar entre si em qualquer cenário urbano.",
              },
            ].map((pillar) => (
              <div key={pillar.num} className="bg-neutral-950 p-8 sm:p-10">
                <span className="font-mono text-[11px] tracking-[0.22em] text-neutral-500">
                  {pillar.num}
                </span>
                <h3 className="mt-4 font-display text-sm font-semibold uppercase tracking-[0.18em] text-white">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-neutral-400">{pillar.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/shop"
              className="inline-flex h-12 items-center gap-2 border border-white px-9 text-xs font-semibold uppercase tracking-[0.22em] text-white transition-colors hover:bg-white hover:text-neutral-950"
            >
              Conhecer Todas as Peças
            </Link>
          </div>
        </div>
      </section>

      {/* 7. PROMOTIONAL STRIP */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-10">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-400">
              CONDIÇÃO ESPECIAL DROP 01
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.1em] text-neutral-950">
              10% OFF NO PRIMEIRO PEDIDO — CUPOM{" "}
              <span className="border-b-2 border-neutral-950 pb-0.5 font-mono">SEV7N10</span>
            </h3>
            <p className="mt-1.5 text-xs text-neutral-600">
              Válido em pedidos acima de R$ 150. Frete grátis Standard em compras a partir de R$ 499.
            </p>
          </div>
          <Link
            href="/shop"
            className="shrink-0 bg-neutral-950 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-neutral-800"
          >
            Garantir Peça
          </Link>
        </div>
      </section>

      {/* 8. INSTAGRAM / LOOKBOOK GRID */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-neutral-400">
              COMUNIDADE URBANA
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-neutral-950">
              @SEV7N.STUDIO
            </h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-900 hover:opacity-70"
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
              className="group relative aspect-[3/4] overflow-hidden bg-neutral-100 shadow-sm"
            >
              <Image
                src={item.src}
                alt={item.label}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-neutral-300">
                  {item.tag}
                </p>
                <p className="mt-1 font-display text-xs font-semibold uppercase tracking-[0.16em] text-white">
                  {item.label}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. NEWSLETTER */}
      <section className="border-t border-neutral-200 bg-[#F7F7F7] py-16 lg:py-24">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-10 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-lg">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
              PRIVATE ACCESS
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.1em] text-neutral-950 sm:text-3xl">
              Entre para a lista antecipada da SEV7N.
            </h2>
            <p className="mt-2.5 text-sm text-neutral-600">
              Receba alertas de reposição, acesso prioritário aos próximos drops e lançamentos
              limitados antes da abertura pública.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
