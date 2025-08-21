import { IProductItem } from 'src/types/product';

export interface ProductListState {
  loading?: boolean;
  products: IProductItem[];
  error?: string;
}
export interface ProductListStateData {
  loading?: boolean;
  productData: any
  error?: string;
}

export interface ProductDetailState {
  loading?: boolean;
  product: IProductItem;
  error?: string;
}

export interface ProductOperationState {
  loading?: boolean;
  success?: boolean;
  product?: IProductItem;
  error?: string;
}
