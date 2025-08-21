import { ICategory } from './category';
import type { IDateValue } from './common';

// ----------------------------------------------------------------------

export type IProductFilters = {
  rating: string;
  gender: string[];
  category: string;
  colors: string[];
  priceRange: number[];
};

export type IProductTableFilters = {
  stock: string[];
  publish: string[];
  status: string[];
};

export type IProductReview = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  helpful: number;
  avatarUrl: string;
  postedAt: IDateValue;
  isPurchased: boolean;
  attachments?: string[];
};

export type IProductItem = {
  limitStockPromo: number;
  id: string;
  sku: string;
  name: string;
  nameAr: string;
  code: string;
  price: number;
  taxes: number;
  longDesc: string;
  longDescAr: string;
  shortDescAr: string;
  tags: string[];
  sizes: string[];
  publish: string;
  gender: string[];
  coverUrl: string;
  images: string[];
  colors: string[];
  quantity: number;
  available: number;
  totalSold: number;
  description: string;
  totalRatings: number;
  totalReviews: number;
  createdAt: IDateValue;
  inventoryType: string;
  subDescription: string;
  priceSale: number | null;
  reviews: IProductReview[];
  newLabel: {
    content: string;
    enabled: boolean;
  };
  saleLabel: {
    content: string;
    enabled: boolean;
  };
  ratings: {
    name: string;
    starCount: number;
    reviewCount: number;
  }[];
  variations: [];
  category: ICategory[];
  badge: string;
  shortDesc: string;
  weightDimension: [];
  weightDimensionAr: [];
  specifications: [];
  specificationsAr: [];
  categoryId: number;
  published: boolean;
  discountPrice: number;
  itemCode: string;
  itemSeries: string;
  mainImage: string;
  metaTitle: string;
  metaTitleAr: string;
  metaDescription: string;
  metaDescriptionAr: string;
  dataStructure: string;
  dataStructureAr: string;
  metaKeywords: [];
  metaKeywordsAr: [];
  variationType: string;
  discount: number;
  priority: number;
  slug: string;
};
