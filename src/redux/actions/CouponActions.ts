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
import axiosInstance from 'src/lib/axios';
import { toast } from 'src/components/snackbar';

export const listCoupons = (pageSize = 10, page = 1) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: COUPON_LIST_REQUEST });

    const {
      userLogin: { userInfo },
    } = getState();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };

    const { data } = await axiosInstance.get(
      `/api/coupons?pageSize=${pageSize}&page=${page}`,
      config
    );

    dispatch({
      type: COUPON_LIST_SUCCESS,
      payload: data,
    });
  } catch (error: any) {
    dispatch({
      type: COUPON_LIST_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const getCouponDetailsById = (id: string) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: COUPON_DETAILS_REQUEST });

    const {
      userLogin: { userInfo },
    } = getState();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };

    const { data } = await axiosInstance.get(`/api/coupons/${id}`, config);

    dispatch({
      type: COUPON_DETAILS_SUCCESS,
      payload: data,
    });
  } catch (error: any) {
    dispatch({
      type: COUPON_DETAILS_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const createCoupon = (couponData: any) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: COUPON_CREATE_REQUEST });

    const {
      userLogin: { userInfo },
    } = getState();

    // Create FormData for file upload
    const formData = new FormData();
    
    // Append all coupon data to FormData
    Object.keys(couponData).forEach(key => {
      if (key === 'device') {
        formData.append(key, JSON.stringify(couponData[key]));
      } else if (key === 'imageFile' && couponData[key]) {
        // Handle file upload
        formData.append('image', couponData[key]);
      } else if (key !== 'imageFile') {
        formData.append(key, couponData[key]);
      }
    });

    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };

    const { data } = await axiosInstance.post('/api/coupons', formData, config);
    console.log("Data ==>",data)
    toast.success('Created successfully');


    dispatch({
      type: COUPON_CREATE_SUCCESS,
      payload: data,
    });

   

  } catch (error: any) {
    console.log("falied",error.response?.data?.message || error.message)
    toast.error(error.response?.data?.message || error.message);

    dispatch({
      type: COUPON_CREATE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};


export const updateCoupon = (id: string, coupon: any) => async (dispatch: any, getState: any) => {
  try {

    console.log("IN coupon update action",coupon)
    dispatch({ type: COUPON_UPDATE_REQUEST });

    const {
      userLogin: { userInfo },
    } = getState();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };

    const { data } = await axiosInstance.put(`/api/coupons/${id}`, coupon, config);

    dispatch({
      type: COUPON_UPDATE_SUCCESS,
      payload: data,
    });
  } catch (error: any) {
    dispatch({
      type: COUPON_UPDATE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const deleteCoupon = (id: string) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: COUPON_DELETE_REQUEST });

    const {
      userLogin: { userInfo },
    } = getState();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };

    await axiosInstance.delete(`/api/coupons/${id}`, config);

    dispatch({
      type: COUPON_DELETE_SUCCESS,
    });
  } catch (error: any) {
    dispatch({
      type: COUPON_DELETE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const deleteMultipleCoupons = (ids: string[]) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: COUPON_DELETE_REQUEST });

    const {
      userLogin: { userInfo },
    } = getState();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };

    await Promise.all(ids.map((id) => axiosInstance.delete(`/api/coupons/${id}`, config)));

    dispatch({
      type: COUPON_DELETE_SUCCESS,
    });
  } catch (error: any) {
    dispatch({
      type: COUPON_DELETE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
}; 