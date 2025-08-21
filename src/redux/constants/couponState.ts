export interface CouponListState {
  loading: boolean;
  coupons: any[];
  error?: string;
  metaData?: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

export interface CouponDetailsState {
  loading: boolean;
  coupon: any;
  error?: string;
}

export interface CouponCreateState {
  loading: boolean;
  success: boolean;
  error?: string;
}

export interface CouponUpdateState {
  loading: boolean;
  success: boolean;
  error?: string;
}

export interface CouponDeleteState {
  loading: boolean;
  success: boolean;
  error?: string;
} 