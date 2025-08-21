import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { listProducts } from 'src/redux/actions/ProductActions';

import { AppDispatch, RootState } from 'src/redux/store';
import { IProductItem } from 'src/types/product';

export function useGetProducts() {
  const dispatch = useDispatch<AppDispatch>();

  const { productData, loading, error } = useSelector((state: RootState) => state.productList);

  useEffect(() => {
    dispatch(listProducts());
  }, [dispatch]);

  const memoizedValue = useMemo(
    () => ({
      products: productData?.products ?? [],
      productsLoading: loading,
      productsError: error,
      productsValidating: false,
      productsEmpty: !loading && (!productData?.products || productData.products?.length === 0),
      metadata:productData?.metaData
    }),
    [productData?.products, loading, error,
      productData?.metaData]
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
      product: {},
      productLoading: false,
      productError: false,
      productValidating: false,
    }),
    [false]
    // [product, loading, error]
  );

  return memoizedValue;
}

export function useSearchProducts(query: string) {
  const dispatch = useDispatch<AppDispatch>();

  const { productData, loading, error } = useSelector((state: RootState) => state.productList);

  useEffect(() => {
    if (query) {
      dispatch(listProducts(-1, 1, query));
    }
  }, [dispatch, query]);

  const memoizedValue = useMemo(
    () => ({
      searchResults: productData?.products,
      searchLoading: loading,
      searchError: error,
      searchValidating: false,
      searchEmpty: !loading && !productData?.products?.length,
    }),
    [productData?.products, loading, error]
  );

  return memoizedValue;
}
