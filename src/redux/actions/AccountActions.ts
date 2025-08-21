import { ThunkAction } from 'redux-thunk';
import { AnyAction } from 'redux';
import axios from 'axios';
import axiosInstance, { endpoints } from 'src/lib/axios';
import { RootState } from 'src/redux/store';
import {
  USER_DETAILS_FAIL,
  USER_DETAILS_REQUEST,
  USER_DETAILS_SUCCESS,
  USER_UPDATE_PROFILE_REQUEST,
  USER_UPDATE_PROFILE_SUCCESS,
  USER_UPDATE_PROFILE_FAIL,
  USER_LIST_REQUEST,
  USER_LIST_SUCCESS,
  USER_LIST_FAIL,
  USER_DELETE_REQUEST,
  USER_DELETE_SUCCESS,
  USER_DELETE_FAIL,
  USER_UPDATE_REQUEST,
  USER_UPDATE_SUCCESS,
  USER_UPDATE_FAIL,
  USER_UPDATE_PASSWORD_REQUEST,
  USER_UPDATE_PASSWORD_SUCCESS,
  USER_UPDATE_PASSWORD_FAIL,
  ADD_USER_REQUEST,
  ADD_USER_SUCCESS,
  ADD_USER_FAIL,
  ADD_USER_RESET,
  UPDATE_USER_PERMISSIONS_REQUEST,
  UPDATE_USER_PERMISSIONS_SUCCESS,
  UPDATE_USER_PERMISSIONS_FAIL,
  UPDATE_USER_PERMISSIONS_RESET,
} from '../constants/userConstants';
import { User } from '../reducers/userReducers';

type ThunkResult<R> = ThunkAction<R, RootState, unknown, AnyAction>;

// 1. Get User Details
export const getUserDetails =
  (id: string): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: USER_DETAILS_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const url = `${endpoints.accounts.details}/${id}`;
      const { data } = await axiosInstance.get<any>(url, config);

      dispatch({ type: USER_DETAILS_SUCCESS, payload: data.data });
    } catch (err: unknown) {
      const error = err as any;
      dispatch({
        type: USER_DETAILS_FAIL,
        payload: error.response?.data?.message ?? error.message ?? 'Something went wrong',
      });
    }
  };

// 2. Update User Profile
export const updateUserProfile =
  (user: Partial<User>): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: USER_UPDATE_PROFILE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      console.log('in userprofile action ==>', user);
      const { data } = await axiosInstance.put<User>('/api/users/profile', user, config);

      console.log('after updating ==>', data);

      dispatch({ type: USER_UPDATE_PROFILE_SUCCESS, payload: data });
    } catch (err: unknown) {
      const error = err as any;
      dispatch({
        type: USER_UPDATE_PROFILE_FAIL,
        payload: error.response?.data?.message ?? error.message ?? 'Something went wrong',
      });
    }
  };

// 3. List Users
export const listUsers = (): ThunkResult<Promise<void>> => async (dispatch, getState) => {
  try {
    dispatch({ type: USER_LIST_REQUEST });

    const {
      userLogin: { userInfo },
    } = getState();

    const config = {
      headers: {
        Authorization: `Bearer ${userInfo?.token}`,
      },
    };

    const { data } = await axiosInstance.get<any>('/api/users', config);
    dispatch({ type: USER_LIST_SUCCESS, payload: data?.data });
  } catch (err: unknown) {
    const error = err as any;
    dispatch({
      type: USER_LIST_FAIL,
      payload: error.response?.data?.message ?? error.message ?? 'Something went wrong',
    });
  }
};

// 4. Delete User
export const deleteUser =
  (id: string): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: USER_DELETE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      await axiosInstance.delete(`/api/users/${id}`, config);
      dispatch({ type: USER_DELETE_SUCCESS });
    } catch (err: unknown) {
      const error = err as any;
      dispatch({
        type: USER_DELETE_FAIL,
        payload: error.response?.data?.message ?? error.message ?? 'Something went wrong',
      });
    }
  };

// 5. Update User (Admin)
export const updateUser =
  (user: Partial<User> & { id: string }): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: USER_UPDATE_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.put<User>(`/api/users/${user.id}`, user, config);
      dispatch({ type: USER_UPDATE_SUCCESS, payload: data });
    } catch (err: unknown) {
      const error = err as any;
      dispatch({
        type: USER_UPDATE_FAIL,
        payload: error.response?.data?.message ?? error.message ?? 'Something went wrong',
      });
    }
  };

export const updateUserPassword =
  (passwords: { currentPassword: string; newPassword: string }): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: USER_UPDATE_PASSWORD_REQUEST });

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.put<User>('/api/users/password', passwords, config);

      dispatch({ type: USER_UPDATE_PASSWORD_SUCCESS });
    } catch (err: unknown) {
      const error = err as any;
      dispatch({
        type: USER_UPDATE_PASSWORD_FAIL,
        payload: error.response?.data?.message ?? error.message ?? 'Something went wrong',
      });
    }
  };

// Add User Action
export const addUser = (
  user: { name: string; email: string; password: string; role: 'admin' | 'suadmin' | 'user'; permissions?: any }
): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: ADD_USER_REQUEST });

      const allowedRoles = ['admin', 'suadmin', 'user'];
      if (!allowedRoles.includes(user.role)) {
        throw new Error('Invalid role. Role must be one of: admin, suadmin, user.');
      }

      const {
        userLogin: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.post('/api/users/add', user, config);
      dispatch({ type: ADD_USER_SUCCESS, payload: data });
    } catch (err: unknown) {
      const error = err as any;
      dispatch({
        type: ADD_USER_FAIL,
        payload: error.response?.data?.message ?? error.message ?? 'Something went wrong',
      });
    }
  };

// Update User Permissions
export const updateUserPermissions = (
  userId: string,
  permissions: any[]
): ThunkResult<Promise<void>> =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: UPDATE_USER_PERMISSIONS_REQUEST });
      const {
        userLogin: { userInfo },
      } = getState();
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };
      const { data } = await axiosInstance.put(`/api/users/${userId}/permissions`, { permissions }, config);
      dispatch({ type: UPDATE_USER_PERMISSIONS_SUCCESS, payload: data });
    } catch (err: unknown) {
      const error = err as any;
      dispatch({
        type: UPDATE_USER_PERMISSIONS_FAIL,
        payload: error.response?.data?.message ?? error.message ?? 'Something went wrong',
      });
    }
  };
