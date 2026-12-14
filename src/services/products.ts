import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { CategoryDTO, ProductDTO } from "@/types";

const productInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  images: {
    orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }],
  },
  sizes: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      inventory: true,
    },
  },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

export function serializeProduct(p: ProductWithRelations): ProductDTO {
  const sizes = p.sizes.map((s) => ({
    id: s.id,
    size: s.size,
    sortOrder: s.sortOrder,
    stock: Math.max(0, (s.inventory?.quantity ?? 0) - (s.inventory?.reserved ?? 0)),
  }));

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    description: p.description,
    fabricInfo: p.fabricInfo,
    fitInfo: p.fitInfo,
    price: Number(p.price),
    promoPrice: p.promoPrice !== null ? Number(p.promoPrice) : null,
    categoryId: p.categoryId,
    category: p.category,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    dropTag: p.dropTag,
    colors: p.colors.length > 0 ? p.colors : ["Preto"],
    images: p.images.map((img) => ({
      id: img.id,
      url: img.url,
      alt: img.alt,
      sortOrder: img.sortOrder,
      isPrimary: img.isPrimary,
    })),
    sizes,
    totalStock: sizes.reduce((sum, s) => sum + s.stock, 0),
    createdAt: p.createdAt.toISOString(),
  };
}

export interface CatalogQueryParams {
  category?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "best_sellers";
  q?: string;
  featured?: boolean;
  bestSeller?: boolean;
  dropTag?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export async function getCatalogProducts(params: CatalogQueryParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 12));
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};

  if (!params.includeInactive) {
    where.isActive = true;
  }

  if (params.category) {
    where.category = { slug: params.category };
  }

  if (params.featured !== undefined) {
    where.isFeatured = params.featured;
  }

  if (params.bestSeller !== undefined) {
    where.isBestSeller = params.bestSeller;
  }

  if (params.dropTag) {
    where.dropTag = params.dropTag;
  }

  if (params.color) {
    where.colors = {
      has: params.color,
    };
  }

  if (params.size) {
    where.sizes = {
      some: {
        size: params.size,
        inventory: {
          quantity: { gt: 0 },
        },
      },
    };
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const priceFilter: Prisma.DecimalFilter = {};
    if (params.minPrice !== undefined) priceFilter.gte = params.minPrice;
    if (params.maxPrice !== undefined) priceFilter.lte = params.maxPrice;
    where.price = priceFilter;
  }

  if (params.q && params.q.trim().length > 0) {
    const term = params.q.trim();
    where.OR = [
      { name: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
      { sku: { contains: term, mode: "insensitive" } },
      { category: { name: { contains: term, mode: "insensitive" } } },
    ];
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ createdAt: "desc" }];
  switch (params.sort) {
    case "price_asc":
      orderBy = [{ price: "asc" }];
      break;
    case "price_desc":
      orderBy = [{ price: "desc" }];
      break;
    case "best_sellers":
      orderBy = [{ isBestSeller: "desc" }, { createdAt: "desc" }];
      break;
    case "newest":
    default:
      orderBy = [{ createdAt: "desc" }];
      break;
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products: items.map(serializeProduct),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: productInclude,
  });

  if (!product) return null;

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
      OR: [{ categoryId: product.categoryId }, { isFeatured: true }],
    },
    include: productInclude,
    orderBy: [{ categoryId: "asc" }, { createdAt: "desc" }],
    take: 4,
  });

  return {
    product: serializeProduct(product),
    relatedProducts: related.map(serializeProduct),
  };
}

export async function getCategories(includeInactive = false): Promise<CategoryDTO[]> {
  const categories = await prisma.category.findMany({
    where: includeInactive ? undefined : { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });

  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    _count: c._count,
  }));
}
