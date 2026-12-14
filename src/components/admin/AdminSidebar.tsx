"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  FolderTree,
  Ticket,
  Settings,
  ArrowLeft,
} from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/produtos", label: "Produtos & Estoque", Icon: Package },
  { href: "/admin/pedidos", label: "Pedidos", Icon: ShoppingBag },
  { href: "/admin/clientes", label: "Clientes", Icon: Users },
  { href: "/admin/categorias", label: "Categorias", Icon: FolderTree },
  { href: "/admin/cupons", label: "Cupons", Icon: Ticket },
  { href: "/admin/configuracoes", label: "Configurações", Icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full border-b border-neutral-200 bg-neutral-950 text-white lg:min-h-[calc(100vh-105px)] lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
      <div className="p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-400">
          JJM STORE BACKOFFICE
        </p>
        <h2 className="mt-1 font-display text-lg font-bold uppercase tracking-[0.18em]">
          ADMIN
        </h2>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:px-4">
        {ADMIN_LINKS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex shrink-0 items-center gap-3 px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                active
                  ? "bg-white text-neutral-950"
                  : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-neutral-800 p-4 lg:block">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-neutral-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar à Loja
        </Link>
      </div>
    </aside>
  );
}
