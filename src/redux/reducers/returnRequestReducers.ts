import {
  RETURN_REQUEST_LIST_REQUEST,
  RETURN_REQUEST_LIST_SUCCESS,
  RETURN_REQUEST_LIST_FAIL,
  RETURN_REQUEST_CREATE_REQUEST,
  RETURN_REQUEST_CREATE_SUCCESS,
  RETURN_REQUEST_CREATE_FAIL,
  RETURN_REQUEST_UPDATE_REQUEST,
  RETURN_REQUEST_UPDATE_SUCCESS,
  RETURN_REQUEST_UPDATE_FAIL,
  RETURN_REQUEST_DELETE_REQUEST,
  RETURN_REQUEST_DELETE_SUCCESS,
  RETURN_REQUEST_DELETE_FAIL,
} from '../constants/ReturnRequestConstants';

export const returnRequestListReducer = (state = { returnRequests: [] }, action: any) => {
  switch (action.type) {
    case RETURN_REQUEST_LIST_REQUEST:
      return { loading: true, returnRequests: [] };
    case RETURN_REQUEST_LIST_SUCCESS:
      return { loading: false, returnRequests: action.payload };
    case RETURN_REQUEST_LIST_FAIL:
      return { loading: false, error: action.payload, returnRequests: [] };
    default:
      return state;
  }
};

export const returnRequestCreateReducer = (state = {}, action: any) => {
  switch (action.type) {
    case RETURN_REQUEST_CREATE_REQUEST:
      return { loading: true };
    case RETURN_REQUEST_CREATE_SUCCESS:
      return { loading: false, success: true, returnRequest: action.payload };
    case RETURN_REQUEST_CREATE_FAIL:
      return { loading: false, error: action.payload };
    default:
      return state;
  }
};

export const returnRequestUpdateReducer = (state = {}, action: any) => {
  switch (action.type) {
    case RETURN_REQUEST_UPDATE_REQUEST:
      return { loading: true };
    case RETURN_REQUEST_UPDATE_SUCCESS:
      return { loading: false, success: true, returnRequest: action.payload };
    case RETURN_REQUEST_UPDATE_FAIL:
      return { loading: false, error: action.payload };
    default:
      return state;
  }
};

export const returnRequestDeleteReducer = (state = {}, action: any) => {
  switch (action.type) {
    case RETURN_REQUEST_DELETE_REQUEST:
      return { loading: true };
    case RETURN_REQUEST_DELETE_SUCCESS:
      return { loading: false, success: true, id: action.payload };
    case RETURN_REQUEST_DELETE_FAIL:
      return { loading: false, error: action.payload };
    default:
      return state;
  }
}; 