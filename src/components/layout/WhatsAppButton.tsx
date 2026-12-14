"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatWhatsAppUrl } from "@/lib/format";

export function WhatsAppButton() {
  const pathname = usePathname();
  const { settings } = useStore();

  // Hide on admin backoffice
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  // Lift slightly on product detail pages so mobile sticky purchase bar has breathing room
  const isProductPage = pathname?.startsWith("/produto/");
  const waHref = formatWhatsAppUrl(
    settings.whatsappNumber,
    `Olá! Gostaria de ajuda com uma peça da ${settings.storeName}.`
  );

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noreferrer"
      aria-label="Atendimento via WhatsApp"
      title={`Falar com atendimento ${settings.storeName} no WhatsApp`}
      className={`fixed left-4 z-30 inline-flex h-11 items-center gap-2 border border-neutral-800 bg-[#0A0A0A]/92 px-3.5 text-white shadow-[var(--shadow-subtle)] backdrop-blur-md transition-all duration-200 hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] sm:bottom-6 sm:left-6 ${
        isProductPage ? "bottom-20 lg:bottom-6" : "bottom-5"
      }`}
    >
      <MessageCircle className="h-4 w-4 shrink-0 stroke-[1.8]" />
      <span className="hidden font-mono text-[10px] font-medium uppercase tracking-[0.16em] sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
