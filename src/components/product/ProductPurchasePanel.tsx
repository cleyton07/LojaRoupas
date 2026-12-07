"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, Ruler, ShieldCheck, Truck, Zap, Share2 } from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatBRL } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { SizeSelector } from "@/components/product/SizeSelector";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface ProductPurchasePanelProps {
  product: ProductDTO;
}

export function ProductPurchasePanel({ product }: ProductPurchasePanelProps) {
  const router = useRouter();
  const { addToCart, notify } = useStore();

  const firstAvailable = product.sizes.find((s) => s.stock > 0)?.size ?? null;
  const [selectedSize, setSelectedSize] = useState<string | null>(firstAvailable);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState<"cart" | "buy" | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [cep, setCep] = useState("");
  const [shippingCalculated, setShippingCalculated] = useState(false);

  const activeSizeObj = product.sizes.find((s) => s.size === selectedSize);
  const maxStock = activeSizeObj?.stock ?? 0;

  const hasPromo = product.promoPrice !== null && product.promoPrice < product.price;
  const displayPrice = hasPromo ? product.promoPrice! : product.price;
  const pixPrice = displayPrice * 0.95;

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
    const ok = await addToCart(product.id, selectedSize, quantity, !goToCheckout);
    setSubmitting(null);
    if (ok && goToCheckout) {
      router.push("/checkout");
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Confira ${product.name} na SEV7N`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      notify("Link copiado para a área de transferência!", "success");
    }
  };

  const handleCalculateShipping = (e: React.FormEvent) => {
    e.preventDefault();
    if (cep.length >= 8) {
      setShippingCalculated(true);
    }
  };

  return (
    <div className="flex flex-col">
      {/* Top Meta Info */}
      <div className="border-b border-neutral-200 pb-6">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-neutral-500">
            {product.category.name} {product.dropTag ? `// ${product.dropTag}` : ""}
          </span>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-neutral-400">SKU: {product.sku}</span>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Compartilhar"
              className="text-neutral-400 hover:text-neutral-900 transition-colors p-1"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <h1 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.06em] text-neutral-950 sm:text-3xl">
          {product.name}
        </h1>

        {/* Pricing & PIX Callout */}
        <div className="mt-4 flex flex-col gap-1">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-2xl font-bold text-neutral-950 sm:text-3xl">
              {formatBRL(displayPrice)}
            </span>
            {hasPromo ? (
              <span className="text-sm text-neutral-400 line-through">
                {formatBRL(product.price)}
              </span>
            ) : null}
          </div>
          
          <div className="mt-2 flex flex-col gap-1 rounded bg-neutral-50 border border-neutral-200/80 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <Zap className="h-3.5 w-3.5 fill-emerald-800 text-emerald-800" />
              <span>{formatBRL(pixPrice)} no PIX (5% de desconto)</span>
            </div>
            <p className="text-[11px] text-neutral-500">
              ou em até 6x de <strong className="text-neutral-800">{formatBRL(displayPrice / 6)}</strong> sem juros
            </p>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="mt-6 text-sm leading-relaxed text-neutral-600">{product.description}</p>

      {/* Size Selector */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-neutral-950">
            Tamanho {selectedSize ? `— ${selectedSize}` : ""}
          </span>
          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-600 underline underline-offset-4 hover:text-neutral-950"
          >
            <Ruler className="h-3.5 w-3.5" />
            Guia de medidas
          </button>
        </div>

        <SizeSelector
          sizes={product.sizes}
          selectedSize={selectedSize}
          onSelect={handleSizeSelect}
        />

        <div className="mt-3 flex items-center gap-2 text-xs">
          {product.totalStock <= 0 ? (
            <span className="font-medium text-red-600">Produto temporariamente esgotado</span>
          ) : activeSizeObj ? (
            <span className="inline-flex items-center gap-1.5 text-neutral-600">
              <Check className="h-3.5 w-3.5 text-emerald-700" />
              {maxStock <= 4
                ? `Apenas ${maxStock} unidades disponíveis no tamanho ${activeSizeObj.size}!`
                : `Disponível em estoque para envio imediato`}
            </span>
          ) : null}
        </div>
      </div>

      {/* Quantity + Actions */}
      <div className="mt-7 space-y-3">
        <div className="flex items-center gap-4">
          <span className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-neutral-800">
            Quantidade
          </span>
          <div className="flex items-center border border-neutral-300 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Diminuir quantidade"
              className="flex h-10 w-10 items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center font-mono text-xs font-semibold">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
              disabled={!activeSizeObj || quantity >= maxStock}
              aria-label="Aumentar quantidade"
              className="flex h-10 w-10 items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors"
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
            className="w-full text-xs font-semibold uppercase tracking-[0.18em]"
          >
            COMPRAR AGORA
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            loading={submitting === "cart"}
            disabled={product.totalStock <= 0 || !selectedSize}
            onClick={() => handleAdd(false)}
            className="w-full text-xs font-semibold uppercase tracking-[0.18em]"
          >
            ADICIONAR À SACOLA
          </Button>
        </div>
      </div>

      {/* Calculate Shipping Simulation */}
      <div className="mt-8 border-t border-neutral-200 pt-6">
        <span className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-neutral-950">
          Calcular Frete e Prazo
        </span>
        <form onSubmit={handleCalculateShipping} className="mt-3 flex gap-2">
          <input
            type="text"
            value={cep}
            onChange={(e) => setCep(e.target.value.replace(/\D/g, "").slice(0, 8))}
            placeholder="00000-000"
            className="h-10 w-40 border border-neutral-300 px-3 font-mono text-xs focus:border-neutral-950 focus:outline-none"
          />
          <button
            type="submit"
            className="border border-neutral-950 bg-neutral-950 px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-neutral-800 transition-colors"
          >
            Calcular
          </button>
        </form>

        {shippingCalculated && (
          <div className="mt-3 space-y-2 text-xs border border-neutral-200 bg-neutral-50 p-3">
            <div className="flex justify-between items-center text-neutral-800">
              <span>Standard (3 a 6 dias úteis)</span>
              <span className="font-mono font-semibold">
                {displayPrice >= 499 ? "Grátis" : "R$ 18,90"}
              </span>
            </div>
            <div className="flex justify-between items-center text-neutral-800">
              <span>Expresso (1 a 2 dias úteis)</span>
              <span className="font-mono font-semibold">R$ 29,90</span>
            </div>
          </div>
        )}
      </div>

      {/* Specs & Shipping Info */}
      <div className="mt-8 divide-y divide-neutral-200 border-t border-neutral-200">
        {product.fabricInfo || product.fitInfo ? (
          <div className="py-4 text-xs text-neutral-600">
            <p className="font-semibold uppercase tracking-[0.16em] text-neutral-950">
              Composição & Modelagem
            </p>
            {product.fabricInfo ? <p className="mt-2">{product.fabricInfo}</p> : null}
            {product.fitInfo ? <p className="mt-1">{product.fitInfo}</p> : null}
          </div>
        ) : null}

        <div className="flex items-start gap-3 py-4 text-xs text-neutral-600">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-900" />
          <div>
            <p className="font-semibold uppercase tracking-[0.14em] text-neutral-950">
              Envio Nacional & Troca Fácil
            </p>
            <p className="mt-1">
              Despacho em até 24h úteis após confirmação. Frete grátis Standard em pedidos acima de
              R$ 499. Primeira troca gratuita em até 7 dias.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 py-4 text-xs text-neutral-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-900" />
          <div>
            <p className="font-semibold uppercase tracking-[0.14em] text-neutral-950">
              Autenticidade SEV7N
            </p>
            <p className="mt-1">
              Peça original produzida em edição controlada com controle de qualidade individual.
            </p>
          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      <Modal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title="Guia de Medidas — SEV7N"
      >
        <p className="mb-4 text-xs text-neutral-600">
          Medidas aproximadas da peça esticada (em centímetros). Modelagem Oversized possui caimento
          amplo nos ombros e tórax.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-300 bg-neutral-50 text-[11px] uppercase tracking-wider text-neutral-900">
                <th className="p-3">Tamanho</th>
                <th className="p-3">Largura (Tórax)</th>
                <th className="p-3">Comprimento</th>
                <th className="p-3">Manga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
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
    </div>
  );
}
