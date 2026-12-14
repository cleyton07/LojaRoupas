import { prisma } from "@/lib/prisma";
import type { StoreSettingsDTO } from "@/types";

export const DEFAULT_STORE_SETTINGS: StoreSettingsDTO = {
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
};

function serializeSettings(row: {
  storeName: string;
  whatsappNumber: string;
  contactEmail: string;
  instagramHandle: string;
  pickupAddress: string;
  announcementText: string;
  freeShippingThreshold: unknown;
  standardShippingCost: unknown;
  expressShippingCost: unknown;
}): StoreSettingsDTO {
  return {
    storeName: row.storeName,
    whatsappNumber: row.whatsappNumber,
    contactEmail: row.contactEmail,
    instagramHandle: row.instagramHandle,
    pickupAddress: row.pickupAddress,
    announcementText: row.announcementText,
    freeShippingThreshold: Number(row.freeShippingThreshold),
    standardShippingCost: Number(row.standardShippingCost),
    expressShippingCost: Number(row.expressShippingCost),
  };
}

export async function getStoreSettings(): Promise<StoreSettingsDTO> {
  try {
    const existing = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });
    if (existing) {
      return serializeSettings(existing);
    }

    const created = await prisma.storeSettings.create({
      data: {
        id: "default",
        ...DEFAULT_STORE_SETTINGS,
      },
    });
    return serializeSettings(created);
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function updateStoreSettings(
  input: StoreSettingsDTO
): Promise<StoreSettingsDTO> {
  const saved = await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {
      storeName: input.storeName,
      whatsappNumber: input.whatsappNumber,
      contactEmail: input.contactEmail,
      instagramHandle: input.instagramHandle,
      pickupAddress: input.pickupAddress,
      announcementText: input.announcementText,
      freeShippingThreshold: input.freeShippingThreshold,
      standardShippingCost: input.standardShippingCost,
      expressShippingCost: input.expressShippingCost,
    },
    create: {
      id: "default",
      storeName: input.storeName,
      whatsappNumber: input.whatsappNumber,
      contactEmail: input.contactEmail,
      instagramHandle: input.instagramHandle,
      pickupAddress: input.pickupAddress,
      announcementText: input.announcementText,
      freeShippingThreshold: input.freeShippingThreshold,
      standardShippingCost: input.standardShippingCost,
      expressShippingCost: input.expressShippingCost,
    },
  });

  return serializeSettings(saved);
}
