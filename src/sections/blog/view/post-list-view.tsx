'use client';

import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { orderBy } from 'es-toolkit';
import { useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { POST_SORT_OPTIONS } from 'src/_mock';
import { PostSort } from '../post-sort';
import { PostSearch } from '../post-search';
import { PostListHorizontal } from '../post-list-horizontal';

import { listPosts } from 'src/redux/actions/postActions';
import type { AppDispatch, RootState } from 'src/redux/store';
import type { IPostFilters, IPostItem } from 'src/types/blog';
import { POST_DETAILS_RESET } from 'src/redux/constants/postConstants';
import AccessDenied from 'src/components/AccessDenied';

export function PostListView() {
  const dispatch = useDispatch<AppDispatch>();

  // grab posts from redux
  const {
    posts,
    metaData,
    loading: postsLoading,
    error: postsError,
  } = useSelector((state: RootState) => state.postLists);
  const userLogin = useSelector((state: any) => state.userLogin);

  const { userInfo } = userLogin;
  const [sortBy, setSortBy] = useState('latest');
  const { state, setState } = useSetState<IPostFilters>({ publish: 'all' });

  // fetch whenever publish filter changes
  useEffect(() => {
    // map publish filter to boolean | undefined
    const published =
      state.publish === 'published' ? true : state.publish === 'draft' ? false : undefined;

    dispatch(
      listPosts({
        page: 1,
        limit: metaData.pageSize,
        published,
      })
    );
    // dispatch({ type: POST_DETAILS_RESET });
  }, [dispatch, state.publish, metaData.pageSize]);

  const refreshPosts = useCallback(() => {
    const published =
      state.publish === 'published' ? true : state.publish === 'draft' ? false : undefined;
    dispatch(
      listPosts({
        page: 1,
        limit: metaData.pageSize,
        published,
      })
    );
  }, [dispatch, state.publish, metaData.pageSize]);

  const dataFiltered = applyFilter({
    inputData: posts,
    filters: state,
    sortBy,
  });

  const handleFilterPublish = useCallback(
    (_: React.SyntheticEvent, newValue: string) => {
      setState({ publish: newValue });
    },
    [setState]
  );

  return (
    <>

      {!userInfo?.permissions?.posts?.view ? <AccessDenied /> : <>
        <DashboardContent>
          <CustomBreadcrumbs
            heading="List"
            links={[
              { name: 'Dashboard', href: paths.dashboard.root },
              { name: 'Blog', href: paths.dashboard.post.root },
              { name: 'List' },
            ]}
            action={
              <Button
                component={RouterLink}
                href={paths.dashboard.post.new}
                variant="contained"
                startIcon={<Iconify icon="mingcute:add-line" />}
              >
                New post
              </Button>
            }
            sx={{ mb: { xs: 3, md: 5 } }}
          />

          <Box
            sx={{
              gap: 3,
              display: 'flex',
              mb: { xs: 3, md: 5 },
              justifyContent: 'space-between',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-end', sm: 'center' },
            }}
          >
            <PostSearch redirectPath={(title: string) => paths.dashboard.post.details(title)} />
            <PostSort
              sort={sortBy}
              onSort={(newValue: string) => setSortBy(newValue)}
              sortOptions={POST_SORT_OPTIONS}
            />
          </Box>

          <Tabs value={state.publish} onChange={handleFilterPublish} sx={{ mb: { xs: 3, md: 5 } }}>
            {['all', 'published', 'draft'].map((tab) => (
              <Tab
                key={tab}
                iconPosition="end"
                value={tab}
                label={tab}
                icon={
                  <Label
                    variant={tab === 'all' || tab === state.publish ? 'filled' : 'soft'}
                    color={tab === 'published' ? 'info' : 'default'}
                  >
                    {tab === 'all' && posts.length}
                    {tab === 'published' && posts.filter((p) => p.isPublished).length}
                    {tab === 'draft' && posts.filter((p) => !p.isPublished).length}
                  </Label>
                }
                sx={{ textTransform: 'capitalize' }}
              />
            ))}
          </Tabs>

          <PostListHorizontal posts={dataFiltered as any[]} loading={postsLoading} error={postsError} onDelete={refreshPosts} />
        </DashboardContent>
      </>}
    </>

  );
}

type ApplyFilterProps = {
  inputData?: any[];
  filters: IPostFilters;
  sortBy: string;
};

function applyFilter({ inputData, filters, sortBy }: ApplyFilterProps): any[] {
  // ensure inputData is always iterable
  const dataArray = Array.isArray(inputData) ? inputData : [];
  let data = [...dataArray];

  if (sortBy === 'latest') {
    data = orderBy(data, ['createdAt'], ['desc']);
  } else if (sortBy === 'oldest') {
    data = orderBy(data, ['createdAt'], ['asc']);
  } else if (sortBy === 'popular') {
    data = orderBy(data, ['totalViews'], ['desc']);
  }

  if (filters.publish !== 'all') {
    const isPub = filters.publish === 'published';
    data = data.filter((post) => post.isPublished === isPub);
  }

  return data;
}
