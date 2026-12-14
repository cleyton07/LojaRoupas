import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productInputSchema } from "@/lib/validators";
import { serializeProduct } from "@/services/products";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        sizes: { orderBy: { sortOrder: "asc" }, include: { inventory: true } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    }

    return NextResponse.json({ product: serializeProduct(product) });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json({ error: "Erro ao buscar produto." }, { status: 500 });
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

    // Support quick toggle (isActive / isFeatured / isBestSeller)
    if (typeof body.isActive === "boolean" && Object.keys(body).length === 1) {
      const updated = await prisma.product.update({
        where: { id },
        data: { isActive: body.isActive },
      });
      return NextResponse.json({ product: updated });
    }

    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const updatedProduct = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productSize.deleteMany({ where: { productId: id } });

      return tx.product.update({
        where: { id },
        data: {
          name: data.name,
          slug: data.slug,
          sku: data.sku,
          description: data.description,
          fabricInfo: data.fabricInfo ?? null,
          fitInfo: data.fitInfo ?? null,
          price: data.price,
          promoPrice: data.promoPrice ?? null,
          categoryId: data.categoryId,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          isBestSeller: data.isBestSeller,
          dropTag: data.dropTag ?? null,
          colors: data.colors,
          images: {
            create: data.images.map((img, idx) => ({
              url: img.url,
              alt: img.alt ?? data.name,
              sortOrder: idx,
              isPrimary: img.isPrimary || idx === 0,
            })),
          },
          sizes: {
            create: data.sizes.map((s, idx) => ({
              size: s.size,
              sortOrder: idx,
              inventory: {
                create: {
                  quantity: s.stock,
                  reserved: 0,
                },
              },
            })),
          },
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
          sizes: { orderBy: { sortOrder: "asc" }, include: { inventory: true } },
        },
      });
    });

    return NextResponse.json({ product: serializeProduct(updatedProduct) });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Erro ao atualizar produto." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;

    const orderRefs = await prisma.orderItem.count({ where: { productId: id } });
    if (orderRefs > 0) {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        ok: true,
        deactivated: true,
        message: "Produto vinculado a pedidos existentes foi desativado.",
      });
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ error: "Erro ao excluir produto." }, { status: 500 });
  }
}
