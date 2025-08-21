// src/redux/reducers/postReducers.ts

import {
  GET_POSTS_REQUEST,
  GET_POSTS_SUCCESS,
  GET_POSTS_FAIL,
  CREATE_POST_REQUEST,
  CREATE_POST_SUCCESS,
  CREATE_POST_FAIL,
  GET_POSTS_RESET,
  POST_DETAILS_REQUEST,
  POST_DETAILS_SUCCESS,
  POST_DETAILS_FAIL,
  POST_DETAILS_RESET,
  UPDATE_POST_REQUEST,
  UPDATE_POST_SUCCESS,
  UPDATE_POST_FAIL,
  UPDATE_POST_RESET,
  DELETE_POST_REQUEST,
  DELETE_POST_SUCCESS,
  DELETE_POST_FAIL,
  DELETE_POST_RESET,
} from '../constants/postConstants';

// 1) List / Pagination
export interface PostListState {
  loading: boolean;
  success: boolean;
  posts: any[];
  metaData: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
  error?: string;
}

const postListInitial: PostListState = {
  loading: false,
  success: false,
  posts: [],
  metaData: {
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10,
  },
  error: undefined,
};

export const postListReducer = (
  state: PostListState = postListInitial,
  action: any
): PostListState => {
  switch (action.type) {
    case GET_POSTS_REQUEST:
      return { ...state, loading: true, error: undefined };

    case GET_POSTS_SUCCESS:
      return {
        ...state,
        loading: false,
        success: true,
        posts: action.payload.posts,
        metaData: action.payload.metaData,
      };

    case GET_POSTS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case GET_POSTS_RESET:
      return postListInitial;

    default:
      return state;
  }
};

// 2) Create
export interface PostCreateState {
  loading?: boolean;
  success: boolean;
  post: any | null;
  error?: string;
}

const postCreateInitial: PostCreateState = {
  success: false,
  post: null,
};

export const postCreateReducer = (
  state: PostCreateState = postCreateInitial,
  action: any
): PostCreateState => {
  switch (action.type) {
    case CREATE_POST_REQUEST:
      return { ...state, loading: true, error: undefined };

    case CREATE_POST_SUCCESS:
      return {
        loading: false,
        success: true,
        post: action.payload.data,
        error: undefined,
      };

    case CREATE_POST_FAIL:
      return {
        loading: false,
        success: false,
        post: null,
        error: action.payload,
      };
    case CREATE_POST_FAIL:
      return postCreateInitial;
    default:
      return state;
  }
};

export interface PostDetailsState {
  loading: boolean;
  post: any | null;
  error?: string;
}

const postDetailsInitial: PostDetailsState = {
  loading: false,
  post: null,
  error: undefined,
};

export const postDetailsReducer = (
  state: PostDetailsState = postDetailsInitial,
  action: any
): PostDetailsState => {
  switch (action.type) {
    case POST_DETAILS_REQUEST:
      return { ...state, loading: true, error: undefined };
    case POST_DETAILS_SUCCESS:
      return { loading: false, post: action.payload, error: undefined };
    case POST_DETAILS_FAIL:
      return { loading: false, post: null, error: action.payload };
    case POST_DETAILS_RESET:
      return postDetailsInitial;
    default:
      return state;
  }
};

interface PostUpdateState {
  loading: boolean;
  success: boolean;
  post: any | null;
  error?: string;
}

const postUpdateInitial: PostUpdateState = {
  loading: false,
  success: false,
  post: null,
  error: undefined,
};

export const postUpdateReducer = (state = postUpdateInitial, action: any): PostUpdateState => {
  switch (action.type) {
    case UPDATE_POST_REQUEST:
      return { ...state, loading: true, error: undefined };
    case UPDATE_POST_SUCCESS:
      return {
        loading: false,
        success: true,
        post: action.payload.post,
        error: undefined,
      };
    case UPDATE_POST_FAIL:
      return {
        loading: false,
        success: false,
        post: null,
        error: action.payload,
      };
    case UPDATE_POST_RESET:
      return postUpdateInitial;
    default:
      return state;
  }
};

// Delete post reducer
export const postDeleteReducer = (state = {}, action: any) => {
  switch (action.type) {
    case DELETE_POST_REQUEST:
      return { loading: true };
    case DELETE_POST_SUCCESS:
      return { loading: false, success: true, id: action.payload };
    case DELETE_POST_FAIL:
      return { loading: false, error: action.payload };
    case DELETE_POST_RESET:
      return {};
    default:
      return state;
  }
};
