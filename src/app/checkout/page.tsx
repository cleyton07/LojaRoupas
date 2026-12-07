"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  QrCode,
  FileText,
  Truck,
  ShieldCheck,
  RefreshCw,
  Star,
  Copy,
  Check,
  Zap,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBRL, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { calculateShippingCost } from "@/lib/shipping";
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
    total: number;
    paymentMethod: PaymentMethod;
    paymentProvider: string | null;
    paymentExternalId: string | null;
  };
  payment: {
    provider: string;
    externalId: string;
    instructions: string;
  };
}

const STEPS = [
  { num: 1, label: "Dados" },
  { num: 2, label: "Endereço" },
  { num: 3, label: "Entrega" },
  { num: 4, label: "Pagamento" },
];

const TRUST_ITEMS = [
  { Icon: Lock, text: "Pagamento seguro SSL 256-bit" },
  { Icon: ShieldCheck, text: "Privacidade e dados protegidos" },
  { Icon: RefreshCw, text: "Primeira troca grátis em 7 dias" },
  { Icon: Star, text: "Garantia de originalidade SEV7N" },
];

export default function CheckoutPage() {
  const { cart, cartLoading, user, refreshCart, notify } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);

  // Credit Card fields (visual simulation)
  const [cardData, setCardData] = useState({
    number: "",
    holderName: "",
    expiry: "",
    cvv: "",
    installments: "1",
  });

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
    shippingMethod: "STANDARD" as "STANDARD" | "EXPRESS",
    paymentMethod: "PIX" as PaymentMethod,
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

  const shippingCost = calculateShippingCost(form.shippingMethod, cart.subtotal);
  const baseTotal = Math.max(0, Math.round((cart.total + shippingCost) * 100) / 100);
  const pixDiscount = form.paymentMethod === "PIX" ? Math.round(baseTotal * 0.05 * 100) / 100 : 0;
  const finalTotal = Math.max(0, Math.round((baseTotal - pixDiscount) * 100) / 100);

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
      } else {
        setConfirmation(data);
        await refreshCart();
        notify("Pedido realizado com sucesso!", "success");
      }
    } catch {
      setError("Erro de conexão ao processar pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  const fakePixCode = confirmation
    ? `00020126580014br.gov.bcb.pix0136sev7n-${confirmation.order.orderNumber}-store520400005303986540${confirmation.order.total.toFixed(2)}5802BR5915SEV7N STREETWEAR6009SAO PAULO62070503***6304`
    : "";

  const handleCopyPix = () => {
    navigator.clipboard.writeText(fakePixCode);
    setCopiedPix(true);
    notify("Código Pix Copia e Cola copiado!", "success");
    setTimeout(() => setCopiedPix(false), 3000);
  };

  /* ── Order Confirmed View ──────────────────────────── */
  if (confirmation) {
    const isPix = confirmation.order.paymentMethod === "PIX";
    const isCard = confirmation.order.paymentMethod === "CREDIT_CARD";
    const isBoleto = confirmation.order.paymentMethod === "BOLETO";

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="animate-fade-up border border-neutral-200 bg-white p-6 sm:p-10 shadow-sm">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 className="h-8 w-8 stroke-[1.5] text-emerald-600" />
            </div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-600">
              PEDIDO REGISTRADO
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.08em] text-neutral-950 sm:text-3xl">
              #{confirmation.order.orderNumber}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-xs text-neutral-500">
              Enviamos a confirmação detalhada para o e-mail cadastrado.
            </p>
          </div>

          {/* Realistic PIX Payment Box */}
          {isPix && (
            <div className="mt-8 border border-neutral-200 bg-neutral-50 p-6 text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-900">
                <Zap className="h-3 w-3 fill-emerald-800" />
                Pagamento via PIX • Desconto de 5% Aplicado
              </div>

              <p className="mt-4 text-xs text-neutral-600">
                Abra o app do seu banco, escolha <strong>Pagar via Pix</strong> e escaneie o QR Code abaixo:
              </p>

              {/* Visual Realistic QR Code */}
              <div className="my-5 flex flex-col items-center justify-center">
                <div className="border-4 border-white bg-white p-3 shadow-md rounded">
                  {/* High quality dynamic QR svg simulation */}
                  <div className="h-44 w-44 bg-neutral-950 p-2 flex flex-wrap gap-1 items-center justify-center rounded">
                    <div className="grid grid-cols-6 gap-1 w-full h-full p-1 bg-white">
                      <div className="col-span-2 row-span-2 border-4 border-black p-1"><div className="w-full h-full bg-black"></div></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                      <div className="col-span-2 row-span-2 border-4 border-black p-1"><div className="w-full h-full bg-black"></div></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                      <div className="col-span-2 row-span-2 border-4 border-black p-1"><div className="w-full h-full bg-black"></div></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                      <div className="bg-black"></div>
                    </div>
                  </div>
                </div>
                <span className="mt-2 font-mono text-[10px] text-neutral-500">
                  Válido por 30 minutos
                </span>
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                  Ou use o código Pix Copia e Cola:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={fakePixCode}
                    className="h-10 flex-1 truncate border border-neutral-300 bg-white px-3 font-mono text-xs text-neutral-600"
                  />
                  <button
                    type="button"
                    onClick={handleCopyPix}
                    className="inline-flex items-center gap-1.5 border border-neutral-950 bg-neutral-950 px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-neutral-800 transition-colors"
                  >
                    {copiedPix ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedPix ? "Copiado!" : "Copiar"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Credit card confirmation details */}
          {isCard && (
            <div className="mt-8 border border-neutral-200 bg-neutral-50 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-900">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="mt-3 font-display text-sm font-semibold uppercase tracking-wider text-neutral-950">
                Pagamento com Cartão de Crédito
              </h3>
              <p className="mt-1 text-xs text-neutral-600">
                Aprovado e processado com segurança em 6x sem juros.
              </p>
            </div>
          )}

          {/* Boleto details */}
          {isBoleto && (
            <div className="mt-8 border border-neutral-200 bg-neutral-50 p-6 text-center">
              <FileText className="mx-auto h-10 w-10 text-neutral-700" />
              <h3 className="mt-3 font-display text-sm font-semibold uppercase tracking-wider text-neutral-950">
                Boleto Bancário Gerado
              </h3>
              <p className="mt-1 text-xs text-neutral-600">
                Linha digitável: <span className="font-mono text-neutral-900 font-bold">23793.38128 60074.820017 99000.063304 1 928300000{Math.round(confirmation.order.total)}</span>
              </p>
              <button
                type="button"
                onClick={() => notify("Linha digitável do boleto copiada!", "success")}
                className="mt-3 inline-flex items-center gap-1.5 border border-neutral-950 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-neutral-950 hover:bg-neutral-100"
              >
                <Copy className="h-3.5 w-3.5" /> Copiar Código de Barras
              </button>
            </div>
          )}

          {/* Order Details List */}
          <div className="mt-8 space-y-2.5 border-y border-neutral-200 py-6 text-sm text-left">
            <div className="flex justify-between">
              <span className="text-neutral-500">Forma de Pagamento</span>
              <span className="font-medium text-neutral-950">
                {PAYMENT_METHOD_LABELS[confirmation.order.paymentMethod]}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">ID da Transação</span>
              <span className="font-mono text-xs text-neutral-700">
                {confirmation.payment.externalId}
              </span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-neutral-950">
              <span>Valor Total</span>
              <span>{formatBRL(confirmation.order.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={user ? "/minha-conta" : "/shop"}
              className="flex h-12 flex-1 items-center justify-center bg-neutral-950 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-neutral-800 transition-colors"
            >
              {user ? "Acompanhar em Minha Conta" : "Voltar à Loja"}
            </Link>
            <Link
              href="/shop"
              className="flex h-12 flex-1 items-center justify-center border border-neutral-950 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-950 hover:bg-neutral-100 transition-colors"
            >
              Continuar Comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ── Empty cart ────────────────────────────────────── */
  if (!cartLoading && cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold uppercase tracking-[0.12em]">
          Seu carrinho está vazio
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Adicione peças ao carrinho antes de acessar o checkout.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex h-11 items-center bg-neutral-950 px-8 text-xs font-medium uppercase tracking-[0.18em] text-white"
        >
          Explorar Catálogo
        </Link>
      </div>
    );
  }

  /* ── Checkout Form ─────────────────────────────────── */
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        {/* Header */}
        <div className="mb-8 border-b border-neutral-200 pb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
            FINALIZAÇÃO SEGURA
          </p>
          <div className="mt-1.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h1 className="font-display text-2xl font-bold uppercase tracking-[0.1em] text-neutral-950 sm:text-3xl">
              Checkout SEV7N
            </h1>
            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <Lock className="h-3.5 w-3.5" />
              Ambiente Seguro com Criptografia SSL
            </div>
          </div>

          {/* Step Indicator */}
          <div className="mt-6 flex items-center gap-0 overflow-x-auto">
            {STEPS.map((step, idx) => (
              <React.Fragment key={step.num}>
                <div className="flex shrink-0 flex-col items-center">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                      idx === 0
                        ? "bg-neutral-950 text-white"
                        : "border border-neutral-300 text-neutral-400"
                    }`}
                  >
                    {step.num}
                  </div>
                  <span
                    className={`mt-1.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                      idx === 0 ? "text-neutral-950" : "text-neutral-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className="mx-3 h-px w-10 shrink-0 bg-neutral-200 sm:w-14" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* ── Left Form ─────────────────────────────────── */}
          <div className="space-y-6 lg:col-span-7">
            {/* 1. Customer Details */}
            <section className="border border-neutral-200 p-6 sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-[11px] font-bold text-white">
                  1
                </span>
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                  Dados do Cliente
                </h2>
              </div>

              {!user && (
                <div className="mb-5 flex items-center justify-between border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs">
                  <span className="text-neutral-600">
                    Já tem conta?{" "}
                    <Link href="/login?redirect=/checkout" className="font-semibold text-neutral-950 underline">
                      Faça login
                    </Link>{" "}
                    para agilizar o checkout.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    E-mail *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    WhatsApp / Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="(11) 99999-9999"
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 2. Address */}
            <section className="border border-neutral-200 p-6 sm:p-8">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-[11px] font-bold text-white">
                    2
                  </span>
                  <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                    Endereço de Entrega
                  </h2>
                </div>
                {savedAddresses.length > 0 ? (
                  <div className="ml-auto flex flex-wrap gap-2">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="border border-neutral-200 px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-neutral-700 transition-colors hover:border-neutral-950 hover:text-neutral-950"
                      >
                        {addr.label || addr.street.substring(0, 15)}...
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    CEP *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="00000-000"
                    value={form.shippingZip}
                    onChange={(e) => setForm({ ...form, shippingZip: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    Rua / Avenida *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.shippingStreet}
                    onChange={(e) => setForm({ ...form, shippingStreet: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    Número *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.shippingNumber}
                    onChange={(e) => setForm({ ...form, shippingNumber: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    Complemento
                  </label>
                  <input
                    type="text"
                    value={form.shippingComplement}
                    onChange={(e) => setForm({ ...form, shippingComplement: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    Bairro *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.shippingNeighborhood}
                    onChange={(e) => setForm({ ...form, shippingNeighborhood: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.shippingCity}
                    onChange={(e) => setForm({ ...form, shippingCity: e.target.value })}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    UF *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    placeholder="SP"
                    value={form.shippingState}
                    onChange={(e) =>
                      setForm({ ...form, shippingState: e.target.value.toUpperCase() })
                    }
                    className="h-11 w-full border border-neutral-300 px-3 text-center text-sm uppercase focus:border-neutral-950 focus:outline-none"
                  />
                </div>
              </div>

              {user ? (
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-600">
                  <input
                    type="checkbox"
                    checked={form.saveAddress}
                    onChange={(e) => setForm({ ...form, saveAddress: e.target.checked })}
                    className="accent-neutral-950"
                  />
                  Salvar este endereço em Minha Conta
                </label>
              ) : null}
            </section>

            {/* 3. Delivery Method */}
            <section className="border border-neutral-200 p-6 sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-[11px] font-bold text-white">
                  3
                </span>
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                  Modalidade de Entrega
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    id: "STANDARD" as const,
                    title: "Standard",
                    eta: "3–6 dias úteis",
                    cost: calculateShippingCost("STANDARD", cart.subtotal),
                  },
                  {
                    id: "EXPRESS" as const,
                    title: "Expresso",
                    eta: "1–2 dias úteis",
                    cost: calculateShippingCost("EXPRESS", cart.subtotal),
                  },
                ].map((opt) => {
                  const selected = form.shippingMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm({ ...form, shippingMethod: opt.id })}
                      className={`flex items-start justify-between border p-4 text-left transition-all ${
                        selected
                          ? "border-neutral-950 bg-neutral-950 text-white"
                          : "border-neutral-200 hover:border-neutral-500"
                      }`}
                    >
                      <div>
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                          <Truck className="h-3.5 w-3.5" />
                          {opt.title}
                        </p>
                        <p
                          className={`mt-1 text-xs ${selected ? "text-neutral-300" : "text-neutral-500"}`}
                        >
                          {opt.eta}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold">
                        {opt.cost === 0 ? "Grátis" : formatBRL(opt.cost)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Payment Method with Real Visual Interactive Fields */}
            <section className="border border-neutral-200 p-6 sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-[11px] font-bold text-white">
                  4
                </span>
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                  Forma de Pagamento
                </h2>
              </div>
              
              {/* Payment Tabs */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  {
                    id: "PIX" as const,
                    label: "PIX",
                    desc: "Aprovação imediata",
                    sub: "5% OFF",
                    Icon: QrCode,
                  },
                  {
                    id: "CREDIT_CARD" as const,
                    label: "Cartão",
                    desc: "Até 6x sem juros",
                    sub: "Crédito",
                    Icon: CreditCard,
                  },
                  {
                    id: "BOLETO" as const,
                    label: "Boleto",
                    desc: "1–2 dias úteis",
                    sub: "Bancário",
                    Icon: FileText,
                  },
                ].map(({ id, label, desc, sub, Icon }) => {
                  const selected = form.paymentMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: id })}
                      className={`relative border p-4 text-left transition-all ${
                        selected
                          ? "border-neutral-950 bg-neutral-950 text-white"
                          : "border-neutral-200 bg-white text-neutral-900 hover:border-neutral-500"
                      }`}
                    >
                      {selected && (
                        <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-white" />
                      )}
                      <Icon className="h-5 w-5" />
                      <p className="mt-3 text-xs font-semibold uppercase tracking-wider">
                        {label}
                      </p>
                      <p className={`mt-0.5 text-[11px] ${selected ? "text-neutral-300" : "text-neutral-500"}`}>
                        {desc}
                      </p>
                      {id === "PIX" && (
                        <span
                          className={`mt-2 inline-block text-[10px] font-semibold uppercase tracking-wider ${
                            selected ? "text-emerald-300" : "text-emerald-700"
                          }`}
                        >
                          {sub}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Interactive Payment Details Box */}
              <div className="mt-6 border border-neutral-200 bg-neutral-50 p-5">
                {form.paymentMethod === "PIX" && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                      <Zap className="h-4 w-4 fill-emerald-800" />
                      Desconto de 5% aplicado no PIX!
                    </div>
                    <p className="text-xs text-neutral-600">
                      O QR Code para pagamento instantâneo e o código Pix Copia e Cola serão gerados na tela seguinte após clicar em <strong>Confirmar Pedido</strong>.
                    </p>
                  </div>
                )}

                {form.paymentMethod === "CREDIT_CARD" && (
                  <div className="space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-800">
                      Dados do Cartão de Crédito
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                          Número do Cartão
                        </label>
                        <input
                          type="text"
                          required={form.paymentMethod === "CREDIT_CARD"}
                          placeholder="0000 0000 0000 0000"
                          value={cardData.number}
                          onChange={(e) =>
                            setCardData({
                              ...cardData,
                              number: e.target.value
                                .replace(/\D/g, "")
                                .replace(/(\d{4})/g, "$1 ")
                                .trim()
                                .slice(0, 19),
                            })
                          }
                          className="h-10 w-full border border-neutral-300 bg-white px-3 font-mono text-xs focus:border-neutral-950 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                          Nome Impresso no Cartão
                        </label>
                        <input
                          type="text"
                          required={form.paymentMethod === "CREDIT_CARD"}
                          placeholder="NOME COMO NO CARTAO"
                          value={cardData.holderName}
                          onChange={(e) =>
                            setCardData({ ...cardData, holderName: e.target.value.toUpperCase() })
                          }
                          className="h-10 w-full border border-neutral-300 bg-white px-3 text-xs uppercase focus:border-neutral-950 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                          Validade (MM/AA)
                        </label>
                        <input
                          type="text"
                          required={form.paymentMethod === "CREDIT_CARD"}
                          placeholder="MM/AA"
                          value={cardData.expiry}
                          onChange={(e) =>
                            setCardData({
                              ...cardData,
                              expiry: e.target.value
                                .replace(/\D/g, "")
                                .replace(/(\d{2})(\d)/, "$1/$2")
                                .slice(0, 5),
                            })
                          }
                          className="h-10 w-full border border-neutral-300 bg-white px-3 font-mono text-xs focus:border-neutral-950 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                          CVV
                        </label>
                        <input
                          type="password"
                          required={form.paymentMethod === "CREDIT_CARD"}
                          placeholder="123"
                          maxLength={4}
                          value={cardData.cvv}
                          onChange={(e) =>
                            setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, "") })
                          }
                          className="h-10 w-full border border-neutral-300 bg-white px-3 font-mono text-xs focus:border-neutral-950 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                          Parcelamento
                        </label>
                        <select
                          value={cardData.installments}
                          onChange={(e) => setCardData({ ...cardData, installments: e.target.value })}
                          className="h-10 w-full border border-neutral-300 bg-white px-3 text-xs focus:border-neutral-950 focus:outline-none"
                        >
                          <option value="1">1x de {formatBRL(finalTotal)} à vista sem juros</option>
                          <option value="2">2x de {formatBRL(finalTotal / 2)} sem juros</option>
                          <option value="3">3x de {formatBRL(finalTotal / 3)} sem juros</option>
                          <option value="4">4x de {formatBRL(finalTotal / 4)} sem juros</option>
                          <option value="5">5x de {formatBRL(finalTotal / 5)} sem juros</option>
                          <option value="6">6x de {formatBRL(finalTotal / 6)} sem juros</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {form.paymentMethod === "BOLETO" && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-800">
                      Boleto Bancário
                    </p>
                    <p className="text-xs text-neutral-600">
                      O boleto será gerado com vencimento para 2 dias úteis. A compensação pode levar de 24 a 48 horas úteis após o pagamento.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* ── Right Summary ─────────────────────────────── */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-4">
              {/* Order Summary Box */}
              <div className="border border-neutral-200 bg-neutral-50 p-6 sm:p-7">
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                  Resumo do Pedido
                </h2>

                <ul className="mt-5 divide-y divide-neutral-200">
                  {cart.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3.5 py-3.5 first:pt-0">
                      <div className="relative h-14 w-12 shrink-0 overflow-hidden bg-neutral-200">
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
                        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-neutral-900 text-[9px] font-bold text-white">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-xs font-semibold uppercase tracking-wider text-neutral-950">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-neutral-500">Tam: {item.size}</p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-neutral-950">
                        {formatBRL(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-2.5 border-t border-neutral-200 pt-5 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span>{formatBRL(cart.subtotal)}</span>
                  </div>
                  {cart.discount > 0 ? (
                    <div className="flex justify-between text-emerald-700">
                      <span>Cupom ({cart.coupon?.code})</span>
                      <span>-{formatBRL(cart.discount)}</span>
                    </div>
                  ) : null}
                  {pixDiscount > 0 ? (
                    <div className="flex justify-between text-emerald-700">
                      <span>Desconto PIX (5%)</span>
                      <span>-{formatBRL(pixDiscount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-neutral-600">
                    <span>Frete ({form.shippingMethod === "EXPRESS" ? "Expresso" : "Standard"})</span>
                    <span>
                      {shippingCost === 0 ? (
                        <span className="text-emerald-700 font-medium">Grátis</span>
                      ) : (
                        formatBRL(shippingCost)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-neutral-300 pt-4 text-base font-bold text-neutral-950">
                    <span>Total</span>
                    <span>{formatBRL(finalTotal)}</span>
                  </div>
                </div>

                {error ? (
                  <div className="mt-4 border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {error}
                  </div>
                ) : null}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  className="mt-6 w-full font-semibold uppercase tracking-[0.18em]"
                >
                  {form.paymentMethod === "PIX" ? "GERAR PIX E FINALIZAR" : "CONFIRMAR PAGAMENTO"}
                </Button>

                <p className="mt-3 text-center text-[11px] text-neutral-500">
                  Ao confirmar, seu pedido é reservado no estoque e o pagamento é processado.
                </p>
              </div>

              {/* Trust Badges */}
              <div className="border border-neutral-200 bg-white p-5">
                <div className="grid grid-cols-2 gap-4">
                  {TRUST_ITEMS.map(({ Icon, text }) => (
                    <div key={text} className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-500">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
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
