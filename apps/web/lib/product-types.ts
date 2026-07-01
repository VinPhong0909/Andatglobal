export type ProductStatus = "active" | "draft" | "hidden";

export type MarketplaceProduct = {
  id: string;
  name: string;
  category: string;
  province: string;
  price: number;
  oldPrice?: number;
  unit: string;
  rating: number;
  sold: number;
  image: string;
  farm: string;
  badge: string;
  stock: number;
  status: ProductStatus;
  createdAt?: string;
  updatedAt?: string;
};
