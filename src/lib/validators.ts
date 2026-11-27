import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Informe um e-mail válido.").transform((v) => v.toLowerCase().trim()),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres."),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Informe seu nome completo.").max(100),
  email: z.string().email("Informe um e-mail válido.").transform((v) => v.toLowerCase().trim()),
  phone: z.string().optional().nullable(),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Informe um e-mail válido.").transform((v) => v.toLowerCase().trim()),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Token inválido."),
  password: z.string().min(6, "A nova senha deve ter no mínimo 6 caracteres."),
});

export const addressSchema = z.object({
  label: z.string().max(40).optional().nullable(),
  recipientName: z.string().min(2, "Informe o nome do destinatário."),
  phone: z.string().optional().nullable(),
  zipCode: z.string().min(8, "CEP inválido.").max(9),
  street: z.string().min(2, "Informe a rua/avenida."),
  number: z.string().min(1, "Informe o número."),
  complement: z.string().optional().nullable(),
  neighborhood: z.string().min(2, "Informe o bairro."),
  city: z.string().min(2, "Informe a cidade."),
  state: z.string().length(2, "UF deve ter 2 letras.").transform((v) => v.toUpperCase()),
  isDefault: z.boolean().optional(),
});

export const cartAddSchema = z.object({
  productId: z.string().min(1),
  size: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const cartUpdateSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0).max(20),
});

export const couponApplySchema = z.object({
  code: z.string().min(2).max(40).transform((v) => v.toUpperCase().trim()),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2, "Informe seu nome completo."),
  customerEmail: z.string().email("Informe um e-mail válido.").transform((v) => v.toLowerCase().trim()),
  customerPhone: z.string().min(8, "Informe um telefone válido."),
  shippingZip: z.string().min(8, "CEP inválido."),
  shippingStreet: z.string().min(2, "Informe o endereço."),
  shippingNumber: z.string().min(1, "Informe o número."),
  shippingComplement: z.string().optional().nullable(),
  shippingNeighborhood: z.string().min(2, "Informe o bairro."),
  shippingCity: z.string().min(2, "Informe a cidade."),
  shippingState: z.string().length(2, "Informe a UF com 2 letras.").transform((v) => v.toUpperCase()),
  shippingMethod: z.enum(["STANDARD", "EXPRESS"]),
  paymentMethod: z.enum(["PIX", "CREDIT_CARD", "BOLETO"]),
  notes: z.string().max(400).optional().nullable(),
  saveAddress: z.boolean().optional(),
});

export const productInputSchema = z.object({
  name: z.string().min(2, "Nome obrigatório."),
  slug: z.string().min(2, "Slug obrigatório."),
  sku: z.string().min(2, "SKU obrigatório."),
  description: z.string().min(10, "Descrição obrigatória."),
  fabricInfo: z.string().optional().nullable(),
  fitInfo: z.string().optional().nullable(),
  price: z.number().positive("Preço deve ser positivo."),
  promoPrice: z.number().positive().optional().nullable(),
  categoryId: z.string().min(1, "Categoria obrigatória."),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  dropTag: z.string().optional().nullable(),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt: z.string().optional().nullable(),
        isPrimary: z.boolean().default(false),
      })
    )
    .min(1, "Adicione ao menos uma imagem."),
  sizes: z
    .array(
      z.object({
        size: z.string().min(1),
        stock: z.number().int().min(0),
      })
    )
    .min(1, "Adicione ao menos um tamanho."),
});

export const categoryInputSchema = z.object({
  name: z.string().min(2, "Nome obrigatório."),
  slug: z.string().min(2, "Slug obrigatório."),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const couponInputSchema = z.object({
  code: z.string().min(2, "Código obrigatório.").transform((v) => v.toUpperCase().trim()),
  description: z.string().optional().nullable(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.number().positive("Valor do desconto deve ser positivo."),
  minOrderValue: z.number().positive().optional().nullable(),
  maxUses: z.number().int().positive().optional().nullable(),
  expiresAt: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "PENDING_PAYMENT",
    "PAYMENT_APPROVED",
    "PREPARING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ]),
});

export const newsletterSchema = z.object({
  email: z.string().email("Informe um e-mail válido.").transform((v) => v.toLowerCase().trim()),
});
