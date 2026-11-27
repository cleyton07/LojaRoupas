"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Package, Plus, Trash2, User } from "lucide-react";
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

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoading, logout, refreshUser, notify } = useStore();

  const [tab, setTab] = useState<"orders" | "profile" | "addresses">("orders");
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

  if (authLoading || loadingData) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="h-8 w-52 animate-pulse bg-neutral-200" />
        <div className="mt-8 h-64 animate-pulse bg-neutral-100" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
            ÁREA DO CLIENTE
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[0.12em] text-neutral-950">
            Olá, {user?.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-xs text-neutral-500">{user?.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user?.role === "ADMIN" ? (
            <Link
              href="/admin"
              className="border border-neutral-950 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-950 hover:bg-neutral-950 hover:text-white"
            >
              Painel Admin
            </Link>
          ) : null}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="inline-flex items-center gap-2 border border-neutral-300 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <div className="flex flex-row gap-2 overflow-x-auto lg:flex-col">
            {[
              { id: "orders" as const, label: "Meus Pedidos", Icon: Package },
              { id: "profile" as const, label: "Dados Pessoais", Icon: User },
              { id: "addresses" as const, label: "Endereços", Icon: MapPin },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex items-center gap-3 border px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                  tab === id
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-950"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9">
          {tab === "orders" ? (
            <div className="space-y-4">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                Histórico de Pedidos ({orders.length})
              </h2>

              {orders.length === 0 ? (
                <div className="border border-neutral-200 bg-neutral-50 p-10 text-center">
                  <p className="text-sm text-neutral-600">Você ainda não realizou nenhum pedido.</p>
                  <Link
                    href="/shop"
                    className="mt-5 inline-flex h-10 items-center bg-neutral-950 px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white"
                  >
                    Explorar Loja
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="border border-neutral-200 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                      <div>
                        <p className="font-mono text-xs font-semibold text-neutral-950">
                          PEDIDO #{order.orderNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          {formatDateBR(order.createdAt)} • {PAYMENT_METHOD_LABELS[order.paymentMethod]} •{" "}
                          {order.shippingCity}/{order.shippingState}
                        </p>
                      </div>
                      <span
                        className={`border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                          ORDER_STATUS_STYLES[order.status]
                        }`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs text-neutral-700">
                      {order.items.map((item) => (
                        <li key={item.id} className="flex justify-between">
                          <span>
                            {item.quantity}x {item.productName} (Tam: {item.size})
                          </span>
                          <span className="font-medium text-neutral-950">
                            {formatBRL(item.totalPrice)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex justify-between border-t border-neutral-100 pt-3 text-sm font-bold text-neutral-950">
                      <span>Total</span>
                      <span>{formatBRL(order.total)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : null}

          {tab === "profile" ? (
            <form onSubmit={handleSaveProfile} className="max-w-lg border border-neutral-200 p-6 sm:p-8">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-neutral-950">
                Dados Pessoais
              </h2>
              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    E-mail
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email ?? ""}
                    className="h-11 w-full border border-neutral-200 bg-neutral-100 px-3.5 text-sm text-neutral-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
                  />
                </div>
                <Button type="submit" loading={savingProfile}>
                  Salvar Alterações
                </Button>
              </div>
            </form>
          ) : null}

          {tab === "addresses" ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex flex-col justify-between border border-neutral-200 p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-950">
                          {addr.label || "Endereço"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label="Excluir endereço"
                          className="text-neutral-400 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-2 text-sm font-medium text-neutral-900">
                        {addr.recipientName}
                      </p>
                      <p className="mt-1 text-xs text-neutral-600">
                        {addr.street}, {addr.number}
                        {addr.complement ? ` — ${addr.complement}` : ""}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {addr.neighborhood}, {addr.city}/{addr.state} — CEP {addr.zipCode}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCreateAddress} className="border border-neutral-200 p-6">
                <h3 className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-neutral-950">
                  <Plus className="h-4 w-4" />
                  Adicionar Novo Endereço
                </h3>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-6">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Rótulo (ex: Casa)"
                      value={newAddress.label}
                      onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                      className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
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
                      className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      required
                      placeholder="CEP *"
                      value={newAddress.zipCode}
                      onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                      className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      required
                      placeholder="Rua / Avenida *"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      required
                      placeholder="Número *"
                      value={newAddress.number}
                      onChange={(e) => setNewAddress({ ...newAddress, number: e.target.value })}
                      className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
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
                      className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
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
                      className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      required
                      placeholder="Cidade *"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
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
                        setNewAddress({ ...newAddress, state: e.target.value.toUpperCase() })
                      }
                      className="h-10 w-full border border-neutral-300 px-3 text-center text-xs uppercase focus:border-neutral-950 focus:outline-none"
                    />
                  </div>
                </div>
                <Button type="submit" size="sm" loading={addingAddress} className="mt-4">
                  Salvar Endereço
                </Button>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
