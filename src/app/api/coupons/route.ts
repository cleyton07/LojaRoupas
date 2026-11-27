import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { couponInputSchema } from "@/lib/validators";

export async function GET() {
  try {
    await requireAdmin();
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      coupons: coupons.map((c) => ({
        ...c,
        discountValue: Number(c.discountValue),
        minOrderValue: c.minOrderValue !== null ? Number(c.minOrderValue) : null,
      })),
    });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("GET /api/coupons error:", error);
    return NextResponse.json({ error: "Erro ao listar cupons." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = couponInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados do cupom inválidos." },
        { status: 400 }
      );
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: parsed.data.code,
        description: parsed.data.description ?? null,
        discountType: parsed.data.discountType,
        discountValue: parsed.data.discountValue,
        minOrderValue: parsed.data.minOrderValue ?? null,
        maxUses: parsed.data.maxUses ?? null,
        expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
        isActive: parsed.data.isActive,
      },
    });

    return NextResponse.json(
      {
        coupon: {
          ...coupon,
          discountValue: Number(coupon.discountValue),
          minOrderValue: coupon.minOrderValue !== null ? Number(coupon.minOrderValue) : null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("POST /api/coupons error:", error);
    return NextResponse.json({ error: "Erro ao criar cupom. Código pode já existir." }, { status: 500 });
  }
}
