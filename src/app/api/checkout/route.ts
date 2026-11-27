import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validators";
import { createOrderFromCart } from "@/services/orders";

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Preencha todos os campos obrigatórios." },
        { status: 400 }
      );
    }

    const result = await createOrderFromCart(parsed.data, user?.id ?? null);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao finalizar pedido.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
