"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { Button } from "@/components/ui/Button";

type AuthMode = "login" | "register" | "forgot" | "reset";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser, refreshCart, notify } = useStore();

  const initialToken = searchParams.get("token");
  const redirectPath = searchParams.get("redirect");

  const [mode, setMode] = useState<AuthMode>(initialToken ? "reset" : "login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState(initialToken ?? "");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao entrar.");
        return;
      }
      await Promise.all([refreshUser(), refreshCart()]);
      notify(`Bem-vindo, ${data.user.name.split(" ")[0]}.`, "success");
      const target =
        redirectPath || (data.user.role === "ADMIN" ? "/admin" : "/minha-conta");
      router.push(target);
      router.refresh();
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao criar conta.");
        return;
      }
      await Promise.all([refreshUser(), refreshCart()]);
      notify("Conta criada com sucesso.", "success");
      router.push(redirectPath || "/minha-conta");
      router.refresh();
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao solicitar recuperação.");
        return;
      }
      setInfo(data.message);
      if (data.devResetToken) {
        setResetToken(data.devResetToken);
        setMode("reset");
      }
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Token inválido.");
        return;
      }
      setInfo("Senha atualizada. Faça login com sua nova senha.");
      setPassword("");
      setMode("login");
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="border border-neutral-200 bg-white p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
          CONTA JJM STORE
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold uppercase tracking-[0.14em] text-neutral-950">
          {mode === "login" && "Entrar"}
          {mode === "register" && "Criar Conta"}
          {mode === "forgot" && "Recuperar Senha"}
          {mode === "reset" && "Nova Senha"}
        </h1>

        {/* Mode Switcher */}
        <div className="mt-6 grid grid-cols-2 border border-neutral-200">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
              mode === "login"
                ? "bg-neutral-950 text-white"
                : "bg-white text-neutral-600 hover:text-neutral-950"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
              mode === "register"
                ? "bg-neutral-950 text-white"
                : "bg-white text-neutral-600 hover:text-neutral-950"
            }`}
          >
            Cadastro
          </button>
        </div>

        {error ? (
          <div className="mt-5 border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        ) : null}

        {info ? (
          <div className="mt-5 border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] p-3 text-xs text-[var(--color-accent)]">
            {info}
          </div>
        ) : null}

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                E-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Senha
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setError(null);
                }}
                className="text-xs text-neutral-500 underline underline-offset-4 hover:text-neutral-950"
              >
                Esqueci minha senha
              </button>
            </div>
            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              Entrar
            </Button>
          </form>
        ) : null}

        {mode === "register" ? (
          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Nome Completo
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                E-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Telefone (Opcional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Senha (mín. 6 caracteres)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              Criar Conta
            </Button>
          </form>
        ) : null}

        {mode === "forgot" ? (
          <form onSubmit={handleForgot} className="mt-6 space-y-4">
            <p className="text-xs leading-relaxed text-neutral-600">
              Informe o e-mail da sua conta para gerar um código de redefinição de senha.
            </p>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                E-mail cadastrado
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              Enviar Instruções
            </Button>
          </form>
        ) : null}

        {mode === "reset" ? (
          <form onSubmit={handleReset} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Token de Recuperação
              </label>
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                className="h-11 w-full border border-neutral-300 px-3.5 font-mono text-xs focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-600">
                Nova Senha
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full border border-neutral-300 px-3.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              Redefinir Senha
            </Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-20">
          <div className="h-96 animate-pulse bg-neutral-100" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
