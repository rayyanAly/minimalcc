import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getOrderKPIs, listOrders } from 'src/redux/actions/OrderActions';

import { AppDispatch, RootState } from 'src/redux/store';

export function useGetOrders() {
  const dispatch = useDispatch<AppDispatch>();

  const {
    loading,
    error,
    orders = [],
    metaData = {
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      pageSize: 10,
      sumOfOrdersAmount: 0,
    },
  } = useSelector((state: RootState) => state.orderList);

  useEffect(() => {
    dispatch(listOrders());
    // dispatch(getOrderKPIs());
  }, [dispatch]);

  const memoizedValue = useMemo(
    () => ({
      orders,
      ordersLoading: loading,
      ordersError: error,
      ordersValidating: false,
      ordersEmpty: !loading && !orders.length,
    }),
    [orders, loading, error]
  );

  return memoizedValue;
}

export function useGetProduct(productId: string) {
  // return {};
  const dispatch = useDispatch<AppDispatch>();

  // const { product, loading, error } = useSelector((state: RootState) => state.productDetail);

  // useEffect(() => {
  //   if (productId) {
  //     dispatch(getProduct(productId));
  //   }
  // }, [dispatch, productId]);

  const memoizedValue = useMemo(
    () => ({
      orders: {},
      ordersLoading: false,
      ordersError: false,
      ordersValidating: false,
    }),
    [false]
    // [product, loading, error]
  );

  return memoizedValue;
}

export function useSearchProducts(query: string) {
  // return {};
  const dispatch = useDispatch<AppDispatch>();

  // const { results = [], loading, error } = {};

  // useEffect(() => {
  //   if (query) {
  //     dispatch(searchProducts(query));
  //   }
  // }, [dispatch, query]);

  const memoizedValue = useMemo(
    () => ({
      searchResults: [],
      searchLoading: false,
      searchError: false,
      searchValidating: false,
      searchEmpty: false, //!loading && !results.length,
    }),
    [false]
    // [results, loading, error]
  );

  return memoizedValue;
}
