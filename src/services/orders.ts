import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { CART_COOKIE_NAME } from "@/lib/auth";
import { createPaymentIntent } from "@/lib/payment";
import { calculateShippingCost } from "@/lib/shipping";
import { computeCouponDiscount } from "@/services/cart";
import type { PaymentMethod } from "@/types";

export interface CheckoutInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingZip: string;
  shippingStreet: string;
  shippingNumber: string;
  shippingComplement?: string | null;
  shippingNeighborhood: string;
  shippingCity: string;
  shippingState: string;
  shippingMethod: "STANDARD" | "EXPRESS";
  paymentMethod: PaymentMethod;
  notes?: string | null;
  saveAddress?: boolean;
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `S7N-${y}${m}${d}-${rand}`;
}

export async function createOrderFromCart(input: CheckoutInput, userId: string | null) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(CART_COOKIE_NAME)?.value ?? null;

  if (!userId && !sessionId) {
    throw new Error("Seu carrinho está vazio.");
  }

  const cart = await prisma.cart.findFirst({
    where: userId ? { userId } : { sessionId: sessionId! },
    include: {
      coupon: true,
      items: {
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

  if (!cart || cart.items.length === 0) {
    throw new Error("Seu carrinho está vazio.");
  }

  const createdOrder = await prisma.$transaction(async (tx) => {
    let subtotal = 0;
    const orderItemsData: Array<{
      productId: string;
      productName: string;
      productSlug: string;
      productImage: string | null;
      sku: string;
      size: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      inventoryId: string;
    }> = [];

    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new Error(`O produto ${item.product.name} não está mais disponível.`);
      }

      const sizeEntry = item.product.sizes.find((s) => s.size === item.size);
      if (!sizeEntry || !sizeEntry.inventory) {
        throw new Error(`Tamanho ${item.size} indisponível para ${item.product.name}.`);
      }

      const available = sizeEntry.inventory.quantity - sizeEntry.inventory.reserved;
      if (available < item.quantity) {
        throw new Error(
          `Estoque insuficiente para ${item.product.name} (${item.size}). Disponível: ${Math.max(0, available)}.`
        );
      }

      const unitPrice = Number(item.product.promoPrice ?? item.product.price);
      const totalPrice = Math.round(unitPrice * item.quantity * 100) / 100;
      subtotal = Math.round((subtotal + totalPrice) * 100) / 100;

      orderItemsData.push({
        productId: item.productId,
        productName: item.product.name,
        productSlug: item.product.slug,
        productImage: item.product.images[0]?.url ?? null,
        sku: item.product.sku,
        size: item.size,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        inventoryId: sizeEntry.inventory.id,
      });
    }

    let discount = 0;
    let couponId: string | null = null;
    let couponCode: string | null = null;

    if (cart.coupon) {
      const check = computeCouponDiscount(subtotal, {
        discountType: cart.coupon.discountType,
        discountValue: Number(cart.coupon.discountValue),
        minOrderValue:
          cart.coupon.minOrderValue !== null ? Number(cart.coupon.minOrderValue) : null,
        isActive: cart.coupon.isActive,
        expiresAt: cart.coupon.expiresAt,
        maxUses: cart.coupon.maxUses,
        usedCount: cart.coupon.usedCount,
      });
      if (check.valid) {
        discount = check.discount;
        couponId = cart.coupon.id;
        couponCode = cart.coupon.code;
      }
    }

    const shippingCost = calculateShippingCost(input.shippingMethod, subtotal);
    const total = Math.max(0, Math.round((subtotal - discount + shippingCost) * 100) / 100);

    // Decrement inventory atomically
    for (const oi of orderItemsData) {
      const updated = await tx.inventory.updateMany({
        where: {
          id: oi.inventoryId,
          quantity: { gte: oi.quantity },
        },
        data: {
          quantity: { decrement: oi.quantity },
        },
      });
      if (updated.count === 0) {
        throw new Error(`Estoque esgotado para ${oi.productName} (${oi.size}).`);
      }
    }

    // Upsert Customer
    const customer = await tx.customer.upsert({
      where: { email: input.customerEmail },
      update: {
        name: input.customerName,
        phone: input.customerPhone,
        userId: userId ?? undefined,
        totalOrders: { increment: 1 },
        totalSpent: { increment: total },
      },
      create: {
        userId,
        name: input.customerName,
        email: input.customerEmail,
        phone: input.customerPhone,
        totalOrders: 1,
        totalSpent: total,
      },
    });

    let addressId: string | null = null;
    if (userId && input.saveAddress) {
      const savedAddress = await tx.address.create({
        data: {
          userId,
          customerId: customer.id,
          label: "Entrega",
          recipientName: input.customerName,
          phone: input.customerPhone,
          zipCode: input.shippingZip,
          street: input.shippingStreet,
          number: input.shippingNumber,
          complement: input.shippingComplement ?? null,
          neighborhood: input.shippingNeighborhood,
          city: input.shippingCity,
          state: input.shippingState,
        },
      });
      addressId = savedAddress.id;
    }

    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        customerId: customer.id,
        addressId,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        shippingZip: input.shippingZip,
        shippingStreet: input.shippingStreet,
        shippingNumber: input.shippingNumber,
        shippingComplement: input.shippingComplement ?? null,
        shippingNeighborhood: input.shippingNeighborhood,
        shippingCity: input.shippingCity,
        shippingState: input.shippingState,
        shippingMethod: input.shippingMethod,
        shippingCost,
        subtotal,
        discount,
        total,
        paymentMethod: input.paymentMethod,
        paymentStatus: "PENDING",
        status: "PENDING_PAYMENT",
        couponId,
        couponCode,
        notes: input.notes ?? null,
        items: {
          create: orderItemsData.map(({ inventoryId: _inv, ...rest }) => rest),
        },
      },
      include: {
        items: true,
      },
    });

    if (couponId) {
      await tx.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({
      where: { id: cart.id },
      data: { couponId: null },
    });

    return order;
  });

  const payment = await createPaymentIntent({
    orderId: createdOrder.id,
    orderNumber: createdOrder.orderNumber,
    amount: Number(createdOrder.total),
    method: input.paymentMethod,
    customerEmail: input.customerEmail,
    customerName: input.customerName,
  });

  const finalOrder = await prisma.order.update({
    where: { id: createdOrder.id },
    data: {
      paymentProvider: payment.provider,
      paymentExternalId: payment.externalId,
    },
    include: {
      items: true,
    },
  });

  return {
    order: {
      id: finalOrder.id,
      orderNumber: finalOrder.orderNumber,
      status: finalOrder.status,
      subtotal: Number(finalOrder.subtotal),
      discount: Number(finalOrder.discount),
      shippingCost: Number(finalOrder.shippingCost),
      total: Number(finalOrder.total),
      paymentMethod: finalOrder.paymentMethod,
      paymentProvider: finalOrder.paymentProvider,
      paymentExternalId: finalOrder.paymentExternalId,
      createdAt: finalOrder.createdAt.toISOString(),
      items: finalOrder.items.map((i) => ({
        ...i,
        unitPrice: Number(i.unitPrice),
        totalPrice: Number(i.totalPrice),
      })),
    },
    payment,
  };
}
