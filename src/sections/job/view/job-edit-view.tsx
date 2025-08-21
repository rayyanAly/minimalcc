'use client';

import type { IJobItem } from 'src/types/job';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { JobNewEditForm } from '../job-new-edit-form';
import { ICategory } from 'src/types/category';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { useEffect } from 'react';
import { getCategoryDetails, listCategories } from 'src/redux/actions/CategoryActions';
import AccessDenied from 'src/components/AccessDenied';

// ----------------------------------------------------------------------

type Props = {
  id?: string;
};

export function JobEditView({ id }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const categoryDetailData = useSelector((state: any) => state.categoryDetail);
  const { category, loading } = categoryDetailData;
  const userLogin = useSelector((state: any) => state.userLogin);

  const { userInfo } = userLogin;
  useEffect(() => {
    if (id) {
      dispatch(getCategoryDetails(Number(id)));
      // dispatch(listCategories({ parentCategory: true }));

    }
  }, [dispatch, id]);

  return (
    <>
      <DashboardContent>
        <CustomBreadcrumbs
          heading="Edit"
          backHref={paths.dashboard.job.root}
          links={[
            { name: 'Dashboard', href: paths.dashboard.root },
            { name: 'Category', href: paths.dashboard.job.root },
          ]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />

        <JobNewEditForm id={id} />
      </DashboardContent>

    </>

  );
}
