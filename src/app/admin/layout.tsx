import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?redirect=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-red-600">
          ACESSO RESTRITO
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.12em]">
          Permissão Administrativa Necessária
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          Esta área é exclusiva para administradores da JJM STORE.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-11 items-center bg-neutral-950 px-7 text-xs font-medium uppercase tracking-[0.16em] text-white"
        >
          Voltar para Home
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-neutral-50 lg:flex-row">
      <AdminSidebar />
      <div className="flex-1 p-5 sm:p-8 lg:p-10">{children}</div>
    </div>
  );
}
