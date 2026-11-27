"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: data.error ?? "Erro ao cadastrar." });
      } else {
        setStatus({ type: "success", message: data.message });
        setEmail("");
      }
    } catch {
      setStatus({ type: "error", message: "Não foi possível conectar no momento." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          aria-label="Seu e-mail para newsletter"
          className="h-12 flex-1 border border-neutral-300 bg-white px-4 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 items-center justify-center gap-2 bg-neutral-950 px-6 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
        >
          {loading ? "Enviando..." : "Entrar na Lista"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>
      {status ? (
        <p
          className={`mt-3 flex items-center gap-1.5 text-xs ${
            status.type === "success" ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {status.type === "success" ? <Check className="h-3.5 w-3.5" /> : null}
          {status.message}
        </p>
      ) : null}
    </div>
  );
}
