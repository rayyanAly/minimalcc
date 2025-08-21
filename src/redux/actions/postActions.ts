// src/redux/actions/postActions.ts

import axiosInstance from 'src/lib/axios';
import {
  GET_POSTS_REQUEST,
  GET_POSTS_SUCCESS,
  GET_POSTS_FAIL,
  CREATE_POST_REQUEST,
  CREATE_POST_SUCCESS,
  CREATE_POST_FAIL,
  POST_DETAILS_REQUEST,
  POST_DETAILS_SUCCESS,
  POST_DETAILS_FAIL,
  UPDATE_POST_REQUEST,
  UPDATE_POST_SUCCESS,
  UPDATE_POST_FAIL,
  DELETE_POST_REQUEST,
  DELETE_POST_SUCCESS,
  DELETE_POST_FAIL,
} from '../constants/postConstants';
import { ThunkAction } from 'redux-thunk';
import { RootState } from '../store';

// Fetch paginated posts with optional search & published filter
export const listPosts =
  ({
    page,
    limit,
    search,
    published,
  }: {
    page?: number;
    limit?: number;
    search?: string;
    published?: boolean;
  } = {}): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: GET_POSTS_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const params = new URLSearchParams();
      if (page !== undefined) params.append('page', String(page));
      if (limit !== undefined) params.append('limit', String(limit));
      if (search) params.append('search', search);
      if (published !== undefined) params.append('published', String(published));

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
        };
        messages: string[];
      }>(`/api/post?${params.toString()}`, config);

      dispatch({
        type: GET_POSTS_SUCCESS,
        payload: {
          posts: data.data,
          metaData: data.metaData,
        },
      });
    } catch (error: any) {
      dispatch({
        type: GET_POSTS_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to fetch posts',
      });
    }
  };

// Create a new post (expects FormData)
export const createPost =
  (formData: FormData): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      for (const [key, value] of formData.entries()) {
        console.log('↪ FormData entry:', key, value);
      }
      dispatch({ type: CREATE_POST_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.post<{
        success: boolean;
        data: any;
        messages: string[];
      }>(`/api/post`, formData, config);

      dispatch({
        type: CREATE_POST_SUCCESS,
        payload: {
          post: data.data,
        },
      });
    } catch (error: any) {
      dispatch({
        type: CREATE_POST_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to create post',
      });
    }
  };

export const getPostDetails =
  (title: string): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: POST_DETAILS_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      console.log('post title ==>', encodeURIComponent(title));

      // Assuming your route is GET /api/posts/title/:title
      const { data } = await axiosInstance.get<{
        success: boolean;
        data: any;
        messages: string[];
      }>(`/api/post/${Number(title)}`, config);

      dispatch({
        type: POST_DETAILS_SUCCESS,
        payload: data.data, // the shaped post object
      });
    } catch (error: any) {
      console.log("Error in post details ==>",error)
      dispatch({
        type: POST_DETAILS_FAIL,
        payload:
          error.response?.data?.messages?.[0] || error.message || 'Failed to fetch post details',
      });
    }
  };

export const updatePost =
  (id: number, formData: FormData): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: UPDATE_POST_REQUEST });
      console.log('formData ==>', formData.get('author'));
      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.put<{
        success: boolean;
        data: any;
        messages: string[];
      }>(`/api/post/${id}`, formData, config);

      dispatch({
        type: UPDATE_POST_SUCCESS,
        payload: {
          post: data.data,
        },
      });
    } catch (error: any) {
      console.log('error ==>', error);
      dispatch({
        type: UPDATE_POST_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to update post',
      });
    }
  };

// Delete a post by ID
export const deletePostById =
  (id: number): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: DELETE_POST_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      await axiosInstance.delete(`/api/post/${id}`, config);

      dispatch({
        type: DELETE_POST_SUCCESS,
        payload: id,
      });
    } catch (error: any) {
      dispatch({
        type: DELETE_POST_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to delete post',
      });
    }
  };
