// src/redux/actions/orderActions.ts
import axiosInstance from 'src/lib/axios';
import {
  ORDER_LIST_REQUEST,
  ORDER_LIST_SUCCESS,
  ORDER_LIST_FAIL,
  ORDER_DETAILS_REQUEST,
  ORDER_DETAILS_SUCCESS,
  ORDER_DETAILS_FAIL,
  ORDER_UPDATE_REQUEST,
  ORDER_UPDATE_SUCCESS,
  ORDER_UPDATE_FAIL,
  ORDER_DELETE_REQUEST,
  ORDER_DELETE_SUCCESS,
  ORDER_DELETE_FAIL,
  ORDER_KPI_REQUEST,
  ORDER_KPI_SUCCESS,
  ORDER_KPI_FAIL,
  ORDER_KPI_RESET,
} from '../constants/orderConstants';
import { ThunkAction } from 'redux-thunk';
import { RootState } from '../store';

export const listOrders =
  ({
    page,
    limit,
    invoice,
    search,
    paymentStatus,
    startDate,
    endDate,
    pageSize,
    status,
    couponCode
  }: {
    page?: number;
    limit?: number;
    invoice?: number;
    search?: string;
    paymentStatus?: string;
    startDate?: string;
    endDate?: string;
    pageSize?: number;
    status?: string;
    couponCode?:string
  } = {}): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: ORDER_LIST_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const params = new URLSearchParams();
      if (page) params.append('page', String(page));
      if (pageSize) params.append('limit', String(pageSize));
      if (invoice) params.append('invoice', String(invoice));
      if (search) params.append('search', search);
      if (paymentStatus) params.append('paymentStatus', paymentStatus);
      if (status) params.append('status', status);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if(couponCode) params.append('couponCode',couponCode)

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };



      const { data } = await axiosInstance.get<{
        success: boolean;
        data: any[];
        metaData: {
          totalItems: number;
          totalPages: number;
          currentPage: number;
          pageSize: number;
          sumOfOrdersAmount: Array<{ paymentStatus: string; _sum: { totalAmount: number } }>;
        };
        messages: string[];
      }>(`/api/orders?${params.toString()}`, config);

      dispatch({
        type: ORDER_LIST_SUCCESS,
        payload: {
          orders: data.data,
          metaData: data.metaData,
        },
      });
    } catch (error: any) {
      dispatch({
        type: ORDER_LIST_FAIL,
        payload: error.response?.data?.message || error.message || 'Something went wrong',
      });
    }
  };

// Fetch single order details
export const getOrderDetails =
  (id: string | number | undefined): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: ORDER_DETAILS_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.get<{
        success: boolean;
        data: any;
        messages: string[];
      }>(`/api/orders/${id}`, config);

      dispatch({
        type: ORDER_DETAILS_SUCCESS,
        payload: data.data,
      });
    } catch (error: any) {
      dispatch({
        type: ORDER_DETAILS_FAIL,
        payload: error.response?.data?.message || error.message || 'Failed to fetch order details',
      });
    }
  };

// Update an order
export const updateOrder =
  (
    id: string | number | undefined,
    updateData: Record<string, any>
  ): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: ORDER_UPDATE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      console.log('updateData order ==>', updateData);

      const { data } = await axiosInstance.put<{
        success: boolean;
        data: any;
        messages: string[];
      }>(`/api/orders/${id}`, updateData, config);

      dispatch({
        type: ORDER_UPDATE_SUCCESS,
        payload: {
          order: data.data,
        },
      });
    } catch (error: any) {
      dispatch({
        type: ORDER_UPDATE_FAIL,
        payload: error.response?.data?.message || error.message || 'Failed to update order',
      });
    }
  };

// Delete an order
export const deleteOrder =
  (id: string | number): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: ORDER_DELETE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.delete<{
        success: boolean;
        data: any;
        messages: string[];
      }>(`/api/orders/${id}`, config);

      dispatch({
        type: ORDER_DELETE_SUCCESS,
        payload: {
          order: data.data,
        },
      });
    } catch (error: any) {
      dispatch({
        type: ORDER_DELETE_FAIL,
        payload: error.response?.data?.message || error.message || 'Failed to delete order',
      });
    }
  };

// Fetch KPIs
export const getOrderKPIs =
  (startDate?: string, endDate?: string): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: ORDER_KPI_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const config = {
        headers: { Authorization: `Bearer ${userInfo?.token}` },
      };

      const { data } = await axiosInstance.get<{
        success: boolean;
        data: {
          statusStats: Record<string, { count: number; sum: number }>;
          paymentStatusStats: Record<string, { count: number; sum: number }>;
          totalSum: number;
        };
        messages: string[];
      }>(`/api/orders/kpis?${params.toString()}`, config);

      dispatch({
        type: ORDER_KPI_SUCCESS,
        payload: data.data,
      });
    } catch (error: any) {
      dispatch({
        type: ORDER_KPI_FAIL,
        payload: error.response?.data?.message || error.message || 'Failed to fetch order KPIs',
      });
    }
  };

// Reset KPIs slice
export const resetOrderKPIs = () => (dispatch: any) => {
  dispatch({ type: ORDER_KPI_RESET });
};

export const fetchOrderLogs = () => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: 'ORDER_LOGS_REQUEST' });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        Authorization: `Bearer ${userInfo?.token}`,
      },
    };
    const { data } = await axiosInstance.get('/api/orders/orderlogs', config);
    dispatch({ type: 'ORDER_LOGS_SUCCESS', payload: data?.data });
  } catch (error: any) {
    dispatch({
      type: 'ORDER_LOGS_FAIL',
      payload: error.response?.data?.message || error.message,
    });
  }
};
