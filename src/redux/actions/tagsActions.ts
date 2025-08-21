import axiosInstance from 'src/lib/axios';

import { ThunkAction } from 'redux-thunk';
import { RootState } from '../store';
import {
  CREATE_TAG_FAIL,
  CREATE_TAG_REQUEST,
  CREATE_TAG_SUCCESS,
  GET_TAGS_FAIL,
  GET_TAGS_REQUEST,
  GET_TAGS_SUCCESS,
  UPDATE_TAG_REQUEST,
  UPDATE_TAG_SUCCESS,
  UPDATE_TAG_FAIL,
  DELETE_TAG_REQUEST,
  DELETE_TAG_SUCCESS,
  DELETE_TAG_FAIL,
  GET_TAG_BY_ID_REQUEST,
  GET_TAG_BY_ID_SUCCESS,
  GET_TAG_BY_ID_FAIL,
} from '../constants/tagsConstants';

// Fetch paginated tags with optional search
export const listTags =
  ({
    page,
    limit,
    search,
  }: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: GET_TAGS_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const params = new URLSearchParams();
      if (page !== undefined) params.append('page', String(page));
      if (limit !== undefined) params.append('limit', String(limit));
      if (search) params.append('search', search);

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.get<{
        success: boolean;
        data: any[];
        metaData: { count: number };
        messages: string[];
      }>(`/api/tags?${params.toString()}`, config);

      dispatch({
        type: GET_TAGS_SUCCESS,
        payload: {
          tags: data.data,
          metaData: data.metaData,
        },
      });
    } catch (error: any) {
      dispatch({
        type: GET_TAGS_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to fetch tags',
      });
    }
  };

// Create a new tag (expects FormData)
export const createTag =
  (formData: FormData): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: CREATE_TAG_REQUEST });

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
      }>(`/api/tags`, formData, config);

      dispatch({
        type: CREATE_TAG_SUCCESS,
        payload: {
          tag: data.data,
        },
      });
    } catch (error: any) {
      dispatch({
        type: CREATE_TAG_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to create tag',
      });
    }
  };

// Update a tag by ID (expects partial tag data)
export const updateTag =
  (id: string | number, updateData: any): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: UPDATE_TAG_REQUEST });
      const {
        userLogin: { userInfo },
      } = getState();
      let config;
      let dataToSend = updateData;
      if (typeof updateData === 'object' && updateData instanceof FormData) {
        config = {
          headers: {
            Authorization: `Bearer ${userInfo?.token}`,
          },
        };
      } else {
        config = {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo?.token}`,
          },
        };
      }
      const { data } = await axiosInstance.put<{
        success: boolean;
        data: any;
        messages: string[];
      }>(`/api/tags/${id}`, dataToSend, config);
      dispatch({
        type: UPDATE_TAG_SUCCESS,
        payload: { tag: data.data },
      });
    } catch (error: any) {
      dispatch({
        type: UPDATE_TAG_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to update tag',
      });
    }
  };

// Delete a tag by ID
export const deleteTag =
  (id: string | number): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: DELETE_TAG_REQUEST });
      const {
        userLogin: { userInfo },
      } = getState();
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };
      await axiosInstance.delete(`/api/tags/${id}`, config);
      dispatch({
        type: DELETE_TAG_SUCCESS,
        payload: id,
      });
    } catch (error: any) {
      dispatch({
        type: DELETE_TAG_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to delete tag',
      });
    }
  };

// Fetch tag details by ID
export const getTagById =
  (id: string | number): ThunkAction<Promise<void>, RootState, unknown, any> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: GET_TAG_BY_ID_REQUEST });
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
      }>(`/api/tags/${id}`, config);
      dispatch({
        type: GET_TAG_BY_ID_SUCCESS,
        payload: data.data,
      });
    } catch (error: any) {
      dispatch({
        type: GET_TAG_BY_ID_FAIL,
        payload: error.response?.data?.messages?.[0] || error.message || 'Failed to fetch tag details',
      });
    }
  };
