"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
  ShieldCheck,
  ChevronRight,
  Clock,
  CheckCircle2,
  Truck,
  Circle,
  Heart,
  ArrowRight,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  formatBRL,
  formatDateBR,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import { Button } from "@/components/ui/Button";
import type { OrderStatus, PaymentMethod } from "@/types";

interface AccountOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  total: number;
  shippingCity: string;
  shippingState: string;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    quantity: number;
    totalPrice: number;
  }>;
}

interface AccountAddress {
  id: string;
  label: string | null;
  recipientName: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  isDefault: boolean;
}

const STATUS_ICONS: Record<OrderStatus, React.ReactNode> = {
  PENDING_PAYMENT: <Clock className="h-4 w-4 text-amber-600" />,
  PAYMENT_APPROVED: <CheckCircle2 className="h-4 w-4 text-[var(--color-accent)]" />,
  PREPARING: <Circle className="h-4 w-4 text-neutral-700" />,
  SHIPPED: <Truck className="h-4 w-4 text-neutral-900" />,
  DELIVERED: <CheckCircle2 className="h-4 w-4 text-[var(--color-accent)]" />,
  CANCELLED: <Circle className="h-4 w-4 text-[var(--color-danger)]" />,
};

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoading, logout, refreshUser, notify, wishlist, removeWishlistItem } =
    useStore();

  const [tab, setTab] = useState<"orders" | "favorites" | "profile" | "addresses">("orders");
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [addresses, setAddresses] = useState<AccountAddress[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: "",
    recipientName: "",
    phone: "",
    zipCode: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    isDefault: false,
  });
  const [addingAddress, setAddingAddress] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const loadAccount = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (!data.user) {
          router.replace("/login?redirect=/minha-conta");
          return;
        }
        setName(data.user.name);
        setPhone(data.user.phone ?? "");
        setOrders(data.orders ?? []);
        setAddresses(data.addresses ?? []);
      }
    } finally {
      setLoadingData(false);
    }
  }, [router]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace("/login?redirect=/minha-conta");
      } else {
        loadAccount();
      }
    }
  }, [authLoading, user, router, loadAccount]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      if (res.ok) {
        await refreshUser();
        notify("Dados pessoais atualizados.", "success");
      } else {
        notify("Erro ao atualizar dados.", "error");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingAddress(true);
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAddress),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error ?? "Erro ao salvar endereço.", "error");
        return;
      }
      setNewAddress({
        label: "",
        recipientName: "",
        phone: "",
        zipCode: "",
        street: "",
        number: "",
        complement: "",
        neighborhood: "",
        city: "",
        state: "",
        isDefault: false,
      });
      setShowAddressForm(false);
      await loadAccount();
      notify("Endereço salvo.", "success");
    } finally {
      setAddingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      notify("Endereço removido.", "success");
    }
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "?";

  if (authLoading || loadingData) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="mb-8 h-24 animate-skeleton bg-[var(--color-surface)]" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-48 animate-skeleton bg-[var(--color-surface)] lg:col-span-3" />
          <div className="h-48 animate-skeleton bg-[var(--color-surface)] lg:col-span-9" />
        </div>
      </div>
    );
  }

  const NAV_TABS = [
    { id: "orders" as const, label: "Meus Pedidos", Icon: Package, count: orders.length },
    { id: "favorites" as const, label: "Favoritos", Icon: Heart, count: wishlist.length },
    { id: "profile" as const, label: "Dados Pessoais", Icon: User, count: null },
    { id: "addresses" as const, label: "Endereços", Icon: MapPin, count: addresses.length },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-7 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-ink)] font-display text-lg font-bold tracking-wide text-white">
              {initials}
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--color-ink-muted)]">
                ÁREA DO CLIENTE
              </p>
              <h1 className="mt-0.5 font-display text-xl font-bold uppercase tracking-[0.08em] text-[var(--color-ink)] sm:text-2xl">
                Olá, {user?.name.split(" ")[0]}
              </h1>
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user?.role === "ADMIN" ? (
              <Link
                href="/admin"
                className="flex h-10 items-center gap-1.5 border border-[var(--color-ink)] px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Painel Admin
              </Link>
            ) : null}
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="inline-flex h-10 items-center gap-2 border border-[var(--color-border-strong)] px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <div className="scrollbar-none flex gap-2 overflow-x-auto pb-2 lg:hidden">
              {NAV_TABS.map(({ id, label, Icon, count }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex min-h-11 shrink-0 items-center gap-2 border px-4 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                    tab === id
                      ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                      : "border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:border-[var(--color-ink)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                  {count !== null && count > 0 ? (
                    <span
                      className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                        tab === id ? "bg-white text-[var(--color-ink)]" : "bg-[var(--color-ink)] text-white"
                      }`}
                    >
                      {count}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>

            <div className="hidden flex-col gap-1 lg:flex">
              {NAV_TABS.map(({ id, label, Icon, count }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex items-center justify-between border px-4 py-3.5 text-left text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                    tab === id
                      ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                      : "border-[var(--color-border)] bg-white text-[var(--color-ink-secondary)] hover:border-[var(--color-ink)]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {label}
                  </span>
                  <span className="flex items-center gap-2">
                    {count !== null && count > 0 ? (
                      <span
                        className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                          tab === id
                            ? "bg-white text-[var(--color-ink)]"
                            : "bg-neutral-200 text-[var(--color-ink)]"
                        }`}
                      >
                        {count}
                      </span>
                    ) : null}
                    <ChevronRight className="h-3.5 w-3.5 opacity-40" />
                  </span>
                </button>
              ))}
            </div>
          </aside>

          {/* Main Panel */}
          <div className="lg:col-span-9">
            {tab === "orders" ? (
              <div>
                <div className="mb-5 flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                  <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    Histórico de Pedidos
                  </h2>
                  <span className="font-mono text-xs text-[var(--color-ink-muted)]">
                    {orders.length} pedido{orders.length !== 1 ? "s" : ""}
                  </span>
                </div>

                {orders.length === 0 ? (
                  <div className="border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-border)] bg-white">
                      <Package className="h-6 w-6 text-neutral-400" />
                    </div>
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-[var(--color-ink)]">
                      Nenhum pedido ainda
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--color-ink-secondary)]">
                      Seus pedidos realizados aparecerão aqui.
                    </p>
                    <Link
                      href="/shop"
                      className="mt-6 inline-flex h-11 items-center bg-[var(--color-ink)] px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-neutral-800"
                    >
                      Explorar Loja
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order.id} className="border border-[var(--color-border)]">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
                          <div className="flex items-center gap-3">
                            {STATUS_ICONS[order.status]}
                            <div>
                              <p className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                                PEDIDO #{order.orderNumber}
                              </p>
                              <p className="mt-0.5 text-[10px] text-[var(--color-ink-muted)]">
                                {formatDateBR(order.createdAt)} •{" "}
                                {PAYMENT_METHOD_LABELS[order.paymentMethod]} •{" "}
                                {order.shippingCity}/{order.shippingState}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                              ORDER_STATUS_STYLES[order.status]
                            }`}
                          >
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                        </div>

                        <div className="px-5 py-4">
                          <ul className="space-y-2">
                            {order.items.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-center justify-between text-xs text-[var(--color-ink-secondary)]"
                              >
                                <span>
                                  <span className="font-semibold text-[var(--color-ink)]">
                                    {item.quantity}×
                                  </span>{" "}
                                  {item.productName}{" "}
                                  <span className="font-mono text-[var(--color-ink-muted)]">
                                    (Tam: {item.size})
                                  </span>
                                </span>
                                <span className="font-mono font-medium text-[var(--color-ink)]">
                                  {formatBRL(item.totalPrice)}
                                </span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 flex justify-between border-t border-[var(--color-border)] pt-3 text-sm font-bold text-[var(--color-ink)]">
                            <span>Total</span>
                            <span className="font-mono">{formatBRL(order.total)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {tab === "favorites" ? (
              <div>
                <div className="mb-5 flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                  <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    Meus Favoritos
                  </h2>
                  <span className="font-mono text-xs text-[var(--color-ink-muted)]">
                    {wishlist.length} {wishlist.length === 1 ? "item" : "itens"}
                  </span>
                </div>

                {wishlist.length === 0 ? (
                  <div className="border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center">
                    <Heart className="mx-auto mb-3 h-7 w-7 text-neutral-400" />
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-[var(--color-ink)]">
                      Nenhum favorito salvo
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--color-ink-secondary)]">
                      Salve suas peças favoritas no catálogo para acompanhar por aqui.
                    </p>
                    <Link
                      href="/shop"
                      className="mt-6 inline-flex h-11 items-center bg-[var(--color-ink)] px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white"
                    >
                      Explorar Catálogo
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {wishlist.map((item) => {
                      const displayPrice = item.promoPrice ?? item.price;
                      return (
                        <div
                          key={item.id}
                          className="flex flex-col border border-[var(--color-border)] bg-white p-3"
                        >
                          <Link
                            href={`/produto/${item.slug}`}
                            className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-surface)]"
                          >
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                unoptimized={item.image.startsWith("http")}
                                sizes="(max-width: 768px) 100vw, 240px"
                                className="object-cover"
                              />
                            ) : null}
                          </Link>
                          <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
                                {item.categoryName}
                              </p>
                              <Link
                                href={`/produto/${item.slug}`}
                                className="mt-1 block font-display text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)] hover:underline"
                              >
                                {item.name}
                              </Link>
                              <p className="mt-1 font-mono text-xs font-bold text-[var(--color-ink)]">
                                {formatBRL(displayPrice)}
                              </p>
                            </div>

                            <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2.5">
                              <Link
                                href={`/produto/${item.slug}`}
                                className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink)] hover:underline"
                              >
                                Comprar <ArrowRight className="h-3 w-3" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeWishlistItem(item.id)}
                                aria-label={`Remover ${item.name}`}
                                className="p-1 text-neutral-400 hover:text-[var(--color-danger)]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : null}

            {tab === "profile" ? (
              <div>
                <div className="mb-5 border-b border-[var(--color-border)] pb-4">
                  <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    Dados Pessoais
                  </h2>
                </div>
                <form
                  onSubmit={handleSaveProfile}
                  className="max-w-lg border border-[var(--color-border)] p-6 sm:p-8"
                >
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        Nome Completo
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        E-mail
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user?.email ?? ""}
                        className="h-11 w-full cursor-not-allowed border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-ink-muted)]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[var(--color-ink-secondary)]">
                        Telefone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(11) 99999-9999"
                        className="h-11 w-full border border-[var(--color-border-strong)] px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                      />
                    </div>
                    <Button type="submit" loading={savingProfile}>
                      Salvar Alterações
                    </Button>
                  </div>
                </form>
              </div>
            ) : null}

            {tab === "addresses" ? (
              <div>
                <div className="mb-5 flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                  <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                    Meus Endereços
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm((p) => !p)}
                    className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink)] underline underline-offset-4 hover:opacity-70"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Novo endereço
                  </button>
                </div>

                {addresses.length > 0 ? (
                  <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="relative flex flex-col justify-between border border-[var(--color-border)] p-5"
                      >
                        {addr.isDefault ? (
                          <span className="absolute right-3 top-3 bg-[var(--color-ink)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-white">
                            Padrão
                          </span>
                        ) : null}
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                            {addr.label || "Endereço"}
                          </p>
                          <p className="mt-2 text-sm font-medium text-[var(--color-ink)]">
                            {addr.recipientName}
                          </p>
                          <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                            {addr.street}, {addr.number}
                            {addr.complement ? ` — ${addr.complement}` : ""}
                          </p>
                          <p className="text-xs text-[var(--color-ink-secondary)]">
                            {addr.neighborhood}, {addr.city}/{addr.state}
                          </p>
                          <p className="font-mono text-[10px] text-[var(--color-ink-muted)]">
                            CEP {addr.zipCode}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label="Excluir endereço"
                          className="mt-4 flex items-center gap-1.5 self-start text-[11px] font-medium uppercase tracking-wider text-neutral-400 transition-colors hover:text-[var(--color-danger)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Excluir
                        </button>
                      </div>
                    ))}
                  </div>
                ) : !showAddressForm ? (
                  <div className="mb-6 border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-10 text-center">
                    <MapPin className="mx-auto mb-3 h-8 w-8 text-neutral-300" />
                    <p className="text-sm text-[var(--color-ink-secondary)]">
                      Nenhum endereço salvo ainda.
                    </p>
                  </div>
                ) : null}

                {showAddressForm ? (
                  <form
                    onSubmit={handleCreateAddress}
                    className="border border-[var(--color-border)] p-6 sm:p-7"
                  >
                    <h3 className="mb-5 flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)]">
                      <Plus className="h-4 w-4" />
                      Adicionar Endereço
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          placeholder="Rótulo (ex: Casa)"
                          value={newAddress.label}
                          onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          required
                          placeholder="Destinatário *"
                          value={newAddress.recipientName}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, recipientName: e.target.value })
                          }
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          required
                          placeholder="CEP *"
                          value={newAddress.zipCode}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, zipCode: e.target.value })
                          }
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          required
                          placeholder="Rua / Avenida *"
                          value={newAddress.street}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, street: e.target.value })
                          }
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          required
                          placeholder="Número *"
                          value={newAddress.number}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, number: e.target.value })
                          }
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          placeholder="Complemento"
                          value={newAddress.complement}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, complement: e.target.value })
                          }
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          required
                          placeholder="Bairro *"
                          value={newAddress.neighborhood}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, neighborhood: e.target.value })
                          }
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <input
                          type="text"
                          required
                          placeholder="Cidade *"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-xs text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <input
                          type="text"
                          required
                          maxLength={2}
                          placeholder="UF *"
                          value={newAddress.state}
                          onChange={(e) =>
                            setNewAddress({
                              ...newAddress,
                              state: e.target.value.toUpperCase(),
                            })
                          }
                          className="h-11 w-full border border-[var(--color-border-strong)] px-3 text-center text-xs uppercase text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="mt-5 flex items-center gap-3">
                      <Button type="submit" size="sm" loading={addingAddress}>
                        Salvar Endereço
                      </Button>
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
