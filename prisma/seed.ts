import { PrismaClient, UserRole, DiscountType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * LOCAL PRODUCT & CAMPAIGN IMAGE PATHS
 * Replace these files in /public/images/ with your official brand photography
 * when ready for production launch.
 */
const IMAGE_PATHS = {
  oversizedBlack: "/images/sev7n-oversized-black.jpg",
  oversizedWhite: "/images/sev7n-oversized-white.jpg",
  essentialTee: "/images/sev7n-essential-tee.svg",
  cargoBlack: "/images/sev7n-cargo-black.jpg",
  urbanShorts: "/images/sev7n-urban-shorts.jpg",
  hoodie: "/images/sev7n-hoodie.svg",
  cap: "/images/sev7n-cap.jpg",
  campaignLookbook: "/images/drop01-campaign.jpg",
};

async function main() {
  console.log("Seeding SEV7N database...");

  // 1. Admin and demo customer users
  const adminPasswordHash = await bcrypt.hash("Sev7n@Admin2026", 12);
  const customerPasswordHash = await bcrypt.hash("Sev7n@Cliente2026", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@sev7n.com.br" },
    update: {},
    create: {
      email: "admin@sev7n.com.br",
      name: "SEV7N Studio Admin",
      phone: "(11) 99999-0000",
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  const demoCustomerUser = await prisma.user.upsert({
    where: { email: "lucas.mendes@sev7n.com.br" },
    update: {},
    create: {
      email: "lucas.mendes@sev7n.com.br",
      name: "Lucas Mendes",
      phone: "(11) 98765-4321",
      passwordHash: customerPasswordHash,
      role: UserRole.CUSTOMER,
    },
  });

  const demoCustomer = await prisma.customer.upsert({
    where: { email: demoCustomerUser.email },
    update: { userId: demoCustomerUser.id },
    create: {
      userId: demoCustomerUser.id,
      name: demoCustomerUser.name,
      email: demoCustomerUser.email,
      phone: demoCustomerUser.phone,
    },
  });

  const existingAddress = await prisma.address.findFirst({
    where: { userId: demoCustomerUser.id },
  });
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        userId: demoCustomerUser.id,
        customerId: demoCustomer.id,
        label: "Residencial",
        recipientName: "Lucas Mendes",
        phone: "(11) 98765-4321",
        zipCode: "01415-001",
        street: "Rua Bela Cintra",
        number: "1240",
        complement: "Apto 82",
        neighborhood: "Consolação",
        city: "São Paulo",
        state: "SP",
        isDefault: true,
      },
    });
  }

  // 2. Categories required by specification
  const categoriesData = [
    {
      name: "Camisetas",
      slug: "camisetas",
      description: "Cortes essenciais em algodão de alta gramatura.",
      sortOrder: 1,
    },
    {
      name: "Oversized",
      slug: "oversized",
      description: "Modelagem ampla boxy com ombros deslocados e caimento estruturado.",
      sortOrder: 2,
    },
    {
      name: "Bermudas",
      slug: "bermudas",
      description: "Conforto arquitetônico em moletom pesado e sarja.",
      sortOrder: 3,
    },
    {
      name: "Calças",
      slug: "calcas",
      description: "Silhueta ampla utilitária com acabamento premium.",
      sortOrder: 4,
    },
    {
      name: "Moletons",
      slug: "moletons",
      description: "Peças pesadas 420gsm para presença urbana.",
      sortOrder: 5,
    },
    {
      name: "Bonés",
      slug: "bones",
      description: "Headwear estruturado com lavagem minimalista.",
      sortOrder: 6,
    },
    {
      name: "Acessórios",
      slug: "acessorios",
      description: "Complementos essenciais de estética monocromática.",
      sortOrder: 7,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categoryMap[cat.slug] = saved.id;
  }

  // 3. Initial 7 products from specification
  const productsData = [
    {
      name: "SEV7N Oversized Black",
      slug: "sev7n-oversized-black",
      sku: "S7N-OVS-BLK-01",
      description:
        "Camiseta oversized de modelagem boxy desenvolvida em malha 100% algodão penteado 280gsm. Gola canelada espessa de 3cm e caimento estruturado pensado para o guarda-roupa urbano contemporâneo.",
      fabricInfo: "100% Algodão Penteado • 280 GSM • Pré-encolhido",
      fitInfo: "Modelagem Oversized Boxy • Ombros deslocados",
      price: 219.9,
      promoPrice: null,
      categorySlug: "oversized",
      isFeatured: true,
      isBestSeller: true,
      dropTag: "DROP 01",
      images: [
        { url: IMAGE_PATHS.oversizedBlack, alt: "SEV7N Oversized Black frente", isPrimary: true },
        { url: IMAGE_PATHS.campaignLookbook, alt: "SEV7N Oversized Black editorial", isPrimary: false },
      ],
      sizes: [
        { size: "P", stock: 18 },
        { size: "M", stock: 25 },
        { size: "G", stock: 22 },
        { size: "GG", stock: 12 },
      ],
    },
    {
      name: "SEV7N Oversized White",
      slug: "sev7n-oversized-white",
      sku: "S7N-OVS-WHT-02",
      description:
        "Versão Off-White Chalk da nossa silhueta assinatura. Tecido encorpado sem transparência, costura reforçada ombro a ombro e acabamento minimalista sem excessos.",
      fabricInfo: "100% Algodão Penteado • 280 GSM • Toque macio",
      fitInfo: "Modelagem Oversized Boxy • Comprimento regular",
      price: 219.9,
      promoPrice: 189.9,
      categorySlug: "oversized",
      isFeatured: true,
      isBestSeller: true,
      dropTag: "DROP 01",
      colors: ["Off-White"],
      images: [
        { url: IMAGE_PATHS.oversizedWhite, alt: "SEV7N Oversized White frente", isPrimary: true },
        { url: IMAGE_PATHS.campaignLookbook, alt: "SEV7N Oversized White lookbook", isPrimary: false },
      ],
      sizes: [
        { size: "P", stock: 14 },
        { size: "M", stock: 20 },
        { size: "G", stock: 19 },
        { size: "GG", stock: 9 },
      ],
    },
    {
      name: "SEV7N Essential Tee",
      slug: "sev7n-essential-tee",
      sku: "S7N-ESS-CHR-03",
      description:
        "A peça base da coleção SEV7N. Corte moderno levemente amplo em tom grafite lavado, ideal para sobreposições ou uso solo com presença discreta.",
      fabricInfo: "100% Algodão Premium • 240 GSM • Estonagem suave",
      fitInfo: "Modelagem Regular Estruturada",
      price: 179.9,
      promoPrice: null,
      categorySlug: "camisetas",
      isFeatured: true,
      isBestSeller: false,
      dropTag: "DROP 01",
      colors: ["Grafite"],
      images: [
        { url: IMAGE_PATHS.essentialTee, alt: "SEV7N Essential Tee frente", isPrimary: true },
      ],
      sizes: [
        { size: "P", stock: 15 },
        { size: "M", stock: 30 },
        { size: "G", stock: 24 },
        { size: "GG", stock: 14 },
      ],
    },
    {
      name: "SEV7N Cargo Black",
      slug: "sev7n-cargo-black",
      sku: "S7N-CRG-BLK-04",
      description:
        "Calça cargo de modelagem ampla com bolsos utilitários arquitetônicos, pences estratégicas no joelho e ajuste discreto na barra. Construída em sarja pesada de alta durabilidade.",
      fabricInfo: "Sarja Pesada 100% Algodão • 340 GSM",
      fitInfo: "Modelagem Wide Straight • Cintura média",
      price: 389.9,
      promoPrice: 349.9,
      categorySlug: "calcas",
      isFeatured: true,
      isBestSeller: true,
      dropTag: "DROP 01",
      images: [
        { url: IMAGE_PATHS.cargoBlack, alt: "SEV7N Cargo Black frente", isPrimary: true },
      ],
      sizes: [
        { size: "P", stock: 10 },
        { size: "M", stock: 16 },
        { size: "G", stock: 14 },
        { size: "GG", stock: 8 },
      ],
    },
    {
      name: "SEV7N Urban Shorts",
      slug: "sev7n-urban-shorts",
      sku: "S7N-SHT-BLK-05",
      description:
        "Bermuda urbana em moletom French Terry sem felpa, comprimento na altura do joelho, bolsos profundos com costura oculta e cordão encerado minimalista.",
      fabricInfo: "Moletom French Terry • 360 GSM • 100% Algodão",
      fitInfo: "Modelagem Relaxed acima/na linha do joelho",
      price: 249.9,
      promoPrice: null,
      categorySlug: "bermudas",
      isFeatured: false,
      isBestSeller: true,
      dropTag: "DROP 01",
      images: [
        { url: IMAGE_PATHS.urbanShorts, alt: "SEV7N Urban Shorts frente", isPrimary: true },
      ],
      sizes: [
        { size: "P", stock: 12 },
        { size: "M", stock: 22 },
        { size: "G", stock: 18 },
        { size: "GG", stock: 10 },
      ],
    },
    {
      name: "SEV7N Hoodie",
      slug: "sev7n-hoodie",
      sku: "S7N-HOD-BLK-06",
      description:
        "Moletom canguru pesado de 420gsm com capuz duplo estruturado sem cordões, ombros caídos e punhos de ribana firme. Silhueta limpa que sustenta forma.",
      fabricInfo: "Moletom 3 Cabos Peluciado • 420 GSM",
      fitInfo: "Modelagem Boxy Cropped • Caimento estruturado",
      price: 429.9,
      promoPrice: null,
      categorySlug: "moletons",
      isFeatured: true,
      isBestSeller: true,
      dropTag: "DROP 01",
      images: [
        { url: IMAGE_PATHS.campaignLookbook, alt: "SEV7N Hoodie editorial frente", isPrimary: true },
        { url: IMAGE_PATHS.hoodie, alt: "SEV7N Hoodie detalhe", isPrimary: false },
      ],
      sizes: [
        { size: "P", stock: 9 },
        { size: "M", stock: 16 },
        { size: "G", stock: 15 },
        { size: "GG", stock: 7 },
      ],
    },
    {
      name: "SEV7N Cap",
      slug: "sev7n-cap",
      sku: "S7N-CAP-BLK-07",
      description:
        "Boné 6 gomos em sarja estonada preto fosco com aba curva estruturada e regulador traseiro em fivela metálica escovada.",
      fabricInfo: "Sarja 100% Algodão • Lavagem Stonewashed",
      fitInfo: "Tamanho Único • Ajuste traseiro de 54cm a 61cm",
      price: 149.9,
      promoPrice: 129.9,
      categorySlug: "bones",
      isFeatured: false,
      isBestSeller: true,
      dropTag: "DROP 01",
      images: [
        { url: IMAGE_PATHS.cap, alt: "SEV7N Cap frente", isPrimary: true },
      ],
      sizes: [{ size: "Único", stock: 35 }],
    },
  ];

  for (const item of productsData) {
    const existing = await prisma.product.findUnique({ where: { slug: item.slug } });
    if (existing) continue;

    await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        sku: item.sku,
        description: item.description,
        fabricInfo: item.fabricInfo,
        fitInfo: item.fitInfo,
        price: item.price,
        promoPrice: item.promoPrice,
        categoryId: categoryMap[item.categorySlug],
        isActive: true,
        isFeatured: item.isFeatured,
        isBestSeller: item.isBestSeller,
        dropTag: item.dropTag,
        colors: (item as { colors?: string[] }).colors ?? ["Preto"],
        images: {
          create: item.images.map((img, idx) => ({
            url: img.url,
            alt: img.alt,
            sortOrder: idx,
            isPrimary: img.isPrimary,
          })),
        },
        sizes: {
          create: item.sizes.map((s, idx) => ({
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
    });
  }

  // 4. Initial Coupons
  await prisma.coupon.upsert({
    where: { code: "SEV7N10" },
    update: {},
    create: {
      code: "SEV7N10",
      description: "10% OFF no primeiro pedido DROP 01",
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10,
      minOrderValue: 150,
      maxUses: 500,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "DROP50" },
    update: {},
    create: {
      code: "DROP50",
      description: "R$ 50 OFF em compras acima de R$ 350",
      discountType: DiscountType.FIXED,
      discountValue: 50,
      minOrderValue: 350,
      maxUses: 200,
      isActive: true,
    },
  });

  // 5. Demo order for Admin & Account visibility
  const existingOrder = await prisma.order.findFirst({
    where: { orderNumber: "S7N-261127-1001" },
  });
  if (!existingOrder) {
    const hoodie = await prisma.product.findUnique({ where: { slug: "sev7n-hoodie" } });
    const tee = await prisma.product.findUnique({ where: { slug: "sev7n-oversized-black" } });
    if (hoodie && tee) {
      const subtotal = 429.9 + 219.9;
      await prisma.order.create({
        data: {
          orderNumber: "S7N-261127-1001",
          userId: demoCustomerUser.id,
          customerId: demoCustomer.id,
          customerName: "Lucas Mendes",
          customerEmail: "lucas.mendes@sev7n.com.br",
          customerPhone: "(11) 98765-4321",
          shippingZip: "01415-001",
          shippingStreet: "Rua Bela Cintra",
          shippingNumber: "1240",
          shippingComplement: "Apto 82",
          shippingNeighborhood: "Consolação",
          shippingCity: "São Paulo",
          shippingState: "SP",
          shippingMethod: "STANDARD",
          shippingCost: 0,
          subtotal,
          discount: 0,
          total: subtotal,
          paymentMethod: "PIX",
          paymentProvider: "MANUAL_PENDING",
          paymentStatus: "APPROVED",
          status: "PREPARING",
          items: {
            create: [
              {
                productId: hoodie.id,
                productName: hoodie.name,
                productSlug: hoodie.slug,
                productImage: IMAGE_PATHS.hoodie,
                sku: hoodie.sku,
                size: "G",
                quantity: 1,
                unitPrice: 429.9,
                totalPrice: 429.9,
              },
              {
                productId: tee.id,
                productName: tee.name,
                productSlug: tee.slug,
                productImage: IMAGE_PATHS.oversizedBlack,
                sku: tee.sku,
                size: "M",
                quantity: 1,
                unitPrice: 219.9,
                totalPrice: 219.9,
              },
            ],
          },
        },
      });

      await prisma.customer.update({
        where: { id: demoCustomer.id },
        data: {
          totalOrders: 1,
          totalSpent: subtotal,
        },
      });
    }
  }

  // 6. Store settings
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "JJM STORE",
      whatsappNumber: "5511999990000",
      contactEmail: "contato@sev7n.com.br",
      instagramHandle: "@JJM.STORE",
      pickupAddress: "Rua Bela Cintra, 1240 — Consolação, São Paulo - SP",
      announcementText:
        "FRETE GRÁTIS ACIMA DE R$ 499 • CUPOM SEV7N10 — 10% NO PRIMEIRO PEDIDO",
      freeShippingThreshold: 499,
      standardShippingCost: 24.9,
      expressShippingCost: 44.9,
    },
  });

  console.log("Seed completed successfully.");
  console.log("Admin credentials:", adminUser.email, "| password: Sev7n@Admin2026");
  console.log("Customer credentials:", demoCustomerUser.email, "| password: Sev7n@Cliente2026");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
