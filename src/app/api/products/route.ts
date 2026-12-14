import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productInputSchema } from "@/lib/validators";
import { getCatalogProducts, serializeProduct } from "@/services/products";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const category = sp.get("category") ?? undefined;
    const size = sp.get("size") ?? undefined;
    const color = sp.get("color") ?? undefined;
    const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
    const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
    const sort = (sp.get("sort") as "newest" | "price_asc" | "price_desc" | "best_sellers" | null) ?? "newest";
    const q = sp.get("q") ?? undefined;
    const featured = sp.get("featured") === "true" ? true : undefined;
    const bestSeller = sp.get("bestSeller") === "true" ? true : undefined;
    const page = sp.get("page") ? Number(sp.get("page")) : 1;
    const limit = sp.get("limit") ? Number(sp.get("limit")) : 12;
    const includeInactive = sp.get("includeInactive") === "true";

    if (includeInactive) {
      await requireAdmin();
    }

    const result = await getCatalogProducts({
      category,
      size,
      color,
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      sort,
      q,
      featured,
      bestSeller,
      page: Number.isFinite(page) ? page : 1,
      limit: Number.isFinite(limit) ? limit : 12,
      includeInactive,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Erro ao listar produtos." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados do produto inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const product = await prisma.product.create({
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

    return NextResponse.json({ product: serializeProduct(product) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Erro ao criar produto. Verifique se slug ou SKU já existem." }, { status: 500 });
  }
}
