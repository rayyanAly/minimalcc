// src/actions/categoryActions.ts

import { ICategory } from 'src/types/category';
import {
  CATEGORY_LIST_REQUEST,
  CATEGORY_LIST_SUCCESS,
  CATEGORY_LIST_FAIL,
  CATEGORY_DETAILS_REQUEST,
  CATEGORY_DETAILS_SUCCESS,
  CATEGORY_DETAILS_FAIL,
  CATEGORY_CREATE_REQUEST,
  CATEGORY_CREATE_SUCCESS,
  CATEGORY_CREATE_FAIL,
  CATEGORY_UPDATE_REQUEST,
  CATEGORY_UPDATE_SUCCESS,
  CATEGORY_UPDATE_FAIL,
  CATEGORY_DELETE_REQUEST,
  CATEGORY_DELETE_SUCCESS,
  CATEGORY_DELETE_FAIL,
  CATEGORY_IMAGE_UPLOAD_REQUEST,
  CATEGORY_IMAGE_UPLOAD_SUCCESS,
  CATEGORY_IMAGE_UPLOAD_FAIL,
  CATEGORY_IMAGE_DELETE_REQUEST,
  CATEGORY_IMAGE_DELETE_SUCCESS,
  CATEGORY_IMAGE_DELETE_FAIL,
  ALL_CATEGORY_LIST_REQUEST,
  ALL_CATEGORY_LIST_SUCCESS,
  ALL_CATEGORY_LIST_FAIL,
  ALL_CATEGORY_LIST_RESET,
} from '../constants/productCategoryConstants';
import { ThunkAction } from 'redux-thunk';
import { RootState } from '../store';
import { AnyAction } from 'redux';
import axiosInstance from 'src/lib/axios';
import { toast } from 'src/components/snackbar';

const API_URL = '/api/category';
type ThunkResult<R> = ThunkAction<R, RootState, unknown, AnyAction>;

/**
 * 1. List categories
 */
export const listCategories =
  (
    {
    pageSize = 10,
    page = 1,
    search = '',
    parentCategory = false,     // replaces the old “badge” param
    withSub = true,          // toggle to include sub-categories
    }: {
      page?: number;
      pageSize?: number;
      search?: string;
      parentCategory?: boolean;
      withSub?: boolean;
    } = {}
  ): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: CATEGORY_LIST_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
        params: {
          page, // 1-based, as backend expects
          pageSize, // not limit
          search,
          withSub: withSub ? '1' : undefined,
          parentCategory: parentCategory || false,
        },
      };

      // Use correct params, do not hardcode limit=100
      const url = `${API_URL}/all`;
      const {
        data: { data, metaData },
      } = await axiosInstance.get(url, config);

      dispatch({
        type: CATEGORY_LIST_SUCCESS,
        payload: { categories: data, metaData },
      });
    } catch (err: any) {
      dispatch({
        type: CATEGORY_LIST_FAIL,
        payload:
          err.response?.data?.message ??
          err.message ??
          'Something went wrong',
      });
    }
  };

/**
 * 2. Category details
 */
export const getCategoryDetails =
  (id: number): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: CATEGORY_DETAILS_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const url = `${API_URL}/${id}`;
      const { data: resp } = await axiosInstance.get<{
        success: boolean;
        data: ICategory;
      }>(url, config);

      dispatch({
        type: CATEGORY_DETAILS_SUCCESS,
        payload: resp.data,
      });
    } catch (err: any) {
      dispatch({
        type: CATEGORY_DETAILS_FAIL,
        payload: err.response?.data?.message ?? err.message ?? 'Something went wrong',
      });
    }
  };

/**
 * 3. Create a new category
 */
export const createCategory =
  (categoryData: Partial<ICategory>): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: CATEGORY_CREATE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data: resp } = await axiosInstance.post<{
        success: boolean;
        data: ICategory;
      }>(API_URL, categoryData, config);

      dispatch({
        type: CATEGORY_CREATE_SUCCESS,
        payload: resp.data,
      });
    } catch (err: any) {
      dispatch({
        type: CATEGORY_CREATE_FAIL,
        payload: err.response?.data?.message ?? err.message ?? 'Something went wrong',
      });
    }
  };

/**
 * 4. Update an existing category
 */
export const updateCategory =
  (
    id: number,
    categoryData:any,
    sizes: any,
    colors: any
  ): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: CATEGORY_UPDATE_REQUEST });
      console.log('In update category ==>',categoryData);
      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const url = `${API_URL}/${id}`;
      const { data: resp } = await axiosInstance.put<{
        success: boolean;
        data: ICategory;
      }>(url, categoryData, config);

      console.log(
        'Size array ==>',
        sizes.map((item: any, idx: any) => {
          return item;
        })
      );
      // 2) update sizes
      if (Array.isArray(sizes) && sizes.length) {
        const sizeUrl = `${API_URL}/${id}/sizes`;
        await Promise.all(sizes.map((s) => axiosInstance.post(sizeUrl, { name: s }, config)));
      }

      // 3) update colors
      if (Array.isArray(colors) && colors.length) {
        const colorUrl = `${API_URL}/${id}/colors`;
        await Promise.all(colors.map((c) => axiosInstance.post(colorUrl, { name: c }, config)));
      }

      dispatch({
        type: CATEGORY_UPDATE_SUCCESS,
        payload: resp.data,
      });
    } catch (err: any) {
      console.log('Error in update category ==>', err);
      dispatch({
        type: CATEGORY_UPDATE_FAIL,
        payload: err.response?.data?.message ?? err.message ?? 'Something went wrong',
      });
    }
  };

/**
 * 5. Delete (soft‐delete) a category
 */
export const deleteCategory =
  (id: number): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: CATEGORY_DELETE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const url = `${API_URL}/${id}`;
      await axiosInstance.delete(url, config);

      dispatch({ type: CATEGORY_DELETE_SUCCESS });
    } catch (err: any) {
      dispatch({
        type: CATEGORY_DELETE_FAIL,
        payload: err.response?.data?.message ?? err.message ?? 'Something went wrong',
      });
    }
  };

// Upload category image
export const uploadCategoryImage =
  (id: number, file: File): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: CATEGORY_IMAGE_UPLOAD_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();
      const formData = new FormData();
      formData.append('image', file);

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.patch(`/api/category/${id}/image`, formData, config);

      dispatch({ type: CATEGORY_IMAGE_UPLOAD_SUCCESS, payload: data.data });
    } catch (err: any) {
      dispatch({
        type: CATEGORY_IMAGE_UPLOAD_FAIL,
        payload: err.response?.data?.message ?? err.message ?? 'Image upload failed',
      });
    }
  };

// Delete category image
export const deleteCategoryImage =
  (id: number): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: CATEGORY_IMAGE_DELETE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();
      const config = {
        headers: { Authorization: `Bearer ${userInfo?.token}` },
      };

      await axiosInstance.delete(`/api/categories/${id}/image`, config);

      dispatch({ type: CATEGORY_IMAGE_DELETE_SUCCESS });
    } catch (err: any) {
      dispatch({
        type: CATEGORY_IMAGE_DELETE_FAIL,
        payload: err.response?.data?.message ?? err.message ?? 'Image delete failed',
      });
    }
  };

/**
 * PATCH: Publish/unpublish a category
 */
export const patchCategoryPublished = (id: number, published: boolean): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      const {
        userLogin: { userInfo },
      } = getState();
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };
      const url = `${API_URL}/${id}`;
      await axiosInstance.patch(url, { published }, config);
      toast.success(`Category ${published ? 'published' : 'unpublished'} successfully!`);
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? err.message ?? 'Failed to update published state');
    }
  };

/**
 * List all categories with pagination (for admin, etc.)
 */
export const listAllCategories =
  ({
    pageSize = 10,
    page = 1,
    search = '',
    parentCategory = '',
    withSub = true,
  }: {
    page?: number;
    pageSize?: number;
    search?: string;
    parentCategory?: string;
    withSub?: boolean;
  } = {}): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: ALL_CATEGORY_LIST_REQUEST });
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
          search,
          withSub: withSub ? '1' : undefined,
          parentCategory: parentCategory || undefined,
        },
      };
      const url = `/api/category/all-list`;
      const {
        data: { data, metaData },
      } = await axiosInstance.get(url, config);
      dispatch({
        type: ALL_CATEGORY_LIST_SUCCESS,
        payload: { categories: data, metaData },
      });
    } catch (err: any) {
      dispatch({
        type: ALL_CATEGORY_LIST_FAIL,
        payload:
          err.response?.data?.message ??
          err.message ??
          'Something went wrong',
      });
    }
  };
