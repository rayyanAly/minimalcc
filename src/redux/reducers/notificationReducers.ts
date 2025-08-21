import {
  NOTIFICATION_LIST_REQUEST,
  NOTIFICATION_LIST_SUCCESS,
  NOTIFICATION_LIST_FAIL,
  NOTIFICATION_CREATE_REQUEST,
  NOTIFICATION_CREATE_SUCCESS,
  NOTIFICATION_CREATE_FAIL,
  NOTIFICATION_UPDATE_REQUEST,
  NOTIFICATION_UPDATE_SUCCESS,
  NOTIFICATION_UPDATE_FAIL,
  NOTIFICATION_DELETE_REQUEST,
  NOTIFICATION_DELETE_SUCCESS,
  NOTIFICATION_DELETE_FAIL,
} from '../constants/NotificationConstants';

export const notificationListReducer = (state = { notifications: [] }, action: any) => {
  switch (action.type) {
    case NOTIFICATION_LIST_REQUEST:
      return { loading: true, notifications: [] };
    case NOTIFICATION_LIST_SUCCESS:
      return { loading: false, notifications: action.payload };
    case NOTIFICATION_LIST_FAIL:
      return { loading: false, error: action.payload, notifications: [] };
    default:
      return state;
  }
};

export const notificationCreateReducer = (state = {}, action: any) => {
  switch (action.type) {
    case NOTIFICATION_CREATE_REQUEST:
      return { loading: true };
    case NOTIFICATION_CREATE_SUCCESS:
      return { loading: false, success: true, notification: action.payload };
    case NOTIFICATION_CREATE_FAIL:
      return { loading: false, error: action.payload };
    default:
      return state;
  }
};

export const notificationUpdateReducer = (state = {}, action: any) => {
  switch (action.type) {
    case NOTIFICATION_UPDATE_REQUEST:
      return { loading: true };
    case NOTIFICATION_UPDATE_SUCCESS:
      return { loading: false, success: true, notification: action.payload };
    case NOTIFICATION_UPDATE_FAIL:
      return { loading: false, error: action.payload };
    default:
      return state;
  }
};

export const notificationDeleteReducer = (state = {}, action: any) => {
  switch (action.type) {
    case NOTIFICATION_DELETE_REQUEST:
      return { loading: true };
    case NOTIFICATION_DELETE_SUCCESS:
      return { loading: false, success: true, id: action.payload };
    case NOTIFICATION_DELETE_FAIL:
      return { loading: false, error: action.payload };
    default:
      return state;
  }
}; 