import type { StoreSettingsDTO } from "@/types";

export const FREE_SHIPPING_THRESHOLD = 499;
export const DEFAULT_STANDARD_SHIPPING = 24.9;
export const DEFAULT_EXPRESS_SHIPPING = 44.9;

export type ShippingMethodType = "STANDARD" | "EXPRESS" | "PICKUP";

export function calculateShippingCost(
  method: ShippingMethodType,
  subtotal: number,
  settings?: Pick<
    StoreSettingsDTO,
    "freeShippingThreshold" | "standardShippingCost" | "expressShippingCost"
  >
): number {
  if (method === "PICKUP") return 0;

  const threshold = settings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
  const standardCost = settings?.standardShippingCost ?? DEFAULT_STANDARD_SHIPPING;
  const expressCost = settings?.expressShippingCost ?? DEFAULT_EXPRESS_SHIPPING;

  if (method === "EXPRESS") return expressCost;
  return subtotal >= threshold ? 0 : standardCost;
}
