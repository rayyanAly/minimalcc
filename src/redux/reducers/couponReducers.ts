import { AnyAction } from 'redux';
import {
  COUPON_LIST_REQUEST,
  COUPON_LIST_SUCCESS,
  COUPON_LIST_FAIL,
  COUPON_DETAILS_REQUEST,
  COUPON_DETAILS_SUCCESS,
  COUPON_DETAILS_FAIL,
  COUPON_CREATE_REQUEST,
  COUPON_CREATE_SUCCESS,
  COUPON_CREATE_FAIL,
  COUPON_UPDATE_REQUEST,
  COUPON_UPDATE_SUCCESS,
  COUPON_UPDATE_FAIL,
  COUPON_DELETE_REQUEST,
  COUPON_DELETE_SUCCESS,
  COUPON_DELETE_FAIL,
  COUPON_DETAILS_RESET,
  COUPON_UPDATE_RESET,
} from '../constants/couponConstants';
import {
  CouponListState,
  CouponDetailsState,
  CouponCreateState,
  CouponUpdateState,
  CouponDeleteState,
} from '../constants/couponState';

export const couponListReducer = (
  state: CouponListState = { loading: false, coupons: [] },
  action: AnyAction
): CouponListState => {
  switch (action.type) {
    case COUPON_LIST_REQUEST:
      return { loading: true, coupons: [] };
    case COUPON_LIST_SUCCESS:
      return {
        loading: false,
        coupons: action.payload.data,
        metaData: action.payload.metaData,
      };
    case COUPON_LIST_FAIL:
      return { loading: false, error: action.payload, coupons: [] };
    default:
      return state;
  }
};

export const couponDetailsReducer = (
  state: CouponDetailsState = { loading: false, coupon: {} },
  action: AnyAction
): CouponDetailsState => {
  switch (action.type) {
    case COUPON_DETAILS_REQUEST:
      return { loading: true, coupon: {} };
    case COUPON_DETAILS_SUCCESS:
      return { loading: false, coupon: action.payload };
    case COUPON_DETAILS_FAIL:
      return { loading: false, error: action.payload, coupon: {} };
    case COUPON_DETAILS_RESET:
      return { loading: false, coupon: {} };
    default:
      return state;
  }
};

export const couponCreateReducer = (
  state: CouponCreateState = { loading: false, success: false },
  action: AnyAction
): CouponCreateState => {
  switch (action.type) {
    case COUPON_CREATE_REQUEST:
      return { loading: true, success: false };
    case COUPON_CREATE_SUCCESS:
      return { loading: false, success: true };
    case COUPON_CREATE_FAIL:
      return { loading: false, success: false, error: action.payload };
    default:
      return state;
  }
};

export const couponUpdateReducer = (
  state: CouponUpdateState = { loading: false, success: false },
  action: AnyAction
): CouponUpdateState => {
  switch (action.type) {
    case COUPON_UPDATE_REQUEST:
      return { loading: true, success: false };
    case COUPON_UPDATE_SUCCESS:
      return { loading: false, success: true };
    case COUPON_UPDATE_FAIL:
      return { loading: false, success: false, error: action.payload };
    case COUPON_UPDATE_RESET:
      return { loading: false, success: false };
    default:
      return state;
  }
};

export const couponDeleteReducer = (
  state: CouponDeleteState = { loading: false, success: false },
  action: AnyAction
): CouponDeleteState => {
  switch (action.type) {
    case COUPON_DELETE_REQUEST:
      return { loading: true, success: false };
    case COUPON_DELETE_SUCCESS:
      return { loading: false, success: true };
    case COUPON_DELETE_FAIL:
      return { loading: false, success: false, error: action.payload };
    default:
      return state;
  }
}; 