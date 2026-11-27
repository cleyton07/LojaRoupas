import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, requireAdmin } from "@/lib/auth";
import { orderStatusUpdateSchema } from "@/lib/validators";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { id } = await context.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }

    if (user.role !== "ADMIN" && order.userId !== user.id) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }

    return NextResponse.json({
      order: {
        ...order,
        subtotal: Number(order.subtotal),
        discount: Number(order.discount),
        shippingCost: Number(order.shippingCost),
        total: Number(order.total),
        items: order.items.map((i) => ({
          ...i,
          unitPrice: Number(i.unitPrice),
          totalPrice: Number(i.totalPrice),
        })),
      },
    });
  } catch (error) {
    console.error("GET /api/orders/[id] error:", error);
    return NextResponse.json({ error: "Erro ao carregar pedido." }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = orderStatusUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Status inválido." }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }

    const nextStatus = parsed.data.status;

    const updated = await prisma.$transaction(async (tx) => {
      // Restore inventory if cancelling a previously active order
      if (nextStatus === "CANCELLED" && existing.status !== "CANCELLED") {
        for (const item of existing.items) {
          const productSize = await tx.productSize.findUnique({
            where: {
              productId_size: {
                productId: item.productId,
                size: item.size,
              },
            },
          });
          if (productSize) {
            await tx.inventory.updateMany({
              where: { productSizeId: productSize.id },
              data: { quantity: { increment: item.quantity } },
            });
          }
        }
      }

      const paymentStatus =
        nextStatus === "PAYMENT_APPROVED" ||
        nextStatus === "PREPARING" ||
        nextStatus === "SHIPPED" ||
        nextStatus === "DELIVERED"
          ? "APPROVED"
          : nextStatus === "CANCELLED"
            ? "CANCELLED"
            : "PENDING";

      return tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          paymentStatus,
        },
      });
    });

    return NextResponse.json({ order: updated });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json({ error: "Erro ao atualizar status do pedido." }, { status: 500 });
  }
}
