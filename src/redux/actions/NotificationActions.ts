import axiosInstance from 'src/lib/axios';
import {
  NOTIFICATION_LIST_REQUEST,
  NOTIFICATION_LIST_SUCCESS,
  NOTIFICATION_LIST_FAIL,
  NOTIFICATION_CREATE_REQUEST,
  NOTIFICATION_CREATE_SUCCESS,
  NOTIFICATION_CREATE_FAIL,
  NOTIFICATION_UPDATE_REQUEST,
  NOTIFICATION_UPDATE_SUCCESS,
  NOTIFICATION_UPDATE_FAIL,
  NOTIFICATION_DELETE_REQUEST,
  NOTIFICATION_DELETE_SUCCESS,
  NOTIFICATION_DELETE_FAIL,
  NOTIFICATION_OFS_REQUEST,
  NOTIFICATION_OFS_SUCCESS,
  NOTIFICATION_OFS_FAIL,
} from '../constants/NotificationConstants';

export const listNotifications = () => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: NOTIFICATION_LIST_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    const { data } = await axiosInstance.get('/api/notifications', config);
    dispatch({ type: NOTIFICATION_LIST_SUCCESS, payload: data.data });
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_LIST_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const createNotification = (notification: any) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: NOTIFICATION_CREATE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    const { data } = await axiosInstance.post('/api/notifications', notification, config);
    dispatch({ type: NOTIFICATION_CREATE_SUCCESS, payload: data });
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_CREATE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const updateNotification = (id: string, notification: any) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: NOTIFICATION_UPDATE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    const { data } = await axiosInstance.patch(`/api/notifications/${id}`, notification, config);
    dispatch({ type: NOTIFICATION_UPDATE_SUCCESS, payload: data });
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_UPDATE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const deleteNotification = (id: string) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: NOTIFICATION_DELETE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    await axiosInstance.delete(`/api/notifications/${id}`, config);
    dispatch({ type: NOTIFICATION_DELETE_SUCCESS, payload: id });
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_DELETE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
}; 

export const outOfStockNotification = () => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: NOTIFICATION_OFS_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    await axiosInstance.get(`/api/notifications/auto-out-of-stock`, config);
    dispatch({ type: NOTIFICATION_OFS_SUCCESS});
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_OFS_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
}; 