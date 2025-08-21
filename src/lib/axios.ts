import axios, { AxiosRequestConfig } from 'axios';

const LOCALHOST_URL = process.env.NEXT_PUBLIC_LOCALHOST_URL!;
const DEV_URL = process.env.NEXT_PUBLIC_DEV_URL!;

// Create the instance without a baseURL
const axiosInstance = axios.create();

axiosInstance.interceptors.request.use((config) => {
  // Use localhost for users/products APIs 
  // console.log('in axios ==>', config);
  if (
    config.url?.startsWith('/api/users') ||
    config.url?.startsWith('/api/products') ||
    config.url?.startsWith('/api/category') ||
    config.url?.startsWith('/api/orders') ||
    config.url?.startsWith('/api/coupons') ||
    config.url?.startsWith('/api/post') ||
    config.url?.startsWith('/api/tags') ||
    config.url?.startsWith('/api/coupons') ||
    config.url?.startsWith('/api/notifications') ||
    config.url?.startsWith('/api/feedback') ||
    config.url?.startsWith('/api/return-request') || 
    config.url?.startsWith('/api/productlogs')

  ) {
    config.baseURL = LOCALHOST_URL;
  } else {
    config.baseURL = DEV_URL;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject((error.response && error.response.data) || 'Something went wrong!')
);

export default axiosInstance;

// ----------------------------------------------------------------------

export const fetcher = async (args: string | [string, AxiosRequestConfig]) => {
  try {
    const [url, config] = Array.isArray(args) ? args : [args];
    const res = await axiosInstance.get(url, { ...config });
    return res.data;
  } catch (error) {
    console.error('Failed to fetch:', error);
    throw error;
  }
};

// ----------------------------------------------------------------------

// export const endpoints = {
//   chat: '/api/chat',
//   kanban: '/api/kanban',
//   calendar: '/api/calendar',
//   auth: {
//     me: '/api/users',
//     signIn: '/api/users/login',
//     signUp: '/api/users',
//   },
//   mail: {
//     list: '/api/mail/list',
//     details: '/api/mail/details',
//     labels: '/api/mail/labels',
//   },
//   post: {
//     list: '/api/post/list',
//     details: '/api/post/details',
//     latest: '/api/post/latest',
//     search: '/api/post/search',
//   },
//   product: {
//     list: '/api/product/list',
//     details: '/api/product/details',
//     search: '/api/product/search',
//   },
//   accounts: {
//     details: '/api/users',
//   },
// };

export const endpoints = {
  chat: '/api/chat',
  kanban: '/api/kanban',
  calendar: '/api/calendar',
  auth: {
    me: '/api/users',
    signIn: '/api/users/login',
    signUp: '/api/users',
  },
  mail: {
    list: '/api/mail/list',
    details: '/api/mail/details',
    labels: '/api/mail/labels',
  },
  post: {
    list: '/api/post',
    details: '/api/post',
    latest: '/api/post',
    search: '/api/post',
  },
  product: {
    list: '/api/products/list',
    details: '/api/products/list',
    search: '/api/products/list',
  },
  category: {
    list: '/api/category/list',
    details: '/api/category/list',
    search: '/api/category/list',
  },
  coupons: {
    list: '/api/coupons/list',
    details: '/api/coupons/list',
    search: '/api/coupons/list',
  },
  accounts: {
    details: '/api/users',
  },
};
