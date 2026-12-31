export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export type productType = {
  id: string;

  slug: string;

  brand: string | null;
  name: string;

  price: number;
  discountPercent: number;
  inStock: number;

  sizeStock?: Record<string, number>;

  color?: string;

  category: string;

  href: string;

  imageSrc: string;

  description: string;

  specs?: Record<string, string>;

  rating?: number;
  reviewCount?: number;
  reviews?: ProductReview[];

  isActive: boolean;

  createdAt?: string;
  updatedAt?: string;
};
