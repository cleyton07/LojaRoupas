import { NextRequest, NextResponse } from "next/server";
import { cartAddSchema, cartUpdateSchema } from "@/lib/validators";
import {
  addToCart,
  getCartState,
  removeCartItem,
  updateCartItemQuantity,
} from "@/services/cart";

export async function GET() {
  try {
    const cart = await getCartState();
    return NextResponse.json({ cart });
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return NextResponse.json({ error: "Erro ao carregar carrinho." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = cartAddSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const cart = await addToCart(
      parsed.data.productId,
      parsed.data.size,
      parsed.data.quantity,
      parsed.data.color
    );
    return NextResponse.json({ cart });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao adicionar item.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = cartUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const cart = await updateCartItemQuantity(parsed.data.itemId, parsed.data.quantity);
    return NextResponse.json({ cart });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao atualizar item.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const itemId = request.nextUrl.searchParams.get("itemId");
    if (!itemId) {
      return NextResponse.json({ error: "itemId obrigatório." }, { status: 400 });
    }
    const cart = await removeCartItem(itemId);
    return NextResponse.json({ cart });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao remover item.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
