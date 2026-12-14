import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Instagram,
  ShieldCheck,
  Truck,
  RefreshCw,
  CreditCard,
  Star,
} from "lucide-react";
import { getCatalogProducts, getCategories } from "@/services/products";
import { getStoreSettings } from "@/services/settings";
import { formatBRL } from "@/lib/format";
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
  "JJM STORE STREETWEAR ARCHIVE",
  "NÃO SIGA O PADRÃO",
  "DROP 01 // COLEÇÃO INAUGURAL",
  "ALGODÃO PENTEADO 280–420 GSM",
  "ENVIO PARA TODO O BRASIL",
  "PARCELAMENTO EM 6X SEM JUROS",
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
    span: "md:col-span-6 lg:col-span-4 aspect-[4/5] lg:aspect-auto lg:min-h-[340px]",
  },
  {
    name: "Bonés",
    slug: "bones",
    num: "05",
    subtitle: "STONEWASHED 6-PANEL",
    image: "/images/sev7n-cap.jpg",
    span: "md:col-span-6 lg:col-span-4 aspect-[4/5] lg:aspect-auto lg:min-h-[340px]",
  },
  {
    name: "Camisetas",
    slug: "camisetas",
    num: "06",
    subtitle: "ESSENTIALS 240GSM",
    image: "/images/sev7n-oversized-white.jpg",
    span: "md:col-span-6 lg:col-span-4 aspect-[4/5] lg:aspect-auto lg:min-h-[340px]",
  },
];

const TESTIMONIALS = [
  {
    name: "Rafael Costa",
    city: "São Paulo, SP",
    piece: "SEV7N Oversized Black",
    quote:
      "A gramatura de 280gsm faz toda diferença no caimento. A gola espessa não deforma e o corte boxy veste exatamente como nas fotos.",
  },
  {
    name: "Matheus Oliveira",
    city: "Curitiba, PR",
    piece: "SEV7N Hoodie 420GSM",
    quote:
      "Moletom extremamente estruturado e pesado, acabamento impecável sem estampas exageradas. Chegou em 2 dias úteis bem embalado.",
  },
  {
    name: "Gabriel Nogueira",
    city: "Belo Horizonte, MG",
    piece: "SEV7N Cargo Black",
    quote:
      "Sarja firme com caimento amplo muito bem resolvido. Os bolsos têm volume limpo e o tecido tem toque seco premium.",
  },
];

export default async function HomePage() {
  const settings = await getStoreSettings();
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
    <div className="bg-[var(--color-bg)]">
      {/* 1. ARCHITECTURAL FULL-BLEED HERO */}
      <section className="relative h-[88svh] min-h-[600px] max-h-[920px] w-full overflow-hidden bg-[var(--color-ink)]">
        <Image
          src="/images/hero-campaign.jpg"
          alt="Campanha JJM STORE DROP 01 — Streetwear Masculino"
          fill
          priority
          sizes="100vw"
          className="animate-sev7n-hero object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

        {/* Top Editorial Coordinates */}
        <div className="absolute inset-x-0 top-6 z-10 mx-auto hidden max-w-[1440px] items-center justify-between px-10 font-mono text-[10px] uppercase tracking-[0.3em] text-neutral-300 md:flex">
          <span>SÃO PAULO // 23°33&apos;S 46°38&apos;W</span>
          <span>ARCHIVAL STREETWEAR — SEASON 01</span>
        </div>

        {/* Hero Centerpiece Copy */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-4 pb-24 sm:px-6 md:justify-center md:pb-14 lg:px-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 border border-white/25 bg-black/45 px-4 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.28em] text-neutral-200">
                COLEÇÃO INAUGURAL • DROP 01
              </p>
            </div>

            <h1 className="mt-6 font-display text-5xl font-bold tracking-[0.18em] text-white sm:text-7xl lg:text-[96px] lg:leading-[0.95]">
              {settings.storeName}
            </h1>

            <p className="mt-4 font-display text-lg font-medium uppercase tracking-[0.28em] text-neutral-100 sm:text-2xl">
              NÃO SIGA O PADRÃO.
            </p>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-neutral-300">
              Silhuetas masculinas de alta gramatura e arquitetura monocromática. Desenhada para
              quem impõe presença sem excessos.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="group inline-flex h-12 items-center gap-3 bg-white px-8 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-ink)] transition-colors hover:bg-neutral-200"
              >
                Comprar Agora
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="#drop-01"
                className="inline-flex h-12 items-center border border-white/45 bg-black/30 px-8 text-xs font-medium uppercase tracking-[0.2em] text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-[var(--color-ink)]"
              >
                Lookbook Drop 01
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Dock */}
        <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/15 bg-black/55 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-center gap-6 font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-300 sm:gap-10">
              <span>01 // ALGODÃO 280–420 GSM</span>
              <span className="hidden sm:inline">02 // MODELAGEM BOXY &amp; WIDE</span>
              <span className="hidden md:inline">
                03 // FRETE GRÁTIS ACIMA DE {formatBRL(settings.freeShippingThreshold)}
              </span>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-white hover:underline"
            >
              VER CATÁLOGO <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* EDITORIAL MARQUEE RIBBON */}
      <div className="overflow-hidden border-b border-neutral-800 bg-[var(--color-ink)] py-3 text-white">
        <div className="animate-sev7n-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="mx-8 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.3em] text-neutral-300"
            >
              {item} <span className="ml-8 text-neutral-600">{"//"}</span>
            </span>
          ))}
        </div>
      </div>

      {!dbConnected ? (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs text-amber-900">
          Banco de dados ainda não inicializado neste ambiente. Configure{" "}
          <code className="font-mono font-semibold">DATABASE_URL</code> e execute{" "}
          <code className="font-mono font-semibold">npx prisma db push &amp;&amp; npm run db:seed</code>{" "}
          para carregar o catálogo.
        </div>
      ) : null}

      {/* TRUST STRIP */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-7">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--color-border)] bg-white text-[var(--color-ink)]">
                <Truck className="h-4 w-4 stroke-[1.6]" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                  Frete Grátis &gt; {formatBRL(settings.freeShippingThreshold)}
                </p>
                <p className="text-[11px] text-[var(--color-ink-secondary)]">
                  Envio rastreado para todo Brasil
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--color-border)] bg-white text-[var(--color-ink)]">
                <CreditCard className="h-4 w-4 stroke-[1.6]" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                  Até 6x Sem Juros
                </p>
                <p className="text-[11px] text-[var(--color-ink-secondary)]">
                  PIX imediato ou Cartão
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--color-border)] bg-white text-[var(--color-ink)]">
                <RefreshCw className="h-4 w-4 stroke-[1.6]" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                  1ª Troca Grátis
                </p>
                <p className="text-[11px] text-[var(--color-ink-secondary)]">
                  Até 7 dias após recebimento
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--color-border)] bg-white text-[var(--color-ink)]">
                <ShieldCheck className="h-4 w-4 stroke-[1.6]" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                  Compra 100% Segura
                </p>
                <p className="text-[11px] text-[var(--color-ink-secondary)]">
                  Dados protegidos com SSL
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LANÇAMENTOS & EDITORIAL DROP 01 */}
      <section id="drop-01" className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="group relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-surface)] lg:col-span-6">
            <Image
              src="/images/drop01-campaign.jpg"
              alt="Editorial JJM STORE DROP 01"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

            <Link
              href="/produto/sev7n-hoodie"
              className="absolute inset-x-5 bottom-5 flex items-center justify-between border border-white/25 bg-black/65 p-4 text-white backdrop-blur-md transition-colors hover:bg-black/85"
            >
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-neutral-300">
                  SHOP THE LOOK // DROP 01
                </p>
                <p className="mt-1 font-display text-sm font-semibold uppercase tracking-[0.14em]">
                  SEV7N Hoodie 420GSM + Urban Shorts
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-white text-[var(--color-ink)]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>

          <div className="lg:col-span-6 lg:pl-12">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] text-[var(--color-ink-muted)]">
              01 // LANÇAMENTOS OFICIAIS
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold uppercase leading-[1.06] tracking-[0.06em] text-[var(--color-ink)] sm:text-5xl">
              DROP 01 —<br />
              SILHUETA URBANA
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
              Nosso primeiro capítulo traduz o essencial em proporções precisas. Algodão penteado
              280gsm, moletom estruturado 420gsm e sarja utilitária com acabamento fosco sem
              elementos supérfluos.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-6 border-y border-[var(--color-border)] py-7">
              <div>
                <p className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
                  280–420
                </p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                  Gramatura GSM
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
                  BOXY
                </p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                  Corte Assinatura
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
                  SÉRIE 01
                </p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
                  Tiragem Limitada
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/shop"
                className="inline-flex h-12 items-center gap-3 bg-[var(--color-ink)] px-8 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-neutral-800"
              >
                Explorar Coleção
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop?category=oversized"
                className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--color-ink-secondary)] underline underline-offset-8 transition-colors hover:text-[var(--color-ink)]"
              >
                Ver Linha Oversized
              </Link>
            </div>
          </div>
        </div>

        {/* Lançamentos Grid */}
        <div className="mt-24">
          <div className="mb-10 flex items-end justify-between border-b border-[var(--color-border)] pb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
                SELEÇÃO DA CAMPANHA
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-[var(--color-ink)]">
                Lançamentos DROP 01
              </h3>
            </div>
            <Link
              href="/shop?sort=newest"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)] transition-opacity hover:opacity-70"
            >
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ProductGrid products={featuredProducts} columns={4} />
        </div>
      </section>

      {/* 3. VISUAL BENTO CATEGORIES SHOWCASE */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-surface)] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
                ARQUIVO DE SILHUETAS
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] sm:text-3xl">
                Categorias em Destaque
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]"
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[var(--color-border)] bg-white px-6 py-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--color-ink-muted)]">
              07 // ACESSÓRIOS &amp; COMPLEMENTOS
            </span>
            <Link
              href="/shop?category=acessorios"
              className="inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)] hover:underline"
            >
              Explorar Acessórios <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. MAIS VENDIDOS */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="mb-10 flex items-end justify-between border-b border-[var(--color-border)] pb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
              02 // MAIS PROCURADOS
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-[var(--color-ink)] sm:text-3xl">
              Mais Vendidos
            </h2>
          </div>
          <Link
            href="/shop?sort=best_sellers"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-ink)] transition-opacity hover:opacity-70"
          >
            Ver coleção <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ProductGrid products={bestSellers} columns={4} />
      </section>

      {/* 5. PROMOTIONAL BANNER */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-10">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--color-accent)]">
              CONDIÇÃO ESPECIAL DROP 01
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.1em] text-[var(--color-ink)]">
              10% OFF NO PRIMEIRO PEDIDO — CUPOM{" "}
              <span className="border-b-2 border-[var(--color-ink)] pb-0.5 font-mono">SEV7N10</span>
            </h3>
            <p className="mt-1.5 text-xs text-[var(--color-ink-secondary)]">
              Válido em pedidos acima de R$ 150. Frete grátis Standard em compras a partir de{" "}
              {formatBRL(settings.freeShippingThreshold)}.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex h-12 shrink-0 items-center bg-[var(--color-ink)] px-8 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-neutral-800"
          >
            Garantir Peça
          </Link>
        </div>
      </section>

      {/* 6. DEPOIMENTOS */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <div className="mb-10 flex flex-col justify-between gap-2 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
              AVALIAÇÕES VERIFICADAS
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-[var(--color-ink)]">
              Quem Veste JJM STORE
            </h2>
          </div>
          <p className="font-mono text-xs text-[var(--color-ink-secondary)]">
            4.9 / 5.0 média de satisfação
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between border border-[var(--color-border)] bg-white p-7"
            >
              <div>
                <div className="flex items-center gap-1 text-[var(--color-ink)]" aria-label="5 de 5 estrelas">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-[var(--color-border)] pt-4">
                <p className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-ink)]">
                  {item.name}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                  {item.city} • {item.piece}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. MANIFESTO — ARCHITECTURAL DARK EDITION */}
      <section
        id="manifesto"
        className="relative overflow-hidden bg-[var(--color-ink)] py-24 text-white lg:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex select-none items-center justify-center font-display text-[16vw] font-bold tracking-[0.18em] text-white/[0.025]"
        >
          JJM STORE
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-4xl text-center">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.32em] text-neutral-400">
              03 // MANIFESTO DA MARCA
            </p>
            <h2 className="mt-6 font-display text-3xl font-bold uppercase leading-[1.12] tracking-[0.06em] sm:text-5xl">
              &ldquo;A JJM STORE nasceu para representar quem escolhe construir o próprio caminho.&rdquo;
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
              <div key={pillar.num} className="bg-[var(--color-ink)] p-8 sm:p-10">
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
              className="inline-flex h-12 items-center gap-2 border border-white px-9 text-xs font-semibold uppercase tracking-[0.22em] text-white transition-colors hover:bg-white hover:text-[var(--color-ink)]"
            >
              Conhecer Todas as Peças
            </Link>
          </div>
        </div>
      </section>

      {/* 8. INSTAGRAM / LOOKBOOK GRID */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
              COMUNIDADE URBANA
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-[0.12em] text-[var(--color-ink)]">
              {settings.instagramHandle}
            </h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)] hover:opacity-70"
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
              className="group relative aspect-[4/5] overflow-hidden bg-[var(--color-surface)]"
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
      <section className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-16 lg:py-24">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-10 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-lg">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
              PRIVATE ACCESS
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.1em] text-[var(--color-ink)] sm:text-3xl">
              Entre para a lista antecipada da JJM STORE.
            </h2>
            <p className="mt-2.5 text-sm text-[var(--color-ink-secondary)]">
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
