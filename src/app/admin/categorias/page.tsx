"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { slugify } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import type { CategoryDTO } from "@/types";

export default function AdminCategoriesPage() {
  const { notify } = useStore();
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    sortOrder: "0",
    isActive: true,
  });

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories?includeInactive=true", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: "", slug: "", description: "", sortOrder: "0", isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryDTO) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? "",
      sortOrder: String(cat.sortOrder),
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug || slugify(form.name),
        description: form.description || null,
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
      };
      const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error ?? "Erro ao salvar categoria.", "error");
        return;
      }
      notify(editingId ? "Categoria atualizada." : "Categoria criada.", "success");
      setModalOpen(false);
      await loadCategories();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: CategoryDTO) => {
    if (!confirm(`Excluir categoria ${cat.name}?`)) return;
    const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error ?? "Erro ao excluir categoria.", "error");
      return;
    }
    notify("Categoria removida.", "success");
    await loadCategories();
  };

  return (
    <div>
      <AdminHeader
        title="Categorias"
        subtitle="Organize as linhas e coleções da loja"
        action={
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nova Categoria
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
                <th className="p-4">Ordem</th>
                <th className="p-4">Nome</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Produtos</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-neutral-50">
                  <td className="p-4 font-mono text-neutral-500">{cat.sortOrder}</td>
                  <td className="p-4 font-semibold text-neutral-950">{cat.name}</td>
                  <td className="p-4 font-mono text-[11px] text-neutral-600">{cat.slug}</td>
                  <td className="p-4 text-neutral-700">{cat._count?.products ?? 0}</td>
                  <td className="p-4">
                    <span
                      className={`inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        cat.isActive
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-neutral-300 bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {cat.isActive ? "Ativa" : "Inativa"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="border border-neutral-200 p-1.5 text-neutral-700 hover:border-neutral-950"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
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
        title={editingId ? "Editar Categoria" : "Nova Categoria"}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
              Nome *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                  slug: editingId ? form.slug : slugify(e.target.value),
                })
              }
              className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Slug *
              </label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 font-mono text-xs focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Ordem
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
              Descrição
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-neutral-300 p-3 text-sm focus:border-neutral-950 focus:outline-none"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-neutral-950"
            />
            Categoria ativa
          </label>
          <div className="flex justify-end gap-3 border-t border-neutral-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              Salvar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
