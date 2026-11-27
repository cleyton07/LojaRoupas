import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
        ERRO 404
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-[0.14em] text-neutral-950">
        Página não encontrada
      </h1>
      <p className="mt-3 text-sm text-neutral-600">
        O endereço acessado não existe ou o produto foi removido do catálogo.
      </p>
      <Link
        href="/shop"
        className="mt-8 inline-flex h-11 items-center bg-neutral-950 px-8 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
      >
        Voltar para a Loja
      </Link>
    </div>
  );
}
