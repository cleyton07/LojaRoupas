"use client";

import React, { useEffect, useState } from "react";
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

  useEffect(() => {
    fetch("/api/admin/dashboard", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.customers) setCustomers(data.customers);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <AdminHeader
        title="Clientes"
        subtitle="Base de clientes, histórico de pedidos e volume gasto"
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
              {customers.map((c) => (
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
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
