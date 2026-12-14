"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, DollarSign, Package, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { formatBRL, formatDateBR, ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/format";
import type { OrderStatus } from "@/types";

interface DashboardData {
  metrics: {
    totalRevenue: number;
    validSalesCount: number;
    totalOrders: number;
    activeProducts: number;
    totalStockUnits: number;
    totalCustomers: number;
  };
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    status: OrderStatus;
    createdAt: string;
  }>;
  lowStock: Array<{
    id: string;
    quantity: number;
    size: string;
    product: {
      id: string;
      name: string;
      sku: string;
      slug: string;
    };
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Falha ao carregar métricas.");
        return res.json();
      })
      .then((json) => setData(json))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <AdminHeader title="Dashboard" subtitle="Visão geral da operação JJM STORE" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 animate-pulse border border-neutral-200 bg-white" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <AdminHeader title="Dashboard" />
        <div className="border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error ?? "Não foi possível carregar o painel."}
        </div>
      </div>
    );
  }

  const cards = [
    {
      label: "Faturamento Total",
      value: formatBRL(data.metrics.totalRevenue),
      Icon: DollarSign,
    },
    {
      label: "Vendas Válidas",
      value: String(data.metrics.validSalesCount),
      Icon: TrendingUp,
    },
    {
      label: "Total de Pedidos",
      value: String(data.metrics.totalOrders),
      Icon: ShoppingBag,
    },
    {
      label: "Produtos Ativos",
      value: String(data.metrics.activeProducts),
      Icon: Package,
    },
    {
      label: "Unidades em Estoque",
      value: String(data.metrics.totalStockUnits),
      Icon: Package,
    },
    {
      label: "Clientes Cadastrados",
      value: String(data.metrics.totalCustomers),
      Icon: Users,
    },
  ];

  return (
    <div>
      <AdminHeader title="Dashboard" subtitle="Resumo em tempo real de vendas, estoque e clientes" />

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, Icon }) => (
          <div key={label} className="border border-neutral-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                {label}
              </span>
              <Icon className="h-4 w-4 text-neutral-400" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold text-neutral-950">{value}</p>
          </div>
        ))}
      </div>

      {/* Bottom Panels */}
      <div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Recent Orders */}
        <div className="border border-neutral-200 bg-white p-6 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-neutral-950">
              Pedidos Recentes
            </h2>
            <Link
              href="/admin/pedidos"
              className="text-[11px] font-medium uppercase tracking-wider text-neutral-600 hover:text-neutral-950"
            >
              Ver todos →
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <p className="text-xs text-neutral-500">Nenhum pedido registrado ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-[10px] uppercase tracking-wider text-neutral-500">
                    <th className="py-2.5 pr-4">Pedido</th>
                    <th className="py-2.5 pr-4">Cliente</th>
                    <th className="py-2.5 pr-4">Data</th>
                    <th className="py-2.5 pr-4">Valor</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 pr-4 font-mono font-semibold text-neutral-950">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pr-4 text-neutral-700">{order.customerName}</td>
                      <td className="py-3 pr-4 text-neutral-500">{formatDateBR(order.createdAt)}</td>
                      <td className="py-3 pr-4 font-semibold text-neutral-950">
                        {formatBRL(order.total)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            ORDER_STATUS_STYLES[order.status]
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="border border-neutral-200 bg-white p-6 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-neutral-950">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Estoque Baixo (≤ 10)
            </h2>
            <Link
              href="/admin/produtos"
              className="text-[11px] font-medium uppercase tracking-wider text-neutral-600 hover:text-neutral-950"
            >
              Gerenciar →
            </Link>
          </div>

          {data.lowStock.length === 0 ? (
            <p className="text-xs text-neutral-500">Todos os tamanhos estão com estoque saudável.</p>
          ) : (
            <ul className="divide-y divide-neutral-100 text-xs">
              {data.lowStock.map((item) => (
                <li key={item.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-neutral-950">{item.product.name}</p>
                    <p className="font-mono text-[10px] text-neutral-500">
                      {item.product.sku} • Tam {item.size}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 font-semibold ${
                      item.quantity === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.quantity} un.
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
