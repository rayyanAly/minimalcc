import {
  PRODUCT_LIST_REQUEST,
  PRODUCT_LIST_SUCCESS,
  PRODUCT_LIST_FAIL,
  PRODUCT_DETAILS_REQUEST,
  PRODUCT_DETAILS_SUCCESS,
  PRODUCT_DETAILS_FAIL,
  PRODUCT_DETAILS_RESET,
  PRODUCT_DELETE_REQUEST,
  PRODUCT_DELETE_SUCCESS,
  PRODUCT_DELETE_FAIL,
  PRODUCT_CREATE_SUCCESS,
  PRODUCT_CREATE_REQUEST,
  PRODUCT_CREATE_FAIL,
  PRODUCT_CREATE_RESET,
  PRODUCT_UPDATE_REQUEST,
  PRODUCT_UPDATE_SUCCESS,
  PRODUCT_UPDATE_FAIL,
  PRODUCT_UPDATE_RESET,
  PRODUCT_LIST_BY_CATEGORY_REQUEST,
  PRODUCT_LIST_BY_CATEGORY_SUCCESS,
  PRODUCT_LIST_BY_CATEGORY_FAIL,
  PRODUCT_LOGS_REQUEST,
  PRODUCT_LOGS_SUCCESS,
  PRODUCT_LOGS_FAIL,
  PRODUCT_KPI_REQUEST,
  PRODUCT_KPI_SUCCESS,
  PRODUCT_KPI_FAIL,
} from '../constants/productConstants';

import { AnyAction } from 'redux';
import {
  ProductDetailState,
  ProductListState,
  ProductListStateData,
  ProductOperationState,
} from '../constants/productState';
import { IProductItem } from 'src/types/product';

export const productListReducer = (
  state: ProductListStateData = { productData: {} },
  action: AnyAction
): ProductListStateData => {
  switch (action.type) {
    case PRODUCT_LIST_REQUEST:
      return { loading: true, productData: {} };
    case PRODUCT_LIST_SUCCESS:
      return { loading: false, productData: action.payload };
    case PRODUCT_LIST_FAIL:
      return { loading: false, error: action.payload, productData: {} };
    default:
      return state;
  }
};

export const productDetailReducer = (
  state: ProductDetailState = { product: { reviews: [] } as unknown as IProductItem },
  action: AnyAction
): ProductDetailState => {
  switch (action.type) {
    case PRODUCT_DETAILS_REQUEST:
      return { ...state, loading: true };
    case PRODUCT_DETAILS_SUCCESS:
      return { loading: false, product: action.payload };
    case PRODUCT_DETAILS_FAIL:
      return {
        loading: false,
        error: action.payload,
        product: { reviews: [] } as unknown as IProductItem,
      };
    case PRODUCT_DETAILS_RESET:
      return { product: {} as unknown as IProductItem };
    default:
      return state;
  }
};

export const productDeleteReducer = (
  state: ProductOperationState = {},
  action: AnyAction
): ProductOperationState => {
  switch (action.type) {
    case PRODUCT_DELETE_REQUEST:
      return { loading: true };
    case PRODUCT_DELETE_SUCCESS:
      return { loading: false, success: true };
    case PRODUCT_DELETE_FAIL:
      return { loading: false, error: action.payload };
    default:
      return state;
  }
};

export const createProductReducer = (
  state: ProductOperationState = {},
  action: AnyAction
): ProductOperationState => {
  switch (action.type) {
    case PRODUCT_CREATE_REQUEST:
      return { loading: true };
    case PRODUCT_CREATE_SUCCESS:
      return { loading: false, success: true, product: action.payload };
    case PRODUCT_CREATE_FAIL:
      return { loading: false, error: action.payload };
    case PRODUCT_CREATE_RESET:
      return {};
    default:
      return state;
  }
};

export const productUpdateReducer = (
  state: ProductOperationState = { product: {} as unknown as IProductItem },
  action: AnyAction
): ProductOperationState => {
  switch (action.type) {
    case PRODUCT_UPDATE_REQUEST:
      return { loading: true };
    case PRODUCT_UPDATE_SUCCESS:
      return { loading: false, success: true, product: action.payload };
    case PRODUCT_UPDATE_FAIL:
      return { loading: false, error: action.payload };
    case PRODUCT_UPDATE_RESET:
      return { product: {} as unknown as IProductItem };
    default:
      return state;
  }
};

export const productListByCategoryReducer = (
  state: ProductListState = { products: [] },
  action: AnyAction
): ProductListState => {
  switch (action.type) {
    case PRODUCT_LIST_BY_CATEGORY_REQUEST:
      return { loading: true, products: [] };
    case PRODUCT_LIST_BY_CATEGORY_SUCCESS:
      return { loading: false, products: action.payload };
    case PRODUCT_LIST_BY_CATEGORY_FAIL:
      return { loading: false, error: action.payload, products: [] };
    default:
      return state;
  }
};

export const productLogsReducer = (state = { logs: [] }, action: any) => {
  switch (action.type) {
    case PRODUCT_LOGS_REQUEST:
      return { loading: true, logs: [] };
    case PRODUCT_LOGS_SUCCESS:
      return { loading: false, logs: action.payload };
    case PRODUCT_LOGS_FAIL:
      return { loading: false, error: action.payload, logs: [] };
    default:
      return state;
  }
};

export const productKpiReducer = (state = { kpis: {} }, action: any) => {
  switch (action.type) {
    case PRODUCT_KPI_REQUEST:
      return { loading: true, kpis: {} };
    case PRODUCT_KPI_SUCCESS:
      return { loading: false, kpis: action.payload };
    case PRODUCT_KPI_FAIL:
      return { loading: false, error: action.payload, kpis: {} };
    default:
      return state;
  }
};
