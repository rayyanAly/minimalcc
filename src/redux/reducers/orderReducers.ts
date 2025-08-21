// src/redux/reducers/orderReducers.ts
import {
  ORDER_LIST_REQUEST,
  ORDER_LIST_SUCCESS,
  ORDER_LIST_FAIL,
  ORDER_DETAILS_REQUEST,
  ORDER_DETAILS_SUCCESS,
  ORDER_DETAILS_FAIL,
  ORDER_DETAILS_RESET,
  ORDER_UPDATE_REQUEST,
  ORDER_UPDATE_SUCCESS,
  ORDER_UPDATE_FAIL,
  ORDER_UPDATE_RESET,
  ORDER_DELETE_REQUEST,
  ORDER_DELETE_SUCCESS,
  ORDER_DELETE_FAIL,
  ORDER_DELETE_RESET,
} from '../constants/orderConstants';

interface OrderListState {
  loading: boolean;
  success: boolean;
  orders: any[];
  metaData: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    paymentStatusStats: any;
    statusStats: any;
    sumOfOrdersAmount: Array<{ paymentStatus: string; _sum: { totalAmount: number } }>;
  };
  error?: string;
}

const initialState: OrderListState = {
  loading: false,
  success: false,
  orders: [],
  metaData: {
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10,
    sumOfOrdersAmount: [],
    paymentStatusStats: 0,
    statusStats: 0,
  },
  error: undefined,
};

export const orderListReducer = (state = initialState, action: any): OrderListState => {
  switch (action.type) {
    case ORDER_LIST_REQUEST:
      return { ...state, loading: true, error: undefined };
    case ORDER_LIST_SUCCESS:
      return {
        ...state,
        loading: false,
        success: true,
        orders: action.payload.orders,
        metaData: action.payload.metaData,
      };
    case ORDER_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
};

// 2) Details
const detailsInitial = { order: null };
export const orderDetailsReducer = (state = detailsInitial, action: any) => {
  switch (action.type) {
    case ORDER_DETAILS_REQUEST:
      return { ...state, loading: true };
    case ORDER_DETAILS_SUCCESS:
      return { loading: false, order: action.payload };
    case ORDER_DETAILS_FAIL:
      return { loading: false, error: action.payload, order: null };
    case ORDER_DETAILS_RESET:
      return detailsInitial;
    default:
      return state;
  }
};

// 3) Update

interface OrderUpdateState {
  loading?: boolean;
  success: boolean;
  order: any | null;
  error?: any;
}

const updateInitial: OrderUpdateState = {
  success: false,
  order: null,
};

export const orderUpdateReducer = (state = updateInitial, action: any): OrderUpdateState => {
  switch (action.type) {
    case ORDER_UPDATE_REQUEST:
      return { ...state, loading: true, error: undefined };
    case ORDER_UPDATE_SUCCESS:
      return {
        loading: false,
        success: true,
        order: action.payload,
        error: undefined,
      };
    case ORDER_UPDATE_FAIL:
      return {
        loading: false,
        success: false,
        order: null, // ← explicitly include order here
        error: action.payload,
      };
    case ORDER_UPDATE_RESET:
      return { ...updateInitial };
    default:
      return state;
  }
};

// 4) Delete
const deleteInitial = { success: false };
export const orderDeleteReducer = (state = deleteInitial, action: any) => {
  switch (action.type) {
    case ORDER_DELETE_REQUEST:
      return { ...state, loading: true };
    case ORDER_DELETE_SUCCESS:
      return { loading: false, success: true };
    case ORDER_DELETE_FAIL:
      return { loading: false, error: action.payload, success: false };
    case ORDER_DELETE_RESET:
      return deleteInitial;
    default:
      return state;
  }
};

// src/redux/reducers/orderReducers.ts
import {
  ORDER_KPI_REQUEST,
  ORDER_KPI_SUCCESS,
  ORDER_KPI_FAIL,
  ORDER_KPI_RESET,
  // …other order constants
} from '../constants/orderConstants';

interface OrderKPIsState {
  loading: boolean;
  data: {
    statusStats: Record<string, { count: number; sum: number }>;
    paymentStatusStats: Record<string, { count: number; sum: number }>;
    totalSum: number;
  } | null;
  error?: string;
}

const kpisInitialState: OrderKPIsState = {
  loading: false,
  data: null,
};

export const orderKPIReducer = (state = kpisInitialState, action: any): OrderKPIsState => {
  switch (action.type) {
    case ORDER_KPI_REQUEST:
      return { ...state, loading: true, error: undefined };
    case ORDER_KPI_SUCCESS:
      return { loading: false, data: action.payload, error: undefined };
    case ORDER_KPI_FAIL:
      return { loading: false, data: null, error: action.payload };
    case ORDER_KPI_RESET:
      return { ...kpisInitialState };
    default:
      return state;
  }
};

export const orderLogsReducer = (state = { logs: [] }, action: any) => {
  switch (action.type) {
    case 'ORDER_LOGS_REQUEST':
      return { loading: true, logs: [] };
    case 'ORDER_LOGS_SUCCESS':
      return { loading: false, logs: action.payload };
    case 'ORDER_LOGS_FAIL':
      return { loading: false, error: action.payload, logs: [] };
    default:
      return state;
  }
};
