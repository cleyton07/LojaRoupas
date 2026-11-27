"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Power, Trash2 } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatBRL, formatDateBR } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import type { DiscountType } from "@/types";

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const { notify } = useStore();
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE" as DiscountType,
    discountValue: "",
    minOrderValue: "",
    maxUses: "",
    expiresAt: "",
    isActive: true,
  });

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/coupons", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCoupons(data.coupons ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        code: form.code.toUpperCase().trim(),
        description: form.description || null,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderValue: form.minOrderValue ? Number(form.minOrderValue) : null,
        maxUses: form.maxUses ? Number(form.maxUses) : null,
        expiresAt: form.expiresAt || null,
        isActive: form.isActive,
      };
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error ?? "Erro ao criar cupom.", "error");
        return;
      }
      notify("Cupom criado com sucesso.", "success");
      setModalOpen(false);
      setForm({
        code: "",
        description: "",
        discountType: "PERCENTAGE",
        discountValue: "",
        minOrderValue: "",
        maxUses: "",
        expiresAt: "",
        isActive: true,
      });
      await loadCoupons();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (coupon: CouponRow) => {
    const res = await fetch(`/api/coupons/${coupon.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !coupon.isActive }),
    });
    if (res.ok) {
      notify(coupon.isActive ? "Cupom desativado." : "Cupom ativado.", "success");
      await loadCoupons();
    }
  };

  const handleDelete = async (coupon: CouponRow) => {
    if (!confirm(`Excluir cupom ${coupon.code}?`)) return;
    const res = await fetch(`/api/coupons/${coupon.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Cupom removido.", "success");
      await loadCoupons();
    }
  };

  return (
    <div>
      <AdminHeader
        title="Cupons de Desconto"
        subtitle="Crie códigos promocionais percentuais ou de valor fixo"
        action={
          <Button type="button" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Novo Cupom
          </Button>
        }
      />

      {loading ? (
        <div className="h-56 animate-pulse border border-neutral-200 bg-white" />
      ) : (
        <div className="overflow-x-auto border border-neutral-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500">
                <th className="p-4">Código</th>
                <th className="p-4">Desconto</th>
                <th className="p-4">Pedido Mín.</th>
                <th className="p-4">Uso</th>
                <th className="p-4">Validade</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-neutral-50">
                  <td className="p-4">
                    <p className="font-mono font-bold text-neutral-950">{c.code}</p>
                    {c.description ? (
                      <p className="text-[11px] text-neutral-500">{c.description}</p>
                    ) : null}
                  </td>
                  <td className="p-4 font-semibold text-neutral-950">
                    {c.discountType === "PERCENTAGE"
                      ? `${c.discountValue}%`
                      : formatBRL(c.discountValue)}
                  </td>
                  <td className="p-4 text-neutral-700">
                    {c.minOrderValue ? formatBRL(c.minOrderValue) : "Sem mínimo"}
                  </td>
                  <td className="p-4 text-neutral-700">
                    {c.usedCount} / {c.maxUses ?? "∞"}
                  </td>
                  <td className="p-4 text-neutral-600">
                    {c.expiresAt ? formatDateBR(c.expiresAt) : "Sem expiração"}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        c.isActive
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-neutral-300 bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {c.isActive ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => toggleActive(c)}
                        title={c.isActive ? "Desativar" : "Ativar"}
                        className="border border-neutral-200 p-1.5 text-neutral-700 hover:border-neutral-950"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        title="Excluir"
                        className="border border-neutral-200 p-1.5 text-neutral-500 hover:border-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Novo Cupom de Desconto"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
              Código *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: SEV7N15"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="h-10 w-full border border-neutral-300 px-3 font-mono text-sm uppercase focus:border-neutral-950 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Tipo *
              </label>
              <select
                value={form.discountType}
                onChange={(e) =>
                  setForm({ ...form, discountType: e.target.value as DiscountType })
                }
                className="h-10 w-full border border-neutral-300 bg-white px-3 text-sm focus:border-neutral-950 focus:outline-none"
              >
                <option value="PERCENTAGE">Porcentagem (%)</option>
                <option value="FIXED">Valor Fixo (R$)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Valor do Desconto *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Pedido Mínimo (R$)
              </label>
              <input
                type="number"
                step="0.01"
                value={form.minOrderValue}
                onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Limite de Usos
              </label>
              <input
                type="number"
                value={form.maxUses}
                onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Validade
              </label>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Descrição
              </label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-neutral-950"
            />
            Cupom ativo imediatamente
          </label>

          <div className="flex justify-end gap-3 border-t border-neutral-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              Criar Cupom
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
