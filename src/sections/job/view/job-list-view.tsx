'use client';

import type { IJobFilters } from 'src/types/job';
import type { ICategory } from 'src/types/category';

import { orderBy } from 'es-toolkit';
import { useState, useCallback, useEffect, useMemo } from 'react';
import { useBoolean, useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Pagination, { paginationClasses } from '@mui/material/Pagination';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { JobList } from '../job-list';
import { JobSort } from '../job-sort';
import { JobFiltersResult } from '../job-filters-result';
import { CategorySearch } from '../job-search';

import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { listCategories } from 'src/redux/actions/CategoryActions';
import {
  CATEGORY_CREATE_RESET,
  CATEGORY_DETAILS_RESET,
  CATEGORY_IMAGE_UPLOAD_RESET,
  CATEGORY_UPDATE_RESET,
} from 'src/redux/constants/productCategoryConstants';
import AccessDenied from 'src/components/AccessDenied';

// ----------------------------------------------------------------------

export function JobListView() {
  const openFilters = useBoolean();
  const dispatch = useDispatch<AppDispatch>();

  // 1) grab the slice out of Redux
  const { loading, error, categoryListData } = useSelector(
    (state: RootState) => state.categoryList
  );
  const userLogin = useSelector((state: any) => state.userLogin);

  const { userInfo } = userLogin;
  const categories: ICategory[] = useMemo(() => categoryListData?.categories ?? [], [categoryListData?.categories]);
  const metaData = useMemo(() => categoryListData?.metaData ?? {
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    pageSize: 10,
  }, [categoryListData?.metaData]);

  // 3) pagination + sorting state
  const [page, setPage] = useState(metaData.currentPage);
  const [sortBy, setSortBy] = useState<'latest' | 'oldest'>('latest');

  // 4) re‐fetch whenever page changes
  useEffect(() => {
    const resetActions = [
      CATEGORY_IMAGE_UPLOAD_RESET,
      CATEGORY_CREATE_RESET,
      CATEGORY_UPDATE_RESET
    ];

    resetActions.forEach(action => dispatch({ type: action }));
    dispatch({ type: CATEGORY_DETAILS_RESET });
    dispatch(listCategories({ pageSize: metaData.pageSize, page })); // Refresh the list
  }, []);

  // 5) pagination callback with the exact signature MUI expects
  const handlePageChange = useCallback((_: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  }, []);

  const handleSortChange = useCallback((value: string) => {
    setSortBy(value as 'latest' | 'oldest');
  }, []);

  // 6) stub filters (not used here, but keeps layout unchanged)
  const filters = useSetState<IJobFilters>({
    roles: [],
    locations: [],
    benefits: [],
    experience: 'all',
    employmentTypes: [],
  });
  const { state: currentFilters } = filters;

  // 7) apply only sort (no slicing—JobList can take the full array)
  const dataFiltered = useMemo(() => {
    let filtered = [...categories];
    if (sortBy === 'latest') {
      filtered = orderBy(filtered, ['createdAt'], ['desc']);
    } else {
      filtered = orderBy(filtered, ['createdAt'], ['asc']);
    }
    return filtered;
  }, [categories, sortBy]);

  const canReset = false;
  const notFound = !loading && dataFiltered.length === 0;

  const renderBreadcrumbs = useMemo(() => (
    <CustomBreadcrumbs
      heading="List"
      links={[
        { name: 'Dashboard', href: paths.dashboard.root },
        { name: 'Category', href: paths.dashboard.category.root },
        { name: 'List' },
      ]}
      action={
        <Button
          component={RouterLink}
          href={paths.dashboard.category.new}
          variant="contained"
          startIcon={<Iconify icon="mingcute:add-line" />}
        >
          New Category
        </Button>
      }
      sx={{ mb: { xs: 3, md: 5 } }}
    />
  ), []);

  return (

    <>
      {!userInfo?.permissions?.categories?.view ? <AccessDenied /> : <>
        <DashboardContent>
          {renderBreadcrumbs}

          <Stack spacing={2.5} sx={{ mb: { xs: 3, md: 5 } }}>
            <Box
              sx={{
                gap: 3,
                display: 'flex',
                justifyContent: 'space-between',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-end', sm: 'center' },
              }}
            >
              <CategorySearch redirectPath={(id: string) => paths.dashboard.category.details(id)} />
              <JobSort
                sort={sortBy}
                onSort={handleSortChange}
                sortOptions={[
                  { value: 'latest', label: 'Latest' },
                  { value: 'oldest', label: 'Oldest' },
                ]}
              />
            </Box>
          </Stack>

          {loading && <p>Loading…</p>}
          {error && <p style={{ color: 'red' }}>{error}</p>}
          {notFound && <EmptyContent filled sx={{ py: 10 }} />}

          <JobList jobs={dataFiltered} />

          <Pagination
            page={page}
            count={metaData.totalPages}
            onChange={handlePageChange}
            sx={{
              mt: { xs: 8, md: 8 },
              [`& .${paginationClasses.ul}`]: { justifyContent: 'center' },
            }}
          />
        </DashboardContent>
      </>}

    </>

  );
}
