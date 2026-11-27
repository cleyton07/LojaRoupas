"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, CreditCard, Lock, QrCode, FileText, Truck } from "lucide-react";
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

export default function CheckoutPage() {
  const { cart, cartLoading, user, refreshCart, notify } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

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
  const finalTotal = Math.max(0, Math.round((cart.total + shippingCost) * 100) / 100);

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
        notify("Pedido realizado com sucesso.", "success");
      }
    } catch {
      setError("Erro de conexão ao processar pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="border border-neutral-200 bg-white p-8 sm:p-12">
          <CheckCircle2 className="h-12 w-12 stroke-[1.5] text-emerald-700" />
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-neutral-500">
            PEDIDO REGISTRADO
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.1em] text-neutral-950 sm:text-3xl">
            #{confirmation.order.orderNumber}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            {confirmation.payment.instructions}
          </p>

          <div className="mt-8 space-y-2 border-y border-neutral-200 py-5 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Forma de pagamento</span>
              <span className="font-medium text-neutral-950">
                {PAYMENT_METHOD_LABELS[confirmation.order.paymentMethod]}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Referência</span>
              <span className="font-mono text-xs text-neutral-700">
                {confirmation.payment.externalId}
              </span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-neutral-950">
              <span>Total do pedido</span>
              <span>{formatBRL(confirmation.order.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={user ? "/minha-conta" : "/shop"}
              className="flex h-12 flex-1 items-center justify-center bg-neutral-950 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-neutral-800"
            >
              {user ? "Acompanhar Pedido" : "Voltar à Loja"}
            </Link>
            <Link
              href="/shop"
              className="flex h-12 flex-1 items-center justify-center border border-neutral-950 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-950 hover:bg-neutral-100"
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

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
            FINALIZAÇÃO SEGURA
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[0.12em] text-neutral-950">
            Checkout SEV7N
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <Lock className="h-3.5 w-3.5" />
          Ambiente preparado para integração Mercado Pago
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Form Sections */}
        <div className="space-y-10 lg:col-span-7">
          {/* Customer Details */}
          <section className="border border-neutral-200 p-6 sm:p-8">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
              1. Dados do Cliente
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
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
                  className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                  Telefone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="(11) 99999-9999"
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Address */}
          <section className="border border-neutral-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                2. Endereço de Entrega
              </h2>
              {savedAddresses.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="border border-neutral-300 px-3 py-1 text-[10px] font-medium uppercase tracking-wider hover:border-neutral-950"
                    >
                      Usar: {addr.label || addr.street}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-6">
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
                  onChange={(e) => setForm({ ...form, shippingState: e.target.value.toUpperCase() })}
                  className="h-11 w-full border border-neutral-300 px-3 text-center text-sm uppercase focus:border-neutral-950 focus:outline-none"
                />
              </div>
            </div>

            {user ? (
              <label className="mt-4 inline-flex items-center gap-2 text-xs text-neutral-600">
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

          {/* Delivery Method */}
          <section className="border border-neutral-200 p-6 sm:p-8">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
              3. Modalidade de Entrega
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  id: "STANDARD" as const,
                  title: "Envio Standard",
                  eta: "3 a 6 dias úteis",
                  cost: calculateShippingCost("STANDARD", cart.subtotal),
                },
                {
                  id: "EXPRESS" as const,
                  title: "Envio Expresso",
                  eta: "1 a 2 dias úteis",
                  cost: calculateShippingCost("EXPRESS", cart.subtotal),
                },
              ].map((opt) => {
                const selected = form.shippingMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm({ ...form, shippingMethod: opt.id })}
                    className={`flex items-start justify-between border p-4 text-left transition-colors ${
                      selected
                        ? "border-neutral-950 bg-neutral-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div>
                      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-950">
                        <Truck className="h-3.5 w-3.5" />
                        {opt.title}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">{opt.eta}</p>
                    </div>
                    <span className="text-xs font-semibold text-neutral-950">
                      {opt.cost === 0 ? "Grátis" : formatBRL(opt.cost)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Payment Method */}
          <section className="border border-neutral-200 p-6 sm:p-8">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
              4. Forma de Pagamento
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { id: "PIX" as const, label: "PIX", desc: "Aprovação imediata", Icon: QrCode },
                {
                  id: "CREDIT_CARD" as const,
                  label: "Cartão de Crédito",
                  desc: "Até 6x sem juros",
                  Icon: CreditCard,
                },
                {
                  id: "BOLETO" as const,
                  label: "Boleto Bancário",
                  desc: "Compensação 1–2 dias",
                  Icon: FileText,
                },
              ].map(({ id, label, desc, Icon }) => {
                const selected = form.paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: id })}
                    className={`border p-4 text-left transition-colors ${
                      selected
                        ? "border-neutral-950 bg-neutral-950 text-white"
                        : "border-neutral-200 bg-white text-neutral-900 hover:border-neutral-950"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wider">{label}</p>
                    <p
                      className={`mt-1 text-[11px] ${
                        selected ? "text-neutral-300" : "text-neutral-500"
                      }`}
                    >
                      {desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
              Resumo do Pedido
            </h2>

            <ul className="mt-6 divide-y divide-neutral-200">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3.5 first:pt-0">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-neutral-200">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized={item.image.startsWith("http")}
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-950">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Tam: {item.size} • Qtd: {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-neutral-950">
                    {formatBRL(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 space-y-2.5 border-t border-neutral-200 pt-5 text-sm">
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
              <div className="flex justify-between text-neutral-600">
                <span>Frete ({form.shippingMethod === "EXPRESS" ? "Expresso" : "Standard"})</span>
                <span>{shippingCost === 0 ? "Grátis" : formatBRL(shippingCost)}</span>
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
              className="mt-6 w-full"
            >
              Confirmar Pedido
            </Button>

            <p className="mt-3 text-center text-[11px] text-neutral-500">
              Ao confirmar, seu pedido é reservado no estoque e preparado para pagamento.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
