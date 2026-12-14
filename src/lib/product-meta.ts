import type { ProductDTO } from "@/types";

export interface ProductColorOption {
  id: string;
  label: string;
  hex: string;
  slug?: string;
}

export const STORE_COLORS: Array<{ id: string; label: string; hex: string }> = [
  { id: "preto", label: "Preto", hex: "#0A0A0A" },
  { id: "off-white", label: "Off-White", hex: "#F2F0EB" },
  { id: "branco", label: "Branco", hex: "#FFFFFF" },
  { id: "grafite", label: "Grafite", hex: "#3F3F46" },
  { id: "cinza", label: "Cinza", hex: "#9CA3AF" },
  { id: "bege", label: "Bege", hex: "#D6C7B2" },
  { id: "verde-oliva", label: "Verde Oliva", hex: "#2B4C3F" },
  { id: "azul-marinho", label: "Azul Marinho", hex: "#1E3A5F" },
];

const COLOR_HEX_MAP: Record<string, string> = {
  preto: "#0A0A0A",
  black: "#0A0A0A",
  "off-white": "#F2F0EB",
  offwhite: "#F2F0EB",
  branco: "#FFFFFF",
  white: "#FFFFFF",
  grafite: "#3F3F46",
  charcoal: "#3F3F46",
  cinza: "#9CA3AF",
  bege: "#D6C7B2",
  areia: "#D6C7B2",
  "verde oliva": "#2B4C3F",
  oliva: "#2B4C3F",
  verde: "#2B4C3F",
  "azul marinho": "#1E3A5F",
  azul: "#1D4ED8",
  vermelho: "#991B1B",
  marrom: "#5C4033",
};

export function getColorHex(colorName: string): string {
  const key = colorName.trim().toLowerCase();
  return COLOR_HEX_MAP[key] ?? "#404040";
}

export function normalizeColorId(colorName: string): string {
  return colorName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");
}

/**
 * Derives fallback display color when a product has no explicit colors array.
 */
export function inferProductColor(
  product: Pick<ProductDTO, "name" | "slug" | "description"> & { colors?: string[] }
): {
  id: string;
  label: string;
  hex: string;
} {
  if (product.colors && product.colors.length > 0) {
    const label = product.colors[0];
    return {
      id: normalizeColorId(label),
      label,
      hex: getColorHex(label),
    };
  }

  const haystack = `${product.name} ${product.slug} ${product.description}`.toLowerCase();
  if (haystack.includes("white") || haystack.includes("branco") || haystack.includes("off-white")) {
    return { id: "off-white", label: "Off-White", hex: "#F2F0EB" };
  }
  if (haystack.includes("grafite") || haystack.includes("charcoal") || haystack.includes("cinza")) {
    return { id: "grafite", label: "Grafite", hex: "#3F3F46" };
  }
  return { id: "preto", label: "Preto", hex: "#0A0A0A" };
}

/**
 * Returns selectable colors for a product (database colors + linked family siblings).
 */
export function getProductColorOptions(product: ProductDTO): ProductColorOption[] {
  const explicitColors =
    product.colors && product.colors.length > 0
      ? product.colors
      : [inferProductColor(product).label];

  return explicitColors.map((label) => ({
    id: normalizeColorId(label),
    label,
    hex: getColorHex(label),
  }));
}
