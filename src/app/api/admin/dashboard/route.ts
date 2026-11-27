import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();

    const [
      totalOrders,
      activeOrdersAgg,
      totalProducts,
      totalCustomers,
      inventoryAgg,
      recentOrders,
      lowStockSizes,
      customers,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { total: true },
        _count: { id: true },
      }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.customer.count(),
      prisma.inventory.aggregate({ _sum: { quantity: true } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { items: true },
      }),
      prisma.inventory.findMany({
        where: { quantity: { lte: 10 } },
        orderBy: { quantity: "asc" },
        take: 8,
        include: {
          productSize: {
            include: {
              product: { select: { id: true, name: true, sku: true, slug: true } },
            },
          },
        },
      }),
      prisma.customer.findMany({
        orderBy: { totalSpent: "desc" },
      }),
    ]);

    return NextResponse.json({
      metrics: {
        totalRevenue: Number(activeOrdersAgg._sum.total ?? 0),
        validSalesCount: activeOrdersAgg._count.id,
        totalOrders,
        activeProducts: totalProducts,
        totalStockUnits: inventoryAgg._sum.quantity ?? 0,
        totalCustomers,
      },
      recentOrders: recentOrders.map((o) => ({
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
      lowStock: lowStockSizes.map((inv) => ({
        id: inv.id,
        quantity: inv.quantity,
        size: inv.productSize.size,
        product: inv.productSize.product,
      })),
      customers: customers.map((c) => ({
        ...c,
        totalSpent: Number(c.totalSpent),
      })),
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("GET /api/admin/dashboard error:", error);
    return NextResponse.json({ error: "Erro ao carregar dashboard." }, { status: 500 });
  }
}
