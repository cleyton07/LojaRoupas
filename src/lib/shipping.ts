export const FREE_SHIPPING_THRESHOLD = 499;

export function calculateShippingCost(
  method: "STANDARD" | "EXPRESS",
  subtotal: number
): number {
  if (method === "EXPRESS") return 44.9;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 24.9;
}
