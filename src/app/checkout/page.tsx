"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  QrCode,
  Truck,
  ShieldCheck,
  RefreshCw,
  Star,
  Copy,
  Check,
  MessageCircle,
  Store,
  FileText,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBRL, formatWhatsAppUrl, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { calculateShippingCost, type ShippingMethodType } from "@/lib/shipping";
import { Button } from "@/components/ui/Button";
import type { PaymentMethod } from "@/types";

interface SavedAddress {
  id: string;
  label: string | null;
  recipientName: string;
  phone: string | null;
  zipCode: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  isDefault: boolean;
}

interface OrderConfirmation {
  order: {
    id: string;
    orderNumber: string;
    subtotal: number;
    discount: number;
    shippingCost: number;
    shippingMethod: string;
    total: number;
    paymentMethod: PaymentMethod;
    customerName: string;
    customerPhone: string | null;
    shippingStreet: string;
    shippingNumber: string;
    shippingComplement: string | null;
    shippingNeighborhood: string;
    shippingCity: string;
    shippingState: string;
    shippingZip: string;
    couponCode: string | null;
    notes: string | null;
    items: Array<{
      id: string;
      productName: string;
      size: string;
      color: string | null;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }>;
  };
  payment: {
    provider: string;
    externalId: string;
    instructions: string;
  };
  whatsappNumber: string;
  storeName: string;
  pickupAddress: string;
}

const TRUST_ITEMS = [
  { Icon: MessageCircle, text: "Atendimento direto no WhatsApp" },
  { Icon: ShieldCheck, text: "Pedido salvo com reserva de estoque" },
  { Icon: RefreshCw, text: "1ª troca grátis em 7 dias" },
  { Icon: Star, text: "Entrega rastreada ou retirada" },
];

function buildWhatsAppOrderMessage(conf: OrderConfirmation): string {
  const { order, storeName, pickupAddress } = conf;
  const isPickup = order.shippingMethod === "PICKUP";

  const lines: string[] = [
    `Olá *${storeName}*! Acabei de finalizar meu pedido *#${order.orderNumber}*:`,
    "",
    `*Cliente:* ${order.customerName}`,
    order.customerPhone ? `*WhatsApp:* ${order.customerPhone}` : "",
    "",
    "*Itens do Pedido:*",
    ...order.items.map(
      (item) =>
        `• ${item.quantity}x ${item.productName} | Tam: ${item.size} | Cor: ${item.color || "Padrão"} — ${formatBRL(item.totalPrice)}`
    ),
    "",
    isPickup
      ? `*Modalidade:* Retirada na Loja (${pickupAddress})`
      : `*Modalidade:* ${order.shippingMethod === "EXPRESS" ? "Envio Expresso" : "Envio Standard"}`,
    ...(!isPickup
      ? [
          `*Endereço:* ${order.shippingStreet}, ${order.shippingNumber}${order.shippingComplement ? ` (${order.shippingComplement})` : ""} — ${order.shippingNeighborhood}, ${order.shippingCity}/${order.shippingState} — CEP ${order.shippingZip}`,
        ]
      : []),
    "",
    `*Pagamento desejado:* ${PAYMENT_METHOD_LABELS[order.paymentMethod]}`,
    `*Subtotal:* ${formatBRL(order.subtotal)}`,
    order.discount > 0
      ? `*Desconto${order.couponCode ? ` (${order.couponCode})` : ""}:* -${formatBRL(order.discount)}`
      : "",
    `*Frete:* ${order.shippingCost === 0 ? "Grátis" : formatBRL(order.shippingCost)}`,
    `*Total:* *${formatBRL(order.total)}*`,
    order.notes ? `\n*Observações:* ${order.notes}` : "",
  ];

  return lines.filter(Boolean).join("\n");
}

export default function CheckoutPage() {
  const { cart, cartLoading, user, settings, refreshCart, notify } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    shippingZip: "",
    shippingStreet: "",
    shippingNumber: "",
    shippingComplement: "",
    shippingNeighborhood: "",
    shippingCity: "",
    shippingState: "",
    shippingMethod: "STANDARD" as ShippingMethodType,
    paymentMethod: "WHATSAPP" as PaymentMethod,
    notes: "",
    saveAddress: true,
  });

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      customerName: prev.customerName || user.name,
      customerEmail: prev.customerEmail || user.email,
      customerPhone: prev.customerPhone || user.phone || "",
    }));

    fetch("/api/addresses")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.addresses?.length) {
          setSavedAddresses(data.addresses);
          const def = data.addresses[0] as SavedAddress;
          setForm((prev) => ({
            ...prev,
            shippingZip: prev.shippingZip || def.zipCode,
            shippingStreet: prev.shippingStreet || def.street,
            shippingNumber: prev.shippingNumber || def.number,
            shippingComplement: prev.shippingComplement || def.complement || "",
            shippingNeighborhood: prev.shippingNeighborhood || def.neighborhood,
            shippingCity: prev.shippingCity || def.city,
            shippingState: prev.shippingState || def.state,
          }));
        }
      })
      .catch(() => {});
  }, [user]);

  const applySavedAddress = (addr: SavedAddress) => {
    setForm((prev) => ({
      ...prev,
      shippingZip: addr.zipCode,
      shippingStreet: addr.street,
      shippingNumber: addr.number,
      shippingComplement: addr.complement ?? "",
      shippingNeighborhood: addr.neighborhood,
      shippingCity: addr.city,
      shippingState: addr.state,
    }));
  };

  const isPickup = form.shippingMethod === "PICKUP";
  const shippingCost = calculateShippingCost(form.shippingMethod, cart.subtotal, settings);
  const finalTotal = Math.max(0, Math.round((cart.total + shippingCost) * 100) / 100);

  const step1Done = Boolean(
    form.customerName.trim().length >= 2 &&
      form.customerEmail.includes("@") &&
      form.customerPhone.trim().length >= 8
  );
  const step2Done =
    isPickup ||
    Boolean(
      form.shippingZip.replace(/\D/g, "").length >= 8 &&
        form.shippingStreet.trim() &&
        form.shippingNumber.trim() &&
        form.shippingNeighborhood.trim() &&
        form.shippingCity.trim() &&
        form.shippingState.trim().length === 2
    );

  const steps = [
    { num: 1, label: "Dados", done: step1Done, active: !step1Done },
    { num: 2, label: "Entrega / Retirada", done: step2Done, active: step1Done && !step2Done },
    { num: 3, label: "Enviar no WhatsApp", done: false, active: step1Done && step2Done },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível finalizar o pedido.");
        notify(data.error ?? "Erro no checkout.", "error");
        return;
      }

      setConfirmation(data);
      await refreshCart();
      notify("Pedido registrado! Abrindo WhatsApp...", "success");

      const message = buildWhatsAppOrderMessage(data);
      const waUrl = formatWhatsAppUrl(data.whatsappNumber || settings.whatsappNumber, message);
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch {
      setError("Erro de conexão ao processar pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const waMessage = buildWhatsAppOrderMessage(confirmation);
    const waUrl = formatWhatsAppUrl(
      confirmation.whatsappNumber || settings.whatsappNumber,
      waMessage
    );

    const handleCopySummary = () => {
      navigator.clipboard.writeText(waMessage);
      setCopiedSummary(true);
      notify("Resumo do pedido copiado.", "success");
      setTimeout(() => setCopiedSummary(false), 3000);
    };

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="animate-fade-up border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-subtle)] sm:p-10">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-accent-soft)]">
              <CheckCircle2 className="h-8 w-8 stroke-[1.5] text-[var(--color-accent)]" />
            </div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-accent)]">
              PEDIDO REGISTRADO
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.08em] text-[var(--color-ink)] sm:text-3xl">
              #{confirmation.order.orderNumber}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              {confirmation.payment.instructions}
            </p>
          </div>

          {/* Primary WhatsApp Action Box */}
          <div className="mt-8 border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] p-6 text-center">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
              PRÓXIMO PASSO — ATENDIMENTO WHATSAPP
            </p>
            <p className="mt-2 text-xs text-[var(--color-ink-secondary)]">
              Clique abaixo para enviar seu pedido com itens, tamanhos, cores e valores direto para
              o WhatsApp da <strong>{confirmation.storeName}</strong>.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="flex h-12 flex-1 items-center justify-center gap-2 bg-[var(--color-accent)] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[var(--color-accent-hover)]"
              >
                <MessageCircle className="h-4 w-4" />
                Abrir Pedido no WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopySummary}
                className="flex h-12 items-center justify-center gap-2 border border-[var(--color-ink)] bg-white px-5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink)] hover:bg-[var(--color-surface)]"
              >
                {copiedSummary ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedSummary ? "Copiado!" : "Copiar Resumo"}
              </button>
            </div>
          </div>

          {/* Order Items Breakdown */}
          <div className="mt-8 space-y-2.5 border-y border-[var(--color-border)] py-6 text-xs">
            {confirmation.order.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-2 text-[var(--color-ink)]">
                <span>
                  {item.quantity}× {item.productName} (Tam: {item.size} • Cor:{" "}
                  {item.color || "Padrão"})
                </span>
                <span className="font-mono font-semibold">{formatBRL(item.totalPrice)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-sm">
              <span className="text-[var(--color-ink-secondary)]">Modalidade</span>
              <span className="font-medium text-[var(--color-ink)]">
                {confirmation.order.shippingMethod === "PICKUP"
                  ? "Retirada na Loja"
                  : confirmation.order.shippingMethod === "EXPRESS"
                    ? "Envio Expresso"
                    : "Envio Standard"}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--color-ink-secondary)]">Pagamento combinado</span>
              <span className="font-medium text-[var(--color-ink)]">
                {PAYMENT_METHOD_LABELS[confirmation.order.paymentMethod]}
              </span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-[var(--color-ink)]">
              <span>Total do Pedido</span>
              <span className="font-mono">{formatBRL(confirmation.order.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={user ? "/minha-conta" : "/shop"}
              className="flex h-12 flex-1 items-center justify-center bg-[var(--color-ink)] text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
            >
              {user ? "Acompanhar em Minha Conta" : "Voltar à Loja"}
            </Link>
            <Link
              href="/shop"
              className="flex h-12 flex-1 items-center justify-center border border-[var(--color-ink)] text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface)]"
            >
              Continuar Comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!cartLoading && cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold uppercase tracking-[0.12em]">
          Seu carrinho está vazio
        </h1>
        <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
          Adicione peças ao carrinho antes de acessar o checkout.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex h-12 items-center bg-[var(--color-ink)] px-8 text-xs font-medium uppercase tracking-[0.18em] text-white"
        >
          Explorar Catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        {/* Header */}
        <div className="mb-8 border-b border-[var(--color-border)] pb-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
            FINALIZAÇÃO VIA WHATSAPP
          </p>
          <div className="mt-1.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h1 className="font-display text-2xl font-bold uppercase tracking-[0.1em] text-[var(--color-ink)] sm:text-3xl">
              Checkout {settings.storeName}
            </h1>
            <div className="flex items-center gap-2 text-xs text-[var(--color-ink-secondary)]">
              <Lock className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              Reserva imediata + envio direto no WhatsApp
            </div>
          </div>

          {/* Dynamic Step Indicator */}
          <div className="mt-6 flex items-center overflow-x-auto pb-1">
            {steps.map((step, idx) => (
              <React.Fragment key={step.num}>
                <div className="flex shrink-0 flex-col items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                      step.done
                        ? "bg-[var(--color-accent)] text-white"
                        : step.active
                          ? "bg-[var(--color-ink)] text-white"
                          : "border border-[var(--color-border-strong)] text-neutral-400"
                    }`}
                  >
                    {step.done ? <Check className="h-4 w-4" /> : step.num}
                  </div>
                  <span
                    className={`mt-1.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                      step.done || step.active ? "text-[var(--color-ink)]" : "text-neutral-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < steps.length - 1 ? (
                  <div
                    className={`mx-3 h-px w-10 shrink-0 sm:w-16 ${
                      step.done ? "bg-[var(--color-accent)]" : "bg-[var(--color-border)]"
                    }`}
                  />
                ) : null}
              </React.Fragment>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Form */}
          <div className="space-y-6 lg:col-span-7">
            {/* 1. Customer Details */}
            <section className="border border-[var(--color-border)] p-6 sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                    step1Done ? "bg-[var(--color-accent)]" : "bg-[var(--color-ink)]"
                  }`}
                >
                  {step1Done ? <Check className="h-3.5 w-3.5" /> : "1"}
                </span>
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                  Seus Dados
                </h2>
              </div>

              {!user ? (
                <div className="mb-5 border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-xs text-[var(--color-ink-secondary)]">
                  Já tem conta?{" "}
                  <Link
                    href="/login?redirect=/checkout"
                    className="font-semibold text-[var(--color-ink)] underline underline-offset-4"
                  >
                    Faça login
                  </Link>{" "}
                  para preencher seus dados e endereços automaticamente.
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                    E-mail *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                    WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="(11) 99999-9999"
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 2. Delivery OR Pickup */}
            <section className="border border-[var(--color-border)] p-6 sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                    step2Done ? "bg-[var(--color-accent)]" : "bg-[var(--color-ink)]"
                  }`}
                >
                  {step2Done ? <Check className="h-3.5 w-3.5" /> : "2"}
                </span>
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                  Entrega ou Retirada na Loja
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  {
                    id: "STANDARD" as const,
                    title: "Standard",
                    eta: "3–6 dias úteis",
                    cost: calculateShippingCost("STANDARD", cart.subtotal, settings),
                    Icon: Truck,
                  },
                  {
                    id: "EXPRESS" as const,
                    title: "Expresso",
                    eta: "1–2 dias úteis",
                    cost: calculateShippingCost("EXPRESS", cart.subtotal, settings),
                    Icon: Truck,
                  },
                  {
                    id: "PICKUP" as const,
                    title: "Retirar na Loja",
                    eta: "Sem custo de frete",
                    cost: 0,
                    Icon: Store,
                  },
                ].map((opt) => {
                  const selected = form.shippingMethod === opt.id;
                  const Icon = opt.Icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm({ ...form, shippingMethod: opt.id })}
                      className={`flex min-h-20 flex-col justify-between border p-4 text-left transition-colors ${
                        selected
                          ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                          : "border-[var(--color-border-strong)] hover:border-[var(--color-ink)]"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
                          <Icon className="h-3.5 w-3.5" />
                          {opt.title}
                        </span>
                        <span className="font-mono text-xs font-semibold">
                          {opt.cost === 0 ? "Grátis" : formatBRL(opt.cost)}
                        </span>
                      </div>
                      <p
                        className={`mt-2 text-[11px] ${
                          selected ? "text-neutral-300" : "text-[var(--color-ink-secondary)]"
                        }`}
                      >
                        {opt.eta}
                      </p>
                    </button>
                  );
                })}
              </div>

              {isPickup ? (
                <div className="mt-5 border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] p-4 text-xs text-[var(--color-ink)]">
                  <p className="font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    Endereço para Retirada
                  </p>
                  <p className="mt-1.5">{settings.pickupAddress}</p>
                  <p className="mt-1 text-[var(--color-ink-secondary)]">
                    Combinaremos o horário da retirada diretamente pelo WhatsApp.
                  </p>
                </div>
              ) : (
                <div className="mt-6 border-t border-[var(--color-border)] pt-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                      Endereço de Entrega
                    </p>
                    {savedAddresses.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {savedAddresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => applySavedAddress(addr)}
                            className="border border-[var(--color-border-strong)] px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
                          >
                            Usar: {addr.label || addr.street}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        CEP *
                      </label>
                      <input
                        type="text"
                        required={!isPickup}
                        placeholder="00000-000"
                        value={form.shippingZip}
                        onChange={(e) => setForm({ ...form, shippingZip: e.target.value })}
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        Rua / Avenida *
                      </label>
                      <input
                        type="text"
                        required={!isPickup}
                        value={form.shippingStreet}
                        onChange={(e) => setForm({ ...form, shippingStreet: e.target.value })}
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        Número *
                      </label>
                      <input
                        type="text"
                        required={!isPickup}
                        value={form.shippingNumber}
                        onChange={(e) => setForm({ ...form, shippingNumber: e.target.value })}
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        Complemento
                      </label>
                      <input
                        type="text"
                        value={form.shippingComplement}
                        onChange={(e) => setForm({ ...form, shippingComplement: e.target.value })}
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        Bairro *
                      </label>
                      <input
                        type="text"
                        required={!isPickup}
                        value={form.shippingNeighborhood}
                        onChange={(e) =>
                          setForm({ ...form, shippingNeighborhood: e.target.value })
                        }
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        Cidade *
                      </label>
                      <input
                        type="text"
                        required={!isPickup}
                        value={form.shippingCity}
                        onChange={(e) => setForm({ ...form, shippingCity: e.target.value })}
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        UF *
                      </label>
                      <input
                        type="text"
                        required={!isPickup}
                        maxLength={2}
                        placeholder="SP"
                        value={form.shippingState}
                        onChange={(e) =>
                          setForm({ ...form, shippingState: e.target.value.toUpperCase() })
                        }
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-center text-sm uppercase focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                  </div>

                  {user ? (
                    <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--color-ink-secondary)]">
                      <input
                        type="checkbox"
                        checked={form.saveAddress}
                        onChange={(e) => setForm({ ...form, saveAddress: e.target.checked })}
                        className="accent-[var(--color-ink)]"
                      />
                      Salvar este endereço em Minha Conta
                    </label>
                  ) : null}
                </div>
              )}
            </section>

            {/* 3. Payment Preference (WhatsApp Direct - No Fake Cards) */}
            <section className="border border-[var(--color-border)] p-6 sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-ink)] text-[11px] font-bold text-white">
                  3
                </span>
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                  Pagamento Combinado no WhatsApp
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    id: "WHATSAPP" as const,
                    label: "Combinar",
                    desc: "Definir no chat",
                    Icon: MessageCircle,
                  },
                  {
                    id: "PIX" as const,
                    label: "PIX",
                    desc: "Chave no WhatsApp",
                    Icon: QrCode,
                  },
                  {
                    id: "CREDIT_CARD" as const,
                    label: "Cartão",
                    desc: "Link ou maquininha",
                    Icon: CreditCard,
                  },
                  {
                    id: "BOLETO" as const,
                    label: "Boleto",
                    desc: "Solicitar no chat",
                    Icon: FileText,
                  },
                ].map(({ id, label, desc, Icon }) => {
                  const selected = form.paymentMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: id })}
                      className={`border p-3.5 text-left transition-colors ${
                        selected
                          ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                          : "border-[var(--color-border-strong)] bg-white text-[var(--color-ink)] hover:border-[var(--color-ink)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <p className="mt-2.5 text-xs font-semibold uppercase tracking-wider">
                        {label}
                      </p>
                      <p
                        className={`mt-0.5 text-[10px] ${
                          selected ? "text-neutral-300" : "text-[var(--color-ink-secondary)]"
                        }`}
                      >
                        {desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="order-notes"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]"
                >
                  Observações do Pedido (Opcional)
                </label>
                <textarea
                  id="order-notes"
                  rows={2}
                  maxLength={400}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Ex: horário preferido para entrega/retirada, referência..."
                  className="w-full border border-[var(--color-border-strong)] p-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                />
              </div>
            </section>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-4">
              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-7">
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                  Resumo do Pedido
                </h2>

                <ul className="mt-5 divide-y divide-[var(--color-border)]">
                  {cart.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3.5 py-3.5 first:pt-0">
                      <div className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden bg-neutral-200">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            unoptimized={item.image.startsWith("http")}
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : null}
                        <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center bg-[var(--color-ink)] text-[9px] font-bold text-white">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                          {item.name}
                        </p>
                        <p className="font-mono text-[10px] text-[var(--color-ink-muted)]">
                          Tam: {item.size}
                          {item.color ? ` • Cor: ${item.color}` : ""}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                        {formatBRL(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-2.5 border-t border-[var(--color-border)] pt-5 text-sm">
                  <div className="flex justify-between text-[var(--color-ink-secondary)]">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatBRL(cart.subtotal)}</span>
                  </div>
                  {cart.discount > 0 ? (
                    <div className="flex justify-between font-medium text-[var(--color-accent)]">
                      <span>Cupom ({cart.coupon?.code})</span>
                      <span className="font-mono">-{formatBRL(cart.discount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-[var(--color-ink-secondary)]">
                    <span>
                      {isPickup
                        ? "Retirada na Loja"
                        : `Frete (${form.shippingMethod === "EXPRESS" ? "Expresso" : "Standard"})`}
                    </span>
                    <span className="font-mono">
                      {shippingCost === 0 ? (
                        <span className="font-medium text-[var(--color-accent)]">Grátis</span>
                      ) : (
                        formatBRL(shippingCost)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[var(--color-border-strong)] pt-4 text-base font-bold text-[var(--color-ink)]">
                    <span>Total</span>
                    <span className="font-mono">{formatBRL(finalTotal)}</span>
                  </div>
                </div>

                {error ? (
                  <div className="mt-4 border border-red-200 bg-red-50 p-3 text-xs text-[var(--color-danger)]">
                    {error}
                  </div>
                ) : null}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  className="mt-6 h-12 w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Finalizar pelo WhatsApp
                </Button>

                <p className="mt-3 text-center text-[11px] text-[var(--color-ink-muted)]">
                  Seu pedido será salvo no sistema e aberto no WhatsApp com todos os detalhes.
                </p>
              </div>

              <div className="border border-[var(--color-border)] bg-white p-5">
                <div className="grid grid-cols-2 gap-4">
                  {TRUST_ITEMS.map(({ Icon, text }) => (
                    <div
                      key={text}
                      className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--color-ink-secondary)]"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
                      {text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
