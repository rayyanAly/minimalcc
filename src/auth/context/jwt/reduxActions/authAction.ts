/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// actions/userActions.ts

import axios from 'axios';
import { AnyAction } from 'redux';
import { ThunkAction } from 'redux-thunk';
import {
  USER_LOGIN_FAIL,
  USER_LOGIN_REQUEST,
  USER_LOGIN_RESET,
  USER_LOGIN_SUCCESS,
  USER_LOGOUT,
  USER_REGISTER_FAIL,
  USER_REGISTER_REQUEST,
  USER_REGISTER_RESET,
  USER_REGISTER_SUCCESS,
} from 'src/redux/constants/userConstants';
import { RootState } from 'src/redux/store';
import { signInWithPassword, signOut, signUp } from '../action';

// Type for Thunk Result
type ThunkResult<R> = ThunkAction<R, RootState, unknown, AnyAction>;

// Login Action
export const login =
  (email: string, password: string): ThunkResult<Promise<void>> =>
  async (dispatch) => {
    try {
      dispatch({ type: USER_LOGIN_REQUEST });

      // console.log('User Actions ==> ', { email, password });

      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };

      const data = await signInWithPassword({ email, password, createUser: false });

      dispatch({ type: USER_LOGIN_SUCCESS, payload: data });
      localStorage.setItem('userInfo', JSON.stringify(data));
    } catch (err: any) {
      dispatch({
        type: USER_LOGIN_FAIL,
        payload: err.response?.data?.message || err.message,
      });
    }
  };

// Logout Action
export const logout = (): ThunkResult<void> => async (dispatch) => {
  localStorage.removeItem('userInfo');
  dispatch({ type: USER_LOGOUT });
  dispatch({ type: USER_LOGIN_RESET });
  dispatch({ type: USER_REGISTER_RESET });
  await signOut();
};

// Register Action
export const register =
  (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    createUser: boolean
  ): ThunkResult<Promise<void>> =>
  async (dispatch) => {
    try {
      dispatch({ type: USER_REGISTER_REQUEST });

      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };
      const data = await signUp({
        firstName,
        lastName,
        email,
        password,
        name: firstName + ' ' + lastName,
        createUser: createUser,
      });
      //   const { data } = await axios.post(`${API_BASE_URL}/users`, { name, email, password }, config);
      if (!createUser) {
        dispatch({ type: USER_REGISTER_SUCCESS, payload: data });
        dispatch({ type: USER_LOGIN_SUCCESS, payload: data });
        localStorage.setItem('userInfo', JSON.stringify(data));
      }
    } catch (err: any) {
      dispatch({
        type: USER_REGISTER_FAIL,
        payload: err.response?.data?.message || err.message,
      });
    }
  };
