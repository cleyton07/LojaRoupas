export type UserRole = "CUSTOMER" | "ADMIN";

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_APPROVED"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentMethod = "WHATSAPP" | "PIX" | "CREDIT_CARD" | "BOLETO";

export type DiscountType = "PERCENTAGE" | "FIXED";

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: {
    products: number;
  };
}

export interface ProductImageDTO {
  id: string;
  url: string;
  alt: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductSizeDTO {
  id: string;
  size: string;
  sortOrder: number;
  stock: number;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  fabricInfo: string | null;
  fitInfo: string | null;
  price: number;
  promoPrice: number | null;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  dropTag: string | null;
  colors: string[];
  images: ProductImageDTO[];
  sizes: ProductSizeDTO[];
  totalStock: number;
  createdAt: string;
}

export interface CartItemDTO {
  id: string;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  maxStock: number;
}

export interface AppliedCouponDTO {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
}

export interface CartStateDTO {
  items: CartItemDTO[];
  coupon: AppliedCouponDTO | null;
  subtotal: number;
  discount: number;
  total: number;
  itemCount: number;
}

export interface SessionUserDTO {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
}

export interface StoreSettingsDTO {
  storeName: string;
  whatsappNumber: string;
  contactEmail: string;
  instagramHandle: string;
  pickupAddress: string;
  announcementText: string;
  freeShippingThreshold: number;
  standardShippingCost: number;
  expressShippingCost: number;
}
