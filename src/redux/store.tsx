import { configureStore } from '@reduxjs/toolkit';

import {
  userDeleteReducer,
  userDetailReducer,
  userListReducer,
  userLoginReducer,
  userRegisterReducer,
  userUpdateProfileReducer,
  userUpdateReducer, addUserReducer,
  userPermissionsReducer,
} from './reducers/userReducers';
import {
  createProductReducer,
  productDeleteReducer,
  productDetailReducer,
  productListReducer,
  productUpdateReducer,
  productListByCategoryReducer,
  productLogsReducer,
  productKpiReducer,
} from './reducers/productReducers';
import {
  allCategoryListReducer,
  categoryDetailsReducer,
  categoryImageReducer,
  categoryListReducer,
  categoryOperationReducer,
} from './reducers/productCategoryReducer';
import {
  orderDeleteReducer,
  orderDetailsReducer,
  orderKPIReducer,
  orderListReducer,
  orderUpdateReducer,
  orderLogsReducer,
} from './reducers/orderReducers';
import {
  postCreateReducer,
  postDetailsReducer,
  postListReducer,
  postUpdateReducer,
  postDeleteReducer,
} from './reducers/postReducers';
import { tagCreateReducer, tagListReducer, tagUpdateReducer, tagDeleteReducer, tagDetailsReducer } from './reducers/tagsReducers';
import {
  couponListReducer,
  couponDetailsReducer,
  couponCreateReducer,
  couponUpdateReducer,
  couponDeleteReducer,
} from './reducers/couponReducers';
import {
  notificationListReducer,
  notificationCreateReducer,
  notificationUpdateReducer,
  notificationDeleteReducer,
} from './reducers/notificationReducers';
import { feedbackCreateReducer, feedbackDeleteReducer, feedbackListReducer, feedbackUpdateReducer } from './reducers/feedbackReducers';
import { returnRequestListReducer, returnRequestCreateReducer, returnRequestUpdateReducer, returnRequestDeleteReducer } from './reducers/returnRequestReducers';

const isBrowser = typeof window !== 'undefined';

const userInfoFromStorage =
  isBrowser && localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo') as string)
    : null;

const initialState = {
  userLogin: { userInfo: userInfoFromStorage },
};

export const store = configureStore({
  reducer: {
    // User reducers
    userLogin: userLoginReducer,
    userRegister: userRegisterReducer,
    userDetailState: userDetailReducer,
    userUpdateProfile: userUpdateProfileReducer,
    userList: userListReducer,
    userDelete: userDeleteReducer,
    userUpdate: userUpdateReducer,
    userAdd: addUserReducer,
    userPermissions: userPermissionsReducer,

    // product reducers
    productList: productListReducer,
    productDetail: productDetailReducer,
    createProduct: createProductReducer,
    updateProduct: productUpdateReducer,
    deleteProduct: productDeleteReducer,
    productListByCategory: productListByCategoryReducer,
    productLogs: productLogsReducer,
    productKpis: productKpiReducer,

    // category reducers
    categoryList: categoryListReducer,
    categoryDetail: categoryDetailsReducer,
    createCategory: categoryOperationReducer,
    categoryImage: categoryImageReducer,
    allCategoryData: allCategoryListReducer,
    // Removed categoryDeleteReducer as it does not exist or is incorrectly named

    // orders
    orderList: orderListReducer,
    orderDetail: orderDetailsReducer,
    orderDelete: orderDeleteReducer,
    orderUpdate: orderUpdateReducer,
    orderKpis: orderKPIReducer,
    orderLogs: orderLogsReducer,

    // posts
    postLists: postListReducer,
    createPost: postCreateReducer,
    postDetail: postDetailsReducer,
    updatePost: postUpdateReducer,
    deletePost: postDeleteReducer,

    // tags
    tagsList: tagListReducer,
    createTags: tagCreateReducer,
    updateTag: tagUpdateReducer,
    deleteTag: tagDeleteReducer,
    tagDetails: tagDetailsReducer,

    // coupon reducers
    couponList: couponListReducer,
    couponDetail: couponDetailsReducer,
    createCoupon: couponCreateReducer,
    updateCoupon: couponUpdateReducer,
    deleteCoupon: couponDeleteReducer,

    // notification reducers
    notificationList: notificationListReducer,
    createNotification: notificationCreateReducer,
    updateNotification: notificationUpdateReducer,
    deleteNotification: notificationDeleteReducer,

    // feedback reducers
    feedbackList: feedbackListReducer,
    createFeedback: feedbackCreateReducer,
    updateFeedback: feedbackUpdateReducer,
    deleteFeedback: feedbackDeleteReducer,

    // return request reducers
    returnRequestList: returnRequestListReducer,
    createReturnRequest: returnRequestCreateReducer,
    updateReturnRequest: returnRequestUpdateReducer,
    deleteReturnRequest: returnRequestDeleteReducer,

    allCategoryList: allCategoryListReducer,

  },
  preloadedState: initialState,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
