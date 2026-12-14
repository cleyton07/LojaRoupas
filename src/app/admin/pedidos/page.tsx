"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Eye, MessageCircle } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Modal } from "@/components/ui/Modal";
import {
  formatBRL,
  formatDateTimeBR,
  formatWhatsAppUrl,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import type { OrderStatus, PaymentMethod } from "@/types";

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  shippingZip: string;
  shippingStreet: string;
  shippingNumber: string;
  shippingComplement: string | null;
  shippingNeighborhood: string;
  shippingCity: string;
  shippingState: string;
  shippingMethod: string;
  shippingCost: number;
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  status: OrderStatus;
  couponCode: string | null;
  notes: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    sku: string;
    size: string;
    color: string | null;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

const ALL_STATUSES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAYMENT_APPROVED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const { notify } = useStore();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders?scope=admin", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify("Status do pedido atualizado.", "success");
      await loadOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status } : null));
      }
    } else {
      notify("Erro ao atualizar status.", "error");
    }
  };

  return (
    <div>
      <AdminHeader
        title="Pedidos"
        subtitle="Acompanhe pagamentos, expedição e status de entrega"
      />

      {loading ? (
        <div className="h-64 animate-pulse border border-neutral-200 bg-white" />
      ) : (
        <div className="overflow-x-auto border border-neutral-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-500">
                <th className="p-4">Pedido</th>
                <th className="p-4">Cliente</th>
                <th className="p-4">Pagamento</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-neutral-50">
                  <td className="p-4">
                    <p className="font-mono font-semibold text-neutral-950">{order.orderNumber}</p>
                    <p className="text-[10px] text-neutral-500">
                      {formatDateTimeBR(order.createdAt)}
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-neutral-950">{order.customerName}</p>
                    <p className="text-[11px] text-neutral-500">{order.customerEmail}</p>
                  </td>
                  <td className="p-4 text-neutral-700">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </td>
                  <td className="p-4 font-semibold text-neutral-950">{formatBRL(order.total)}</td>
                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Status do pedido ${order.orderNumber}`}
                      className={`border px-2.5 py-1 text-[10px] font-semibold uppercase ${
                        ORDER_STATUS_STYLES[order.status]
                      }`}
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center gap-1.5 border border-neutral-300 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider hover:border-neutral-950"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Pedido #${selectedOrder.orderNumber}` : "Pedido"}
      >
        {selectedOrder ? (
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border border-neutral-200 p-4">
                <p className="font-semibold uppercase tracking-wider text-neutral-500">Cliente</p>
                <p className="mt-2 font-semibold text-neutral-950">{selectedOrder.customerName}</p>
                <p className="text-neutral-600">{selectedOrder.customerEmail}</p>
                {selectedOrder.customerPhone ? (
                  <div className="mt-1 flex items-center gap-3">
                    <span className="text-neutral-600">{selectedOrder.customerPhone}</span>
                    <a
                      href={formatWhatsAppUrl(
                        selectedOrder.customerPhone.startsWith("55")
                          ? selectedOrder.customerPhone
                          : `55${selectedOrder.customerPhone}`,
                        `Olá ${selectedOrder.customerName}! Sobre seu pedido #${selectedOrder.orderNumber}:`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Chamar
                    </a>
                  </div>
                ) : null}
              </div>
              <div className="border border-neutral-200 p-4">
                <p className="font-semibold uppercase tracking-wider text-neutral-500">
                  {selectedOrder.shippingMethod === "PICKUP" ? "Retirada na Loja" : "Entrega"}
                </p>
                <p className="mt-2 text-neutral-800">
                  {selectedOrder.shippingStreet}
                  {selectedOrder.shippingMethod !== "PICKUP"
                    ? `, ${selectedOrder.shippingNumber}`
                    : ""}
                  {selectedOrder.shippingComplement ? ` — ${selectedOrder.shippingComplement}` : ""}
                </p>
                {selectedOrder.shippingMethod !== "PICKUP" ? (
                  <>
                    <p className="text-neutral-600">
                      {selectedOrder.shippingNeighborhood} — {selectedOrder.shippingCity}/
                      {selectedOrder.shippingState}
                    </p>
                    <p className="text-neutral-500">CEP: {selectedOrder.shippingZip}</p>
                  </>
                ) : null}
              </div>
            </div>

            <div>
              <p className="mb-2 font-semibold uppercase tracking-wider text-neutral-500">
                Itens do Pedido
              </p>
              <div className="divide-y divide-neutral-200 border border-neutral-200">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between p-3">
                    <div>
                      <p className="font-semibold text-neutral-950">{item.productName}</p>
                      <p className="text-neutral-500">
                        SKU: {item.sku} • Tam: {item.size}
                        {item.color ? ` • Cor: ${item.color}` : ""} • Qtd: {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-neutral-950">
                      {formatBRL(item.totalPrice)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-neutral-200 pt-4">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>{formatBRL(selectedOrder.subtotal)}</span>
              </div>
              {selectedOrder.discount > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <span>Desconto ({selectedOrder.couponCode})</span>
                  <span>-{formatBRL(selectedOrder.discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-neutral-600">
                <span>Frete ({selectedOrder.shippingMethod})</span>
                <span>{formatBRL(selectedOrder.shippingCost)}</span>
              </div>
              <div className="flex justify-between pt-2 text-sm font-bold text-neutral-950">
                <span>Total</span>
                <span>{formatBRL(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
