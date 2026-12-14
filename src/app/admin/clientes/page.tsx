"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { formatBRL, formatDateBR } from "@/lib/format";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/admin/dashboard", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.customers) setCustomers(data.customers);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q)
    );
  }, [customers, query]);

  return (
    <div>
      <AdminHeader
        title="Clientes"
        subtitle="Base de clientes, histórico de pedidos e volume gasto"
        action={
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar nome, e-mail..."
              className="h-10 w-full border border-neutral-300 bg-white pl-8 pr-3 text-xs focus:border-neutral-950 focus:outline-none"
            />
          </div>
        }
      />

      {loading ? (
        <div className="h-64 animate-pulse border border-neutral-200 bg-white" />
      ) : (
        <div className="overflow-x-auto border border-neutral-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500">
                <th className="p-4">Nome</th>
                <th className="p-4">E-mail</th>
                <th className="p-4">Telefone</th>
                <th className="p-4">Pedidos</th>
                <th className="p-4">Valor Gasto</th>
                <th className="p-4">Cadastro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500">
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-neutral-50">
                    <td className="p-4 font-semibold text-neutral-950">{c.name}</td>
                    <td className="p-4 text-neutral-700">{c.email}</td>
                    <td className="p-4 text-neutral-600">{c.phone ?? "—"}</td>
                    <td className="p-4 font-semibold text-neutral-950">{c.totalOrders}</td>
                    <td className="p-4 font-semibold text-neutral-950">
                      {formatBRL(c.totalSpent)}
                    </td>
                    <td className="p-4 text-neutral-500">{formatDateBR(c.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
