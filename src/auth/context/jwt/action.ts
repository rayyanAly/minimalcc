'use client';

import axios, { endpoints } from 'src/lib/axios';

import { setSession } from './utils';
import { JWT_STORAGE_KEY } from './constant';

// ----------------------------------------------------------------------

export type SignInParams = {
  email: string;
  password: string;
  createUser: boolean;
};

export type SignUpParams = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  name: string;
  createUser: boolean;
};

/** **************************************
 * Sign in
 *************************************** */
export const signInWithPassword = async ({
  email,
  password,
  createUser,
}: SignInParams): Promise<void> => {
  try {
    const params = { email, password };

    const { data } = await axios.post(endpoints.auth.signIn, params);
    if (!createUser) sessionStorage.setItem(JWT_STORAGE_KEY, data.token);

    return data;
  } catch (error) {
    console.error('Error during sign in:', error);
    throw error;
  }
};

/** **************************************
 * Sign up
 *************************************** */
export const signUp = async ({
  email,
  password,
  firstName,
  lastName,
  name,
  createUser,
}: SignUpParams): Promise<void> => {
  const params = {
    email,
    password,
    firstName,
    lastName,
    name,
  };

  try {
    const { data } = await axios.post(endpoints.auth.signUp, params);

    console.log('signup data==>', data.token);
    if (!data.token) {
      throw new Error('Access data.token not found in response');
    }
    if (!createUser) sessionStorage.setItem(JWT_STORAGE_KEY, data.token);
    return data;
  } catch (error) {
    console.log('Error during sign up:', error);
    throw error;
  }
};

/** **************************************
 * Sign out
 *************************************** */
export const signOut = async (): Promise<void> => {
  try {
    await setSession(null);
  } catch (error) {
    console.error('Error during sign out:', error);
    throw error;
  }
};
