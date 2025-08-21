// src/reducers/categoryReducers.ts

import { ICategory } from 'src/types/category';
import {
  CATEGORY_LIST_REQUEST,
  CATEGORY_LIST_SUCCESS,
  CATEGORY_LIST_FAIL,
  CATEGORY_DETAILS_REQUEST,
  CATEGORY_DETAILS_SUCCESS,
  CATEGORY_DETAILS_FAIL,
  CATEGORY_CREATE_REQUEST,
  CATEGORY_CREATE_SUCCESS,
  CATEGORY_CREATE_FAIL,
  CATEGORY_UPDATE_REQUEST,
  CATEGORY_UPDATE_SUCCESS,
  CATEGORY_UPDATE_FAIL,
  CATEGORY_DELETE_REQUEST,
  CATEGORY_DELETE_SUCCESS,
  CATEGORY_DELETE_FAIL,
  CATEGORY_IMAGE_UPLOAD_REQUEST,
  CATEGORY_IMAGE_DELETE_REQUEST,
  CATEGORY_IMAGE_UPLOAD_SUCCESS,
  CATEGORY_IMAGE_DELETE_SUCCESS,
  CATEGORY_IMAGE_UPLOAD_FAIL,
  CATEGORY_IMAGE_DELETE_FAIL,
  CATEGORY_IMAGE_UPLOAD_RESET,
  CATEGORY_IMAGE_DELETE_RESET,
  CATEGORY_LIST_RESET,
  CATEGORY_DETAILS_RESET,
  CATEGORY_CREATE_RESET,
  CATEGORY_UPDATE_RESET,
  CATEGORY_DELETE_RESET,
  ALL_CATEGORY_LIST_REQUEST,
  ALL_CATEGORY_LIST_SUCCESS,
  ALL_CATEGORY_LIST_FAIL,
  ALL_CATEGORY_LIST_RESET,
} from '../constants/productCategoryConstants';

/**
 * State shapes
 */ export interface CategoryListData {
  categories: ICategory[];
  metaData: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

export interface CategoryListState {
  loading?: boolean;
  categoryListData: CategoryListData;
  error?: string;
}

const initialListData: CategoryListData = {
  categories: [],
  metaData: {
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10,
  },
};

const initialListState: CategoryListState = {
  categoryListData: initialListData,
};

export interface CategoryDetailState {
  loading?: boolean;
  category: ICategory;
  error?: string;
}

export interface CategoryOperationState {
  loading?: boolean;
  success?: boolean;
  category?: ICategory;
  error?: string;
}

/**
 * categoryListReducer
 */
export const categoryListReducer = (
  state: CategoryListState = initialListState,
  action: any
): CategoryListState => {
  switch (action.type) {
    case CATEGORY_LIST_REQUEST:
      return { ...state, loading: true };
    case CATEGORY_LIST_SUCCESS:
      return {
        loading: false,
        categoryListData: action.payload as CategoryListData,
      };
    case CATEGORY_LIST_FAIL:
      return {
        loading: false,
        error: action.payload,
        categoryListData: initialListData,
      };
    case CATEGORY_LIST_RESET:
      return initialListState;
    default:
      return state;
  }
};
/**
 * categoryDetailsReducer
 */
export const categoryDetailsReducer = (
  state: CategoryDetailState = { category: {} as ICategory },
  action: any
): CategoryDetailState => {
  switch (action.type) {
    case CATEGORY_DETAILS_REQUEST:
      return { ...state, loading: true };
    case CATEGORY_DETAILS_SUCCESS:
      return { loading: false, category: action.payload };
    case CATEGORY_DETAILS_FAIL:
      return { loading: false, error: action.payload, category: {} as ICategory };
    case CATEGORY_DETAILS_RESET:
      return { category: {} as ICategory };
    default:
      return state;
  }
};

/**
 * categoryOperationReducer
 * (for create, update & delete)
 */
export const categoryOperationReducer = (
  state: CategoryOperationState = {},
  action: any
): CategoryOperationState => {
  switch (action.type) {
    // CREATE
    case CATEGORY_CREATE_REQUEST:
      return { loading: true };
    case CATEGORY_CREATE_SUCCESS:
      return { loading: false, success: true, category: action.payload };
    case CATEGORY_CREATE_FAIL:
      return { loading: false, error: action.payload };
    case CATEGORY_CREATE_RESET:
      return {};

    // UPDATE
    case CATEGORY_UPDATE_REQUEST:
      return { loading: true };
    case CATEGORY_UPDATE_SUCCESS:
      return { loading: false, success: true, category: action.payload };
    case CATEGORY_UPDATE_FAIL:
      return { loading: false, error: action.payload };
    case CATEGORY_UPDATE_RESET:
      return {};

    // DELETE
    case CATEGORY_DELETE_REQUEST:
      return { loading: true };
    case CATEGORY_DELETE_SUCCESS:
      return { loading: false, success: true };
    case CATEGORY_DELETE_FAIL:
      return { loading: false, error: action.payload };
    case CATEGORY_DELETE_RESET:
      return {};

    default:
      return state;
  }
};

export interface CategoryImageState {
  loading?: boolean;
  success?: boolean;
  category?: ICategory;
  error?: string;
}

const initialState: CategoryImageState = {};

export const categoryImageReducer = (
  state: CategoryImageState = initialState,
  action: any
): CategoryImageState => {
  switch (action.type) {
    case CATEGORY_IMAGE_UPLOAD_REQUEST:
    case CATEGORY_IMAGE_DELETE_REQUEST:
      return { loading: true };

    case CATEGORY_IMAGE_UPLOAD_SUCCESS:
      return { loading: false, success: true, category: action.payload };

    case CATEGORY_IMAGE_DELETE_SUCCESS:
      return { loading: false, success: true };

    case CATEGORY_IMAGE_UPLOAD_FAIL:
    case CATEGORY_IMAGE_DELETE_FAIL:
      return { loading: false, error: action.payload };

    case CATEGORY_IMAGE_UPLOAD_RESET:
    case CATEGORY_IMAGE_DELETE_RESET:
      return initialState;

    default:
      return state;
  }
};

export const allCategoryListReducer = (
  state = { categories: [], metaData: {}, loading: false },
  action: any
) => {
  switch (action.type) {
    case ALL_CATEGORY_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case ALL_CATEGORY_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        categories: action.payload.categories,
        metaData: action.payload.metaData,
        error: null,
      };
    case ALL_CATEGORY_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case ALL_CATEGORY_LIST_RESET:
      return { categories: [], metaData: {}, loading: false };
    default:
      return state;
  }
};
