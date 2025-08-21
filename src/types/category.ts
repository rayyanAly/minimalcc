export interface ICategorySize {
  id?: number;
  name?: string;
  categoryId?: number;
}

export interface ICategoryColor {
  id?: number;
  name?: string;
  categoryId?: number;
}

export interface ICategory {
  id: number;
  name: string;
  slug: string;
  arName?: string;
  ruName?: string;
  image: string;
  description?: string;
  descriptionAr?: string;
  parentCategoryId?: number | null;
  published: boolean;
  createdById: string;
  createdAt: string; // ISO date string
  title?: string;
  titleAr?: string;
  metaTitle?: string;
  metaTitleAr?: string;
  metaDescription?: string;
  metaDescriptionAr?: string;
  metaKeywords?: string[]; // JSON in DB
  metaKeywordsAr?: string[]; // JSON in DB
  dataStructure?: any; // JSON in DB — narrow as needed
  dataStructureAr?: any; // JSON in DB
  badge?: string;
  priority: number;
  subcategories?: ICategory[]; // if included
  Size?: ICategorySize[]; // matched to your Prisma include
  colors?: ICategoryColor[]; // matched to your Prisma include
}
