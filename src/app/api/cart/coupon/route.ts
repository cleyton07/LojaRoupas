import { NextRequest, NextResponse } from "next/server";
import { couponApplySchema } from "@/lib/validators";
import { applyCouponToCart, removeCouponFromCart } from "@/services/cart";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = couponApplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Informe um código de cupom válido." }, { status: 400 });
    }

    const cart = await applyCouponToCart(parsed.data.code);
    return NextResponse.json({ cart });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cupom inválido.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE() {
  try {
    const cart = await removeCouponFromCart();
    return NextResponse.json({ cart });
  } catch (error) {
    console.error("DELETE /api/cart/coupon error:", error);
    return NextResponse.json({ error: "Erro ao remover cupom." }, { status: 500 });
  }
}
