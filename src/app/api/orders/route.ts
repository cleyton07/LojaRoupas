import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, requireAdmin } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const scope = request.nextUrl.searchParams.get("scope");

    if (scope === "admin") {
      await requireAdmin();
      const orders = await prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          items: true,
          customer: { select: { id: true, name: true, email: true, phone: true } },
        },
      });

      return NextResponse.json({
        orders: orders.map((o) => ({
          ...o,
          subtotal: Number(o.subtotal),
          discount: Number(o.discount),
          shippingCost: Number(o.shippingCost),
          total: Number(o.total),
          items: o.items.map((i) => ({
            ...i,
            unitPrice: Number(i.unitPrice),
            totalPrice: Number(i.totalPrice),
          })),
        })),
      });
    }

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        subtotal: Number(o.subtotal),
        discount: Number(o.discount),
        shippingCost: Number(o.shippingCost),
        total: Number(o.total),
        items: o.items.map((i) => ({
          ...i,
          unitPrice: Number(i.unitPrice),
          totalPrice: Number(i.totalPrice),
        })),
      })),
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: "Erro ao listar pedidos." }, { status: 500 });
  }
}
