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
  color: z.string().max(40).optional().default(""),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const cartUpdateSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(0).max(20),
});

export const couponApplySchema = z.object({
  code: z.string().min(2).max(40).transform((v) => v.toUpperCase().trim()),
});

export const checkoutSchema = z
  .object({
    customerName: z.string().min(2, "Informe seu nome completo."),
    customerEmail: z
      .string()
      .email("Informe um e-mail válido.")
      .transform((v) => v.toLowerCase().trim()),
    customerPhone: z.string().min(8, "Informe um telefone / WhatsApp válido."),
    shippingZip: z.string().optional().default(""),
    shippingStreet: z.string().optional().default(""),
    shippingNumber: z.string().optional().default(""),
    shippingComplement: z.string().optional().nullable(),
    shippingNeighborhood: z.string().optional().default(""),
    shippingCity: z.string().optional().default(""),
    shippingState: z.string().optional().default(""),
    shippingMethod: z.enum(["STANDARD", "EXPRESS", "PICKUP"]),
    paymentMethod: z.enum(["WHATSAPP", "PIX", "CREDIT_CARD", "BOLETO"]).default("WHATSAPP"),
    notes: z.string().max(400).optional().nullable(),
    saveAddress: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.shippingMethod !== "PICKUP") {
      if (data.shippingZip.replace(/\D/g, "").length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shippingZip"],
          message: "Informe um CEP válido com 8 dígitos.",
        });
      }
      if (data.shippingStreet.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shippingStreet"],
          message: "Informe a rua ou avenida.",
        });
      }
      if (data.shippingNumber.trim().length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shippingNumber"],
          message: "Informe o número.",
        });
      }
      if (data.shippingNeighborhood.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shippingNeighborhood"],
          message: "Informe o bairro.",
        });
      }
      if (data.shippingCity.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shippingCity"],
          message: "Informe a cidade.",
        });
      }
      if (data.shippingState.trim().length !== 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shippingState"],
          message: "Informe a UF com 2 letras.",
        });
      }
    }
  });

export const productInputSchema = z.object({
  name: z.string().min(2, "Nome obrigatório."),
  slug: z.string().min(2, "Slug obrigatório."),
  sku: z.string().min(2, "SKU obrigatório."),
  description: z.string().min(10, "Descrição obrigatória (mín. 10 caracteres)."),
  fabricInfo: z.string().optional().nullable(),
  fitInfo: z.string().optional().nullable(),
  price: z.number().positive("Preço deve ser positivo."),
  promoPrice: z.number().positive().optional().nullable(),
  categoryId: z.string().min(1, "Categoria obrigatória."),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  dropTag: z.string().optional().nullable(),
  colors: z.array(z.string().min(1)).min(1, "Informe ao menos uma cor.").default(["Preto"]),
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

export const storeSettingsSchema = z.object({
  storeName: z.string().min(2, "Nome da loja obrigatório.").max(60),
  whatsappNumber: z
    .string()
    .min(10, "Informe o WhatsApp com DDI e DDD (ex: 5511999990000).")
    .transform((v) => v.replace(/\D/g, "")),
  contactEmail: z.string().email("E-mail de contato inválido."),
  instagramHandle: z.string().min(2, "Informe o @ do Instagram.").max(60),
  pickupAddress: z.string().min(5, "Informe o endereço para retirada.").max(200),
  announcementText: z.string().min(2, "Informe o texto da barra superior.").max(200),
  freeShippingThreshold: z.number().min(0),
  standardShippingCost: z.number().min(0),
  expressShippingCost: z.number().min(0),
});
