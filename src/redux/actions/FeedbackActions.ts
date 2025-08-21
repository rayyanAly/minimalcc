import axiosInstance from 'src/lib/axios';
import {
  FEEDBACK_LIST_REQUEST,
  FEEDBACK_LIST_SUCCESS,
  FEEDBACK_LIST_FAIL,
  FEEDBACK_CREATE_REQUEST,
  FEEDBACK_CREATE_SUCCESS,
  FEEDBACK_CREATE_FAIL,
  FEEDBACK_UPDATE_REQUEST,
  FEEDBACK_UPDATE_SUCCESS,
  FEEDBACK_UPDATE_FAIL,
  FEEDBACK_DELETE_REQUEST,
  FEEDBACK_DELETE_SUCCESS,
  FEEDBACK_DELETE_FAIL,
} from '../constants/FeedbackConstants';

export const listFeedbacks = (page = 1, limit = 10) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: FEEDBACK_LIST_REQUEST });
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

   
    const { data } = await axiosInstance.get('/api/feedback', config);
 const feedbackData = {
        feedbacks: data.data,
        metadata: data.metaData,
    }
        dispatch({ type: FEEDBACK_LIST_SUCCESS, payload: feedbackData });
  } catch (error: any) {
    dispatch({
      type: FEEDBACK_LIST_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const createFeedback = (feedback: any) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: FEEDBACK_CREATE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    const { data } = await axiosInstance.post('/api/feedback', feedback, config);
    dispatch({ type: FEEDBACK_CREATE_SUCCESS, payload: data });
  } catch (error: any) {
    dispatch({
      type: FEEDBACK_CREATE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const updateFeedback = (id: string, feedback: any) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: FEEDBACK_UPDATE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    const { data } = await axiosInstance.patch(`/api/feedback/${id}`, feedback, config);
    dispatch({ type: FEEDBACK_UPDATE_SUCCESS, payload: data });
  } catch (error: any) {
    dispatch({
      type: FEEDBACK_UPDATE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
};

export const deleteFeedback = (id: string) => async (dispatch: any, getState: any) => {
  try {
    dispatch({ type: FEEDBACK_DELETE_REQUEST });
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    await axiosInstance.delete(`/api/feedback/${id}`, config);
    dispatch({ type: FEEDBACK_DELETE_SUCCESS, payload: id });
  } catch (error: any) {
    dispatch({
      type: FEEDBACK_DELETE_FAIL,
      payload: error.response?.data?.message || error.message,
    });
  }
}; 