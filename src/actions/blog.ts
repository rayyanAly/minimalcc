// src/hooks/useGetPosts.ts
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { listPosts } from 'src/redux/actions/postActions';
import type { AppDispatch, RootState } from 'src/redux/store';

interface UseGetPostsProps {
  page?: number;
  limit?: number;
  search?: string;
  published?: boolean;
}

export function useGetPosts({ page = 1, limit = 10, search, published }: UseGetPostsProps = {}) {
  const dispatch = useDispatch<AppDispatch>();

  // grab from Redux slice
  const {
    posts,
    metaData,
    loading: postsLoading,
    error: postsError,
  } = useSelector((state: RootState) => state.postLists);

  // fire off the listPosts action whenever any param changes
  useEffect(() => {
    dispatch(listPosts({ page, limit, search, published }));
  }, [dispatch, page, limit, search, published]);

  // memoize for stable references
  return useMemo(
    () => ({
      posts,
      metaData,
      postsLoading,
      postsError,
      postsEmpty: !postsLoading && posts.length === 0,
    }),
    [posts, metaData, postsLoading, postsError]
  );
}

export function useGetPostDetail(id?: number | string) {
  const dispatch = useDispatch();
  // const {
  //   order: post,
  //   loading: postLoading,
  //   error: postError,
  // } = useSelector((state: RootState) => state.postDetails);

  // useEffect(() => {
  //   if (id) dispatch(getPostDetails(id));
  // }, [dispatch, id]);

  // return useMemo(
  //   () => ({
  //     post,
  //     postLoading,
  //     postError,
  //   }),
  //   [post, postLoading, postError]
  // );
}

export const useSearchPosts = (debouncedQuery: string) => {
  return { searchResults: {}, searchLoading: false };
};
