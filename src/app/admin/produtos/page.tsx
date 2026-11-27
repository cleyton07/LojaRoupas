"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Power, Trash2 } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatBRL, slugify } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import type { CategoryDTO, ProductDTO } from "@/types";

interface SizeRow {
  size: string;
  stock: number;
}

const DEFAULT_SIZES: SizeRow[] = [
  { size: "P", stock: 10 },
  { size: "M", stock: 15 },
  { size: "G", stock: 15 },
  { size: "GG", stock: 10 },
];

export default function AdminProductsPage() {
  const { notify } = useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    sku: "",
    description: "",
    fabricInfo: "",
    fitInfo: "",
    price: "",
    promoPrice: "",
    categoryId: "",
    dropTag: "DROP 01",
    isActive: true,
    isFeatured: false,
    isBestSeller: false,
    imageUrlsText: "/images/sev7n-oversized-black.jpg",
    sizes: DEFAULT_SIZES,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/products?includeInactive=true&limit=48", { cache: "no-store" }),
        fetch("/api/categories?includeInactive=true", { cache: "no-store" }),
      ]);
      const prodJson = await prodRes.json();
      const catJson = await catRes.json();
      setProducts(prodJson.products ?? []);
      setCategories(catJson.categories ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      name: "",
      slug: "",
      sku: "",
      description: "",
      fabricInfo: "",
      fitInfo: "",
      price: "",
      promoPrice: "",
      categoryId: categories[0]?.id ?? "",
      dropTag: "DROP 01",
      isActive: true,
      isFeatured: false,
      isBestSeller: false,
      imageUrlsText: "/images/sev7n-oversized-black.jpg",
      sizes: DEFAULT_SIZES.map((s) => ({ ...s })),
    });
    setModalOpen(true);
  };

  const openEditModal = (product: ProductDTO) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      description: product.description,
      fabricInfo: product.fabricInfo ?? "",
      fitInfo: product.fitInfo ?? "",
      price: String(product.price),
      promoPrice: product.promoPrice !== null ? String(product.promoPrice) : "",
      categoryId: product.categoryId,
      dropTag: product.dropTag ?? "",
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      isBestSeller: product.isBestSeller,
      imageUrlsText: product.images.map((i) => i.url).join("\n"),
      sizes: product.sizes.map((s) => ({ size: s.size, stock: s.stock })),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const images = form.imageUrlsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((url, idx) => ({
          url,
          alt: form.name,
          isPrimary: idx === 0,
        }));

      const payload = {
        name: form.name,
        slug: form.slug || slugify(form.name),
        sku: form.sku,
        description: form.description,
        fabricInfo: form.fabricInfo || null,
        fitInfo: form.fitInfo || null,
        price: Number(form.price),
        promoPrice: form.promoPrice ? Number(form.promoPrice) : null,
        categoryId: form.categoryId,
        dropTag: form.dropTag || null,
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        isBestSeller: form.isBestSeller,
        images,
        sizes: form.sizes.filter((s) => s.size.trim().length > 0),
      };

      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error ?? "Erro ao salvar produto.", "error");
        return;
      }
      notify(editingId ? "Produto atualizado." : "Produto criado.", "success");
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (product: ProductDTO) => {
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !product.isActive }),
    });
    if (res.ok) {
      notify(product.isActive ? "Produto desativado." : "Produto ativado.", "success");
      await loadData();
    }
  };

  const handleDelete = async (product: ProductDTO) => {
    if (!confirm(`Confirmar exclusão de ${product.name}?`)) return;
    const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      notify(data.message ?? "Produto removido.", "success");
      await loadData();
    } else {
      notify(data.error ?? "Erro ao excluir produto.", "error");
    }
  };

  return (
    <div>
      <AdminHeader
        title="Produtos & Estoque"
        subtitle="Gerencie catálogo, preços, tamanhos e inventário"
        action={
          <Button type="button" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Novo Produto
          </Button>
        }
      />

      {loading ? (
        <div className="h-64 animate-pulse border border-neutral-200 bg-white" />
      ) : (
        <div className="overflow-x-auto border border-neutral-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500">
                <th className="p-4">Produto</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Categoria</th>
                <th className="p-4">Preço</th>
                <th className="p-4">Estoque</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-neutral-50">
                  <td className="p-4">
                    <p className="font-semibold text-neutral-950">{product.name}</p>
                    <p className="text-[11px] text-neutral-500">/{product.slug}</p>
                  </td>
                  <td className="p-4 font-mono text-[11px] text-neutral-600">{product.sku}</td>
                  <td className="p-4 text-neutral-700">{product.category.name}</td>
                  <td className="p-4">
                    <p className="font-semibold text-neutral-950">
                      {formatBRL(product.promoPrice ?? product.price)}
                    </p>
                    {product.promoPrice ? (
                      <p className="text-[10px] text-neutral-400 line-through">
                        {formatBRL(product.price)}
                      </p>
                    ) : null}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold text-neutral-950">{product.totalStock} un.</p>
                    <p className="text-[10px] text-neutral-500">
                      {product.sizes.map((s) => `${s.size}:${s.stock}`).join(" • ")}
                    </p>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        product.isActive
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-neutral-300 bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {product.isActive ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        title="Editar"
                        className="border border-neutral-200 p-1.5 text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(product)}
                        title={product.isActive ? "Desativar" : "Ativar"}
                        className="border border-neutral-200 p-1.5 text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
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

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Editar Produto" : "Novo Produto"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                SKU *
              </label>
              <input
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                className="h-10 w-full border border-neutral-300 px-3 font-mono text-xs focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Categoria *
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="h-10 w-full border border-neutral-300 bg-white px-3 text-sm focus:border-neutral-950 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Preço (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Preço Promocional (R$)
              </label>
              <input
                type="number"
                step="0.01"
                value={form.promoPrice}
                onChange={(e) => setForm({ ...form, promoPrice: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
              Descrição *
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-neutral-300 p-3 text-sm focus:border-neutral-950 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Tecido / Gramatura
              </label>
              <input
                type="text"
                value={form.fabricInfo}
                onChange={(e) => setForm({ ...form, fabricInfo: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Modelagem
              </label>
              <input
                type="text"
                value={form.fitInfo}
                onChange={(e) => setForm({ ...form, fitInfo: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Tag do Drop
              </label>
              <input
                type="text"
                value={form.dropTag}
                onChange={(e) => setForm({ ...form, dropTag: e.target.value })}
                className="h-10 w-full border border-neutral-300 px-3 text-xs focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
              URLs das Imagens (uma por linha) *
            </label>
            <textarea
              rows={2}
              required
              value={form.imageUrlsText}
              onChange={(e) => setForm({ ...form, imageUrlsText: e.target.value })}
              className="w-full border border-neutral-300 p-3 font-mono text-xs focus:border-neutral-950 focus:outline-none"
            />
          </div>

          {/* Sizes & Stock */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Tamanhos & Estoque *
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, sizes: [...form.sizes, { size: "", stock: 0 }] })
                }
                className="text-[11px] font-semibold uppercase tracking-wider text-neutral-900 underline"
              >
                + Adicionar tamanho
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {form.sizes.map((row, idx) => (
                <div key={idx} className="flex border border-neutral-300">
                  <input
                    type="text"
                    placeholder="Tam"
                    value={row.size}
                    onChange={(e) => {
                      const next = [...form.sizes];
                      next[idx] = { ...row, size: e.target.value };
                      setForm({ ...form, sizes: next });
                    }}
                    className="w-1/2 border-r border-neutral-300 px-2 py-2 text-center text-xs font-semibold uppercase focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={row.stock}
                    onChange={(e) => {
                      const next = [...form.sizes];
                      next[idx] = { ...row, stock: Number(e.target.value) };
                      setForm({ ...form, sizes: next });
                    }}
                    className="w-1/2 px-2 py-2 text-center text-xs focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2 text-xs">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-neutral-950"
              />
              Ativo na loja
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="accent-neutral-950"
              />
              Destaque (DROP 01)
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isBestSeller}
                onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                className="accent-neutral-950"
              />
              Best Seller
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-neutral-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              Salvar Produto
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
