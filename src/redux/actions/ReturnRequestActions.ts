import axiosInstance from 'src/lib/axios';
import {
  RETURN_REQUEST_LIST_REQUEST,
  RETURN_REQUEST_LIST_SUCCESS,
  RETURN_REQUEST_LIST_FAIL,
  RETURN_REQUEST_CREATE_REQUEST,
  RETURN_REQUEST_CREATE_SUCCESS,
  RETURN_REQUEST_CREATE_FAIL,
  RETURN_REQUEST_UPDATE_REQUEST,
  RETURN_REQUEST_UPDATE_SUCCESS,
  RETURN_REQUEST_UPDATE_FAIL,
  RETURN_REQUEST_DELETE_REQUEST,
  RETURN_REQUEST_DELETE_SUCCESS,
  RETURN_REQUEST_DELETE_FAIL,
} from '../constants/ReturnRequestConstants';

export const listReturnRequests = (page = 1, limit = 10) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: RETURN_REQUEST_LIST_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
      params: { page, limit },
    };
    const { data } = await axiosInstance.get('/api/return-request', config);
    const returnRequestData = {
      returnRequests: data.data,
      metadata: data.metaData,
    };
    dispatch({ type: RETURN_REQUEST_LIST_SUCCESS, payload: returnRequestData });
  } catch (error: any) {
    dispatch({
      type: RETURN_REQUEST_LIST_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const createReturnRequest = (returnRequest: any) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: RETURN_REQUEST_CREATE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    const { data } = await axiosInstance.post('/api/return-request', returnRequest, config);
    dispatch({ type: RETURN_REQUEST_CREATE_SUCCESS, payload: data });
  } catch (error: any) {
    dispatch({
      type: RETURN_REQUEST_CREATE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const updateReturnRequest = (id: string, returnRequest: any) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: RETURN_REQUEST_UPDATE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    const { data } = await axiosInstance.patch(`/api/return-request/${id}`, returnRequest, config);
    dispatch({ type: RETURN_REQUEST_UPDATE_SUCCESS, payload: data });
  } catch (error: any) {
    dispatch({
      type: RETURN_REQUEST_UPDATE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const deleteReturnRequest = (id: string) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: RETURN_REQUEST_DELETE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    await axiosInstance.delete(`/api/return-request/${id}`, config);
    dispatch({ type: RETURN_REQUEST_DELETE_SUCCESS, payload: id });
  } catch (error: any) {
    dispatch({
      type: RETURN_REQUEST_DELETE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
}; 