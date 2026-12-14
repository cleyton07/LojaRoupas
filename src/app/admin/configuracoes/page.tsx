"use client";

import React, { useEffect, useState } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/context/StoreContext";
import type { StoreSettingsDTO } from "@/types";

export default function AdminSettingsPage() {
  const { settings, refreshSettings, notify } = useStore();
  const [form, setForm] = useState<StoreSettingsDTO>(settings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) setForm(data.settings);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error ?? "Erro ao salvar configurações.", "error");
        return;
      }
      setForm(data.settings);
      await refreshSettings();
      notify("Configurações da loja atualizadas.", "success");
    } catch {
      notify("Erro de conexão ao salvar configurações.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminHeader
        title="Configurações da Loja"
        subtitle="WhatsApp de pedidos, endereço de retirada, frete e identidade"
      />

      {loading ? (
        <div className="h-72 animate-pulse border border-neutral-200 bg-white" />
      ) : (
        <form
          onSubmit={handleSave}
          className="max-w-3xl space-y-6 border border-neutral-200 bg-white p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Nome da Loja *
              </label>
              <input
                type="text"
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="h-11 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                WhatsApp da Loja (com DDI 55 + DDD) *
              </label>
              <input
                type="text"
                required
                placeholder="5511999990000"
                value={form.whatsappNumber}
                onChange={(e) =>
                  setForm({ ...form, whatsappNumber: e.target.value.replace(/\D/g, "") })
                }
                className="h-11 w-full border border-neutral-300 px-3 font-mono text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                E-mail de Atendimento *
              </label>
              <input
                type="email"
                required
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="h-11 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Instagram *
              </label>
              <input
                type="text"
                required
                value={form.instagramHandle}
                onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
                className="h-11 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
              Endereço para Retirada na Loja *
            </label>
            <input
              type="text"
              required
              value={form.pickupAddress}
              onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
              className="h-11 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
              Aviso da Barra Superior *
            </label>
            <input
              type="text"
              required
              value={form.announcementText}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="h-11 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 border-t border-neutral-200 pt-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Frete Grátis Acima de (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={form.freeShippingThreshold}
                onChange={(e) =>
                  setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
                }
                className="h-11 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Frete Standard (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={form.standardShippingCost}
                onChange={(e) =>
                  setForm({ ...form, standardShippingCost: Number(e.target.value) })
                }
                className="h-11 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Frete Expresso (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={form.expressShippingCost}
                onChange={(e) =>
                  setForm({ ...form, expressShippingCost: Number(e.target.value) })
                }
                className="h-11 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-neutral-200 pt-4">
            <Button type="submit" loading={saving}>
              Salvar Configurações
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
