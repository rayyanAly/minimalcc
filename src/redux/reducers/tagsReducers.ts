import {
  GET_TAGS_REQUEST,
  GET_TAGS_SUCCESS,
  GET_TAGS_FAIL,
  CREATE_TAG_REQUEST,
  CREATE_TAG_SUCCESS,
  CREATE_TAG_FAIL,
  CREATE_TAG_RESET,
  GET_TAGS_RESET,
  UPDATE_TAG_REQUEST,
  UPDATE_TAG_SUCCESS,
  UPDATE_TAG_FAIL,
  UPDATE_TAG_RESET,
  DELETE_TAG_REQUEST,
  DELETE_TAG_SUCCESS,
  DELETE_TAG_FAIL,
  DELETE_TAG_RESET,
  GET_TAG_BY_ID_REQUEST,
  GET_TAG_BY_ID_SUCCESS,
  GET_TAG_BY_ID_FAIL,
  GET_TAG_BY_ID_RESET,
} from '../constants/tagsConstants';

// 1) tagsListReducer handles listing / pagination
export interface TagListState {
  loading: boolean;
  success: boolean;
  tags: any[];
  metaData: {
    count: number;
  };
  error?: string;
}

const tagListInitial: TagListState = {
  loading: false,
  success: false,
  tags: [],
  metaData: { count: 0 },
  error: undefined,
};

export const tagListReducer = (state: TagListState = tagListInitial, action: any): TagListState => {
  switch (action.type) {
    case GET_TAGS_REQUEST:
      return { ...state, loading: true, error: undefined };
    case GET_TAGS_SUCCESS:
      return {
        ...state,
        loading: false,
        success: true,
        tags: action.payload.tags,
        metaData: action.payload.metaData,
      };
    case GET_TAGS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case GET_TAGS_RESET:
      return tagListInitial;
    default:
      return state;
  }
};

// 2) tagCreateReducer handles creating a new tag
export interface TagCreateState {
  loading?: boolean;
  success: boolean;
  tag: any | null;
  error?: string;
}

const tagCreateInitial: TagCreateState = {
  success: false,
  tag: null,
};

export const tagCreateReducer = (
  state: TagCreateState = tagCreateInitial,
  action: any
): TagCreateState => {
  switch (action.type) {
    case CREATE_TAG_REQUEST:
      return { ...state, loading: true, error: undefined };
    case CREATE_TAG_SUCCESS:
      return {
        loading: false,
        success: true,
        tag: action.payload.tag,
        error: undefined,
      };
    case CREATE_TAG_FAIL:
      return {
        loading: false,
        success: false,
        tag: null,
        error: action.payload,
      };
    case CREATE_TAG_RESET:
      return tagCreateInitial;
    default:
      return state;
  }
};

// 3) tagUpdateReducer handles updating a tag
export interface TagUpdateState {
  loading?: boolean;
  success: boolean;
  tag: any | null;
  error?: string;
}

const tagUpdateInitial: TagUpdateState = {
  success: false,
  tag: null,
};

export const tagUpdateReducer = (
  state: TagUpdateState = tagUpdateInitial,
  action: any
): TagUpdateState => {
  switch (action.type) {
    case UPDATE_TAG_REQUEST:
      return { ...state, loading: true, error: undefined };
    case UPDATE_TAG_SUCCESS:
      return {
        loading: false,
        success: true,
        tag: action.payload.tag,
        error: undefined,
      };
    case UPDATE_TAG_FAIL:
      return {
        loading: false,
        success: false,
        tag: null,
        error: action.payload,
      };
    case UPDATE_TAG_RESET:
      return tagUpdateInitial;
    default:
      return state;
  }
};

// 4) tagDeleteReducer handles deleting a tag
export interface TagDeleteState {
  loading?: boolean;
  success: boolean;
  id?: string | number;
  error?: string;
}

const tagDeleteInitial: TagDeleteState = {
  success: false,
};

export const tagDeleteReducer = (
  state: TagDeleteState = tagDeleteInitial,
  action: any
): TagDeleteState => {
  switch (action.type) {
    case DELETE_TAG_REQUEST:
      return { ...state, loading: true, error: undefined };
    case DELETE_TAG_SUCCESS:
      return {
        loading: false,
        success: true,
        id: action.payload,
        error: undefined,
      };
    case DELETE_TAG_FAIL:
      return {
        loading: false,
        success: false,
        error: action.payload,
      };
    case DELETE_TAG_RESET:
      return tagDeleteInitial;
    default:
      return state;
  }
};

// 5) tagDetailsReducer handles fetching a tag by id
export interface TagDetailsState {
  loading?: boolean;
  tag: any | null;
  error?: string;
}

const tagDetailsInitial: TagDetailsState = {
  loading: false,
  tag: null,
};

export const tagDetailsReducer = (
  state: TagDetailsState = tagDetailsInitial,
  action: any
): TagDetailsState => {
  switch (action.type) {
    case GET_TAG_BY_ID_REQUEST:
      return { ...state, loading: true, error: undefined };
    case GET_TAG_BY_ID_SUCCESS:
      return { loading: false, tag: action.payload, error: undefined };
    case GET_TAG_BY_ID_FAIL:
      return { loading: false, tag: null, error: action.payload };
    case GET_TAG_BY_ID_RESET:
      return tagDetailsInitial;
    default:
      return state;
  }
};
