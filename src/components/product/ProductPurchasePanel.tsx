"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  Share2,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatBRL } from "@/lib/format";
import { calculateShippingCost } from "@/lib/shipping";
import { getProductColorOptions } from "@/lib/product-meta";
import { useStore } from "@/context/StoreContext";
import { SizeSelector } from "@/components/product/SizeSelector";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface ProductPurchasePanelProps {
  product: ProductDTO;
}

export function ProductPurchasePanel({ product }: ProductPurchasePanelProps) {
  const router = useRouter();
  const { addToCart, notify, isWishlisted, toggleWishlist, settings } = useStore();

  const colorOptions = getProductColorOptions(product);
  const [selectedColor, setSelectedColor] = useState<string>(colorOptions[0]?.label ?? "Preto");

  const firstAvailable = product.sizes.find((s) => s.stock > 0)?.size ?? null;
  const [selectedSize, setSelectedSize] = useState<string | null>(firstAvailable);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState<"cart" | "buy" | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [cep, setCep] = useState("");
  const [shippingCalculated, setShippingCalculated] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<"specs" | "exchange" | null>("specs");

  const activeSizeObj = product.sizes.find((s) => s.size === selectedSize);
  const maxStock = activeSizeObj?.stock ?? 0;

  const hasPromo = product.promoPrice !== null && product.promoPrice < product.price;
  const displayPrice = hasPromo ? product.promoPrice! : product.price;
  const discountPct = hasPromo
    ? Math.round(((product.price - product.promoPrice!) / product.price) * 100)
    : 0;

  const wishlisted = isWishlisted(product.id);

  const standardCost = calculateShippingCost("STANDARD", displayPrice, settings);
  const expressCost = calculateShippingCost("EXPRESS", displayPrice, settings);

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    setQuantity(1);
  };

  const handleAdd = async (goToCheckout: boolean) => {
    if (!selectedSize) {
      notify("Selecione um tamanho para continuar.", "error");
      return;
    }
    setSubmitting(goToCheckout ? "buy" : "cart");
    const ok = await addToCart(
      product.id,
      selectedSize,
      quantity,
      !goToCheckout,
      selectedColor
    );
    setSubmitting(null);
    if (ok && goToCheckout) {
      router.push("/checkout");
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: product.name,
          text: `Confira ${product.name} na ${settings.storeName}`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      notify("Link copiado para a área de transferência.", "success");
    }
  };

  const handleCepChange = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 8);
    const formatted = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    setCep(formatted);
    setCepError(null);
  };

  const handleCalculateShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) {
      setCepError("Informe um CEP válido com 8 dígitos.");
      setShippingCalculated(false);
      return;
    }
    setCepError(null);
    setShippingCalculated(true);
  };

  return (
    <>
      <div className="flex flex-col">
        {/* Top Meta Info */}
        <div className="border-b border-[var(--color-border)] pb-6">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-ink-muted)]">
              {product.category.name} {product.dropTag ? `// ${product.dropTag}` : ""}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-neutral-400">SKU: {product.sku}</span>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={wishlisted ? "Remover dos favoritos" : "Salvar nos favoritos"}
                aria-pressed={wishlisted}
                className="flex h-8 w-8 items-center justify-center text-neutral-500 transition-colors hover:text-[var(--color-ink)]"
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? "fill-[var(--color-ink)] text-[var(--color-ink)]" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Compartilhar produto"
                className="flex h-8 w-8 items-center justify-center text-neutral-500 transition-colors hover:text-[var(--color-ink)]"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.06em] text-[var(--color-ink)] sm:text-3xl">
            {product.name}
          </h1>

          {/* Pricing */}
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
              {formatBRL(displayPrice)}
            </span>
            {hasPromo ? (
              <>
                <span className="text-sm text-neutral-400 line-through">
                  {formatBRL(product.price)}
                </span>
                <span className="bg-[var(--color-accent)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                  -{discountPct}%
                </span>
              </>
            ) : null}
          </div>
          <p className="mt-1.5 text-xs text-[var(--color-ink-secondary)]">
            ou em até <strong className="text-[var(--color-ink)]">6x de {formatBRL(displayPrice / 6)}</strong> sem juros •{" "}
            <strong className="text-[var(--color-ink)]">PIX</strong> ou <strong className="text-[var(--color-ink)]">WhatsApp</strong>
          </p>
        </div>

        {/* Description */}
        <p className="mt-6 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
          {product.description}
        </p>

        {/* Visual Color Selection */}
        <div className="mt-7">
          <p className="mb-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
            Cor —{" "}
            <span className="font-normal text-[var(--color-ink-secondary)]">{selectedColor}</span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {colorOptions.map((opt) => {
              const isCurrent = opt.label === selectedColor;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedColor(opt.label)}
                  aria-label={`Selecionar cor ${opt.label}`}
                  aria-pressed={isCurrent}
                  title={opt.label}
                  className={`flex h-10 items-center gap-2 border px-3 transition-colors ${
                    isCurrent
                      ? "border-[var(--color-ink)] bg-[var(--color-surface)] ring-1 ring-[var(--color-ink)]"
                      : "border-[var(--color-border-strong)] bg-white hover:border-[var(--color-ink)]"
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 border border-neutral-300"
                    style={{ backgroundColor: opt.hex }}
                  />
                  <span className="text-xs font-medium text-[var(--color-ink)]">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Size Selector */}
        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
              Tamanho {selectedSize ? `— ${selectedSize}` : ""}
            </span>
            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="inline-flex min-h-8 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink-secondary)] underline underline-offset-4 hover:text-[var(--color-ink)]"
            >
              <Ruler className="h-3.5 w-3.5" />
              Tabela de medidas
            </button>
          </div>

          <SizeSelector
            sizes={product.sizes}
            selectedSize={selectedSize}
            onSelect={handleSizeSelect}
          />

          <div className="mt-3 flex items-center gap-2 text-xs">
            {product.totalStock <= 0 ? (
              <span className="font-medium text-[var(--color-danger)]">
                Produto temporariamente esgotado
              </span>
            ) : activeSizeObj ? (
              <span
                className={`inline-flex items-center gap-1.5 ${
                  maxStock <= 5 ? "font-medium text-amber-800" : "text-[var(--color-ink-secondary)]"
                }`}
              >
                <Check
                  className={`h-3.5 w-3.5 ${
                    maxStock <= 5 ? "text-amber-700" : "text-[var(--color-accent)]"
                  }`}
                />
                {maxStock <= 5
                  ? `Estoque baixo: últimas ${maxStock} unidade(s) no tamanho ${activeSizeObj.size}`
                  : `Disponível em estoque (${maxStock} unidades)`}
              </span>
            ) : null}
          </div>
        </div>

        {/* Quantity + Actions */}
        <div className="mt-7 space-y-3">
          <div className="flex items-center gap-4">
            <span className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]">
              Quantidade
            </span>
            <div className="flex items-center border border-[var(--color-border-strong)] bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuir quantidade"
                className="flex h-11 w-11 items-center justify-center text-neutral-700 transition-colors hover:bg-[var(--color-surface)]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center font-mono text-xs font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
                disabled={!activeSizeObj || quantity >= maxStock}
                aria-label="Aumentar quantidade"
                className="flex h-11 w-11 items-center justify-center text-neutral-700 transition-colors hover:bg-[var(--color-surface)] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="primary"
              size="lg"
              loading={submitting === "buy"}
              disabled={product.totalStock <= 0 || !selectedSize}
              onClick={() => handleAdd(true)}
              className="w-full"
            >
              {product.totalStock <= 0 ? "Esgotado" : "Comprar Agora"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              loading={submitting === "cart"}
              disabled={product.totalStock <= 0 || !selectedSize}
              onClick={() => handleAdd(false)}
              className="w-full"
            >
              Adicionar à Sacola
            </Button>
          </div>
        </div>

        {/* Shipping Calculator by CEP */}
        <div className="mt-8 border-t border-[var(--color-border)] pt-6">
          <label
            htmlFor="cep-calculator"
            className="block font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]"
          >
            Calcular Frete ou Retirada
          </label>
          <form onSubmit={handleCalculateShipping} className="mt-3 flex gap-2">
            <input
              id="cep-calculator"
              type="text"
              inputMode="numeric"
              value={cep}
              onChange={(e) => handleCepChange(e.target.value)}
              placeholder="00000-000"
              className="h-11 w-44 border border-[var(--color-border-strong)] px-3.5 font-mono text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
            />
            <button
              type="submit"
              className="h-11 border border-[var(--color-ink)] bg-[var(--color-ink)] px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-neutral-800"
            >
              Calcular
            </button>
          </form>

          {cepError ? <p className="mt-2 text-xs text-[var(--color-danger)]">{cepError}</p> : null}

          {shippingCalculated ? (
            <div className="mt-3 space-y-2 border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-xs">
              <div className="flex items-center justify-between text-[var(--color-ink)]">
                <span>Envio Standard (3 a 6 dias úteis)</span>
                <span className="font-mono font-semibold">
                  {standardCost === 0 ? "Grátis" : formatBRL(standardCost)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[var(--color-ink)]">
                <span>Envio Expresso (1 a 2 dias úteis)</span>
                <span className="font-mono font-semibold">{formatBRL(expressCost)}</span>
              </div>
              <div className="flex items-center justify-between text-[var(--color-ink)]">
                <span>Retirada na Loja ({settings.pickupAddress})</span>
                <span className="font-mono font-semibold text-[var(--color-accent)]">Grátis</span>
              </div>
              {displayPrice < settings.freeShippingThreshold ? (
                <p className="border-t border-[var(--color-border)] pt-2 text-[11px] text-[var(--color-ink-secondary)]">
                  Frete Standard grátis em pedidos acima de{" "}
                  {formatBRL(settings.freeShippingThreshold)}.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Accordions */}
        <div className="mt-8 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          <div>
            <button
              type="button"
              onClick={() => setOpenAccordion((prev) => (prev === "specs" ? null : "specs"))}
              aria-expanded={openAccordion === "specs"}
              className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]"
            >
              <span>Composição, Modelagem &amp; Cuidados</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  openAccordion === "specs" ? "rotate-180" : ""
                }`}
              />
            </button>
            {openAccordion === "specs" ? (
              <div className="space-y-1.5 pb-4 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                {product.fabricInfo ? <p>• {product.fabricInfo}</p> : null}
                {product.fitInfo ? <p>• {product.fitInfo}</p> : null}
                <p>
                  • Lavar à mão ou em ciclo delicado com água fria; não usar alvejante e secar à
                  sombra.
                </p>
              </div>
            ) : null}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setOpenAccordion((prev) => (prev === "exchange" ? null : "exchange"))}
              aria-expanded={openAccordion === "exchange"}
              className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)]"
            >
              <span>Política de Troca, Entrega &amp; Garantia</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  openAccordion === "exchange" ? "rotate-180" : ""
                }`}
              />
            </button>
            {openAccordion === "exchange" ? (
              <div className="space-y-2.5 pb-4 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                <p className="flex items-start gap-2">
                  <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-ink)]" />
                  <span>
                    Despacho em até 24h úteis após confirmação ou retirada na loja em{" "}
                    {settings.pickupAddress}.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-ink)]" />
                  <span>
                    Primeira troca gratuita em até 7 dias corridos após o recebimento (peça sem uso
                    e com etiqueta).
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-ink)]" />
                  <span>
                    Peça original {settings.storeName} com inspeção individual de costura e
                    gramatura.
                  </span>
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Fixed Sticky Mobile Purchase Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-sm font-bold text-[var(--color-ink)]">
              {formatBRL(displayPrice)}
            </p>
            <p className="truncate font-mono text-[10px] uppercase tracking-wider text-[var(--color-ink-secondary)]">
              {selectedColor} • {selectedSize ? `Tam ${selectedSize}` : "Selecione o tamanho"}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            loading={submitting === "buy"}
            disabled={product.totalStock <= 0 || !selectedSize}
            onClick={() => handleAdd(true)}
            className="h-12 shrink-0 px-7"
          >
            {product.totalStock <= 0 ? "Esgotado" : "Comprar"}
          </Button>
        </div>
      </div>

      {/* Size Guide Modal */}
      <Modal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title={`Guia de Medidas — ${settings.storeName}`}
      >
        <p className="mb-4 text-xs text-[var(--color-ink-secondary)]">
          Medidas aproximadas da peça esticada (em centímetros). Modelagem Oversized possui caimento
          amplo nos ombros e tórax.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-300 bg-[var(--color-surface)] text-[11px] uppercase tracking-wider text-[var(--color-ink)]">
                <th className="p-3">Tamanho</th>
                <th className="p-3">Largura (Tórax)</th>
                <th className="p-3">Comprimento</th>
                <th className="p-3">Manga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              <tr>
                <td className="p-3 font-semibold">P</td>
                <td className="p-3">56 cm</td>
                <td className="p-3">72 cm</td>
                <td className="p-3">22 cm</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">M</td>
                <td className="p-3">59 cm</td>
                <td className="p-3">75 cm</td>
                <td className="p-3">23 cm</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">G</td>
                <td className="p-3">62 cm</td>
                <td className="p-3">78 cm</td>
                <td className="p-3">24 cm</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">GG</td>
                <td className="p-3">65 cm</td>
                <td className="p-3">81 cm</td>
                <td className="p-3">25 cm</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>
    </>
  );
}
