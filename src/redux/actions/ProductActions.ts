import { Dispatch } from 'redux';

import {
  PRODUCT_LIST_REQUEST,
  PRODUCT_LIST_SUCCESS,
  PRODUCT_LIST_FAIL,
  PRODUCT_DETAILS_REQUEST,
  PRODUCT_DETAILS_FAIL,
  PRODUCT_DETAILS_SUCCESS,
  PRODUCT_CREATE_REQUEST,
  PRODUCT_CREATE_SUCCESS,
  PRODUCT_CREATE_FAIL,
  PRODUCT_UPDATE_REQUEST,
  PRODUCT_UPDATE_SUCCESS,
  PRODUCT_UPDATE_FAIL,
  PRODUCT_DELETE_REQUEST,
  PRODUCT_DELETE_SUCCESS,
  PRODUCT_DELETE_FAIL,
  PRODUCT_LIST_BY_CATEGORY_REQUEST,
  PRODUCT_LIST_BY_CATEGORY_SUCCESS,
  PRODUCT_LIST_BY_CATEGORY_FAIL,
  PRODUCT_KPI_REQUEST,
  PRODUCT_KPI_SUCCESS,
  PRODUCT_KPI_FAIL,
} from '../constants/productConstants';

import { RootState } from '../store'; // ✅ your Redux root state
import { AnyAction } from 'redux';
import { ThunkAction } from 'redux-thunk';
import { IProductItem } from 'src/types/product';
import axiosInstance from 'src/lib/axios';

type ThunkResult<R = void> = ThunkAction<R, RootState, unknown, AnyAction>;

export const listProducts =
  (pageSize = 50, page = 1, search = '', badge = ''): ThunkResult =>
  async (dispatch: Dispatch, getState) => {
    try {
      dispatch({ type: PRODUCT_LIST_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
        params: {
          page,
          search,
          badge,
          pageSize,
        },
      };

      const { data } = await axiosInstance.get('/api/products', config);

      console.log('products in action ==>', data);

      let productData = {
        products : data?.data,
        metadata : data?.metaData
      }

      dispatch({
        type: PRODUCT_LIST_SUCCESS,
        payload: productData,
      });
    } catch (err: any) {
      dispatch({
        type: PRODUCT_LIST_FAIL,
        payload:
          err.response && err.response.data?.message ? err.response.data.message : err.message,
      });
    }
  };

export const getProductDetailsById =
  (id: any): ThunkResult =>
  async (dispatch: Dispatch, getState) => {
    try {
      dispatch({ type: PRODUCT_DETAILS_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
        params: {
          id,
        },
      };

      const { data } = await axiosInstance.get(`/api/products/${id}`, config);

      console.log('products details in action ==>', data);

      dispatch({
        type: PRODUCT_DETAILS_SUCCESS,
        payload: data.data,
      });
    } catch (err: any) {
      dispatch({
        type: PRODUCT_DETAILS_FAIL,
        payload:
          err.response && err.response.data?.message ? err.response.data.message : err.message,
      });
    }
  };

/**
 * 3. Create a new product
 */
export const createProduct =
  (productData: Partial<IProductItem>): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: PRODUCT_CREATE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.post<{
        success: boolean;
        data: IProductItem;
      }>('/api/products', productData, config);

      dispatch({
        type: PRODUCT_CREATE_SUCCESS,
        payload: data.data,
      });
    } catch (err: any) {
      dispatch({
        type: PRODUCT_CREATE_FAIL,
        payload:
          err.response && err.response.data?.message ? err.response.data.message : err.message,
      });
    }
  };

/**
 * 4. Update an existing product
 */

export const updateProduct =
  (id: number, productData: Partial<IProductItem>): ThunkResult<Promise<void>> =>
  async (dispatch: Dispatch, getState) => {
    try {
      dispatch({ type: PRODUCT_UPDATE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      console.log('productData in update product ==>', productData);

      const { data } = await axiosInstance.put<{
        success: boolean;
        data: IProductItem;
      }>(`/api/products/${id}`, productData, config);

      dispatch({
        type: PRODUCT_UPDATE_SUCCESS,
        payload: data.data,
      });
    } catch (err: any) {
      dispatch({
        type: PRODUCT_UPDATE_FAIL,
        payload:
          err.response && err.response.data?.message ? err.response.data.message : err.message,
      });
    }
  };

export const deleteProduct =
  (id: number): ThunkResult<Promise<void>> =>
  async (dispatch: Dispatch, getState) => {
    try {
      dispatch({ type: PRODUCT_DELETE_REQUEST });
      const {
        userLogin: { userInfo },
      } = getState();
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };
      await axiosInstance.delete(`/api/products/${id}`, config);
      dispatch({ type: PRODUCT_DELETE_SUCCESS, payload: id });
    } catch (err: any) {
      dispatch({
        type: PRODUCT_DELETE_FAIL,
        payload:
          err.response && err.response.data?.message ? err.response.data.message : err.message,
      });
    }
  };

// Get products by category ID
export const getProductsByCategoryId =
  (categoryId: number, pageSize = 10, page = 1): ThunkResult =>
  async (dispatch: Dispatch, getState) => {
    try {
      console.log('categoryId in getProductsByCategoryId ==>', categoryId);
      dispatch({ type: PRODUCT_LIST_BY_CATEGORY_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
        params: {
          page,
          pageSize,
          categoryId,
        },
      };

      const {
        data: { data, metaData, message },
      } = await axiosInstance.get('/api/products', config);

      dispatch({
        type: PRODUCT_LIST_BY_CATEGORY_SUCCESS,
        payload: data,
      });
    } catch (err: any) {
      dispatch({
        type: PRODUCT_LIST_BY_CATEGORY_FAIL,
        payload:
          err.response && err.response.data?.message ? err.response.data.message : err.message,
      });
    }
  };

export const fetchProductLogs = () => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: 'PRODUCT_LOGS_REQUEST' });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        Authorization: `Bearer ${userInfo?.token}`,
      },
    };
    const { data } = await axiosInstance.get('/api/products/productlogs', config);
    dispatch({ type: 'PRODUCT_LOGS_SUCCESS', payload: data?.data });
  } catch (error: any) {
    dispatch({
      type: 'PRODUCT_LOGS_FAIL',
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const fetchProductKpis = (): ThunkResult<Promise<void>> =>
  async (dispatch: Dispatch, getState) => {
    try {
      dispatch({ type: PRODUCT_KPI_REQUEST });
      const {
        userLogin: { userInfo },
      } = getState();
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };
      const { data } = await axiosInstance.get('/api/products/kpis', config);
      dispatch({
        type: PRODUCT_KPI_SUCCESS,
        payload: data.data,
      });
    } catch (err: any) {
      dispatch({
        type: PRODUCT_KPI_FAIL,
        payload: err.response && err.response.data?.message ? err.response.data.message : err.message,
      });
    }
  };
