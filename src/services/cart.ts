import { cookies } from "next/headers";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { CART_COOKIE_NAME, getSessionUser } from "@/lib/auth";
import type { AppliedCouponDTO, CartItemDTO, CartStateDTO } from "@/types";

export const EMPTY_CART: CartStateDTO = {
  items: [],
  coupon: null,
  subtotal: 0,
  discount: 0,
  total: 0,
  itemCount: 0,
};

async function getCartIdentifier(createIfMissing: boolean) {
  const user = await getSessionUser();
  if (user) {
    return { userId: user.id, sessionId: null as string | null };
  }

  const cookieStore = await cookies();
  let sessionId = cookieStore.get(CART_COOKIE_NAME)?.value ?? null;

  if (!sessionId && createIfMissing) {
    sessionId = crypto.randomUUID();
    cookieStore.set(CART_COOKIE_NAME, sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return { userId: null as string | null, sessionId };
}

async function findOrCreateCart(createIfMissing: boolean) {
  const { userId, sessionId } = await getCartIdentifier(createIfMissing);
  if (!userId && !sessionId) return null;

  const existing = await prisma.cart.findFirst({
    where: userId ? { userId } : { sessionId: sessionId! },
  });

  if (existing) return existing;
  if (!createIfMissing) return null;

  return prisma.cart.create({
    data: userId ? { userId } : { sessionId: sessionId! },
  });
}

export function computeCouponDiscount(
  subtotal: number,
  coupon: {
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    minOrderValue: number | null;
    isActive: boolean;
    expiresAt: Date | null;
    maxUses: number | null;
    usedCount: number;
  } | null
): { discount: number; valid: boolean } {
  if (!coupon || !coupon.isActive) return { discount: 0, valid: false };
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return { discount: 0, valid: false };
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { discount: 0, valid: false };
  }
  if (coupon.minOrderValue !== null && subtotal < coupon.minOrderValue) {
    return { discount: 0, valid: false };
  }

  const rawDiscount =
    coupon.discountType === "PERCENTAGE"
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue;

  const discount = Math.min(subtotal, Math.round(rawDiscount * 100) / 100);
  return { discount, valid: true };
}

export async function getCartState(): Promise<CartStateDTO> {
  const cart = await findOrCreateCart(false);
  if (!cart) return EMPTY_CART;

  const fullCart = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      coupon: true,
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          product: {
            include: {
              images: {
                orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                take: 1,
              },
              sizes: {
                include: { inventory: true },
              },
            },
          },
        },
      },
    },
  });

  if (!fullCart) return EMPTY_CART;

  const items: CartItemDTO[] = [];
  for (const item of fullCart.items) {
    if (!item.product.isActive) continue;
    const sizeRecord = item.product.sizes.find((s) => s.size === item.size);
    const maxStock = sizeRecord
      ? Math.max(0, (sizeRecord.inventory?.quantity ?? 0) - (sizeRecord.inventory?.reserved ?? 0))
      : 0;
    const unitPrice = Number(item.product.promoPrice ?? item.product.price);
    const originalPrice = Number(item.product.price);

    items.push({
      id: item.id,
      productId: item.productId,
      slug: item.product.slug,
      name: item.product.name,
      image: item.product.images[0]?.url ?? null,
      size: item.size,
      color: item.color || (item.product.colors[0] ?? "Preto"),
      quantity: item.quantity,
      unitPrice,
      originalPrice,
      maxStock,
    });
  }

  const subtotal = Math.round(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) * 100
  ) / 100;

  let appliedCoupon: AppliedCouponDTO | null = null;
  let discount = 0;

  if (fullCart.coupon) {
    const check = computeCouponDiscount(subtotal, {
      discountType: fullCart.coupon.discountType,
      discountValue: Number(fullCart.coupon.discountValue),
      minOrderValue: fullCart.coupon.minOrderValue !== null ? Number(fullCart.coupon.minOrderValue) : null,
      isActive: fullCart.coupon.isActive,
      expiresAt: fullCart.coupon.expiresAt,
      maxUses: fullCart.coupon.maxUses,
      usedCount: fullCart.coupon.usedCount,
    });

    if (check.valid) {
      discount = check.discount;
      appliedCoupon = {
        id: fullCart.coupon.id,
        code: fullCart.coupon.code,
        discountType: fullCart.coupon.discountType,
        discountValue: Number(fullCart.coupon.discountValue),
      };
    }
  }

  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return {
    items,
    coupon: appliedCoupon,
    subtotal,
    discount,
    total,
    itemCount,
  };
}

export async function addToCart(
  productId: string,
  size: string,
  quantity: number,
  color = ""
) {
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
    include: {
      sizes: {
        where: { size },
        include: { inventory: true },
      },
    },
  });

  if (!product) {
    throw new Error("Produto não encontrado ou indisponível.");
  }

  const normalizedColor = color.trim() || product.colors[0] || "Preto";

  const sizeEntry = product.sizes[0];
  if (!sizeEntry) {
    throw new Error("Tamanho selecionado indisponível.");
  }

  const available = Math.max(
    0,
    (sizeEntry.inventory?.quantity ?? 0) - (sizeEntry.inventory?.reserved ?? 0)
  );
  if (available <= 0) {
    throw new Error("Produto esgotado neste tamanho.");
  }

  const cart = await findOrCreateCart(true);
  if (!cart) {
    throw new Error("Não foi possível inicializar o carrinho.");
  }

  const existingItem = await prisma.cartItem.findUnique({
    where: {
      cartId_productId_size_color: {
        cartId: cart.id,
        productId,
        size,
        color: normalizedColor,
      },
    },
  });

  const nextQty = (existingItem?.quantity ?? 0) + quantity;
  if (nextQty > available) {
    throw new Error(`Estoque disponível para o tamanho ${size}: ${available} unidade(s).`);
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: nextQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        size,
        color: normalizedColor,
        quantity: nextQty,
      },
    });
  }

  return getCartState();
}

export async function updateCartItemQuantity(itemId: string, quantity: number) {
  const cart = await findOrCreateCart(false);
  if (!cart) throw new Error("Carrinho não encontrado.");

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: {
      product: {
        include: {
          sizes: {
            include: { inventory: true },
          },
        },
      },
    },
  });

  if (!item) throw new Error("Item não encontrado no carrinho.");

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
    return getCartState();
  }

  const sizeEntry = item.product.sizes.find((s) => s.size === item.size);
  const available = sizeEntry
    ? Math.max(0, (sizeEntry.inventory?.quantity ?? 0) - (sizeEntry.inventory?.reserved ?? 0))
    : 0;

  if (quantity > available) {
    throw new Error(`Estoque disponível para ${item.product.name} (${item.size}): ${available} unidade(s).`);
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
  });

  return getCartState();
}

export async function removeCartItem(itemId: string) {
  const cart = await findOrCreateCart(false);
  if (!cart) return EMPTY_CART;

  await prisma.cartItem.deleteMany({
    where: { id: itemId, cartId: cart.id },
  });

  return getCartState();
}

export async function applyCouponToCart(code: string) {
  const cart = await findOrCreateCart(true);
  if (!cart) throw new Error("Carrinho não encontrado.");

  const coupon = await prisma.coupon.findUnique({
    where: { code: code.toUpperCase().trim() },
  });

  if (!coupon || !coupon.isActive) {
    throw new Error("Cupom inválido ou inativo.");
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    throw new Error("Este cupom expirou.");
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    throw new Error("Este cupom atingiu o limite de utilizações.");
  }

  const currentState = await getCartState();
  if (coupon.minOrderValue !== null && currentState.subtotal < Number(coupon.minOrderValue)) {
    throw new Error(
      `Pedido mínimo para este cupom: R$ ${Number(coupon.minOrderValue).toFixed(2).replace(".", ",")}.`
    );
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponId: coupon.id },
  });

  return getCartState();
}

export async function removeCouponFromCart() {
  const cart = await findOrCreateCart(false);
  if (!cart) return EMPTY_CART;

  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponId: null },
  });

  return getCartState();
}

export async function mergeGuestCartToUser(userId: string) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(CART_COOKIE_NAME)?.value;
  if (!sessionId) return;

  const guestCart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: true },
  });

  if (!guestCart || guestCart.items.length === 0) return;

  const userCart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: true },
  });

  if (!userCart) {
    await prisma.cart.update({
      where: { id: guestCart.id },
      data: { userId, sessionId: null },
    });
    cookieStore.delete(CART_COOKIE_NAME);
    return;
  }

  for (const guestItem of guestCart.items) {
    const existing = userCart.items.find(
      (i) =>
        i.productId === guestItem.productId &&
        i.size === guestItem.size &&
        i.color === guestItem.color
    );
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + guestItem.quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: userCart.id,
          productId: guestItem.productId,
          size: guestItem.size,
          color: guestItem.color,
          quantity: guestItem.quantity,
        },
      });
    }
  }

  if (!userCart.couponId && guestCart.couponId) {
    await prisma.cart.update({
      where: { id: userCart.id },
      data: { couponId: guestCart.couponId },
    });
  }

  await prisma.cart.delete({ where: { id: guestCart.id } });
  cookieStore.delete(CART_COOKIE_NAME);
}
