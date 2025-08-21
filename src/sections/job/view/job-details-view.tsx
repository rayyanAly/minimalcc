'use client';

import type { IJobItem } from 'src/types/job';

import { useState, useCallback, useEffect } from 'react';
import { useTabs } from 'minimal-shared/hooks';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { AppDispatch } from 'src/redux/store';

import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';
import { JOB_DETAILS_TABS, JOB_PUBLISH_OPTIONS } from 'src/_mock';

import { Label } from 'src/components/label';

import { JobDetailsToolbar } from '../job-details-toolbar';
import { JobDetailsContent } from '../job-details-content';
import { JobDetailsCandidates } from '../job-details-candidates';
import { ICategory } from 'src/types/category';
import CategoryProductList from './category-product-list';
import { getCategoryDetails } from 'src/redux/actions/CategoryActions';

// ----------------------------------------------------------------------

type Props = {
  job?: ICategory;
};

export function JobDetailsView({ job }: Props) {
  const tabs = useTabs('content');
  const dispatch = useDispatch<AppDispatch>();
  const categoryDetailData = useSelector((state: any) => state.categoryDetail);
  const { category, loading } = categoryDetailData;

  useEffect(() => {
    if (job?.id) {
      dispatch(getCategoryDetails(job.id));
    }
  }, [dispatch, job?.id]);

  const [publish, setPublish] = useState(job?.published);

  const handleChangePublish = useCallback((newValue: any) => {
    setPublish(newValue);
  }, []);

  const renderToolbar = () => (
    <JobDetailsToolbar
      backHref={paths.dashboard.category.root}
      editHref={paths.dashboard.category.edit(`${category?.id}`)}
      liveHref="#"
      publish={publish || ''}
      onChangePublish={handleChangePublish}
      publishOptions={JOB_PUBLISH_OPTIONS}
    />
  );

  const JOB_DETAILS_TABS = [
    { label: 'OverView', value: 'content' },
    { label: 'Products', value: 'products' },
    // { label: 'Colors', value: 'colors' },
    // { label: 'Sizes', value: 'size' },
    // { label: 'Sub Categories', value: 'sub-categories' },
  ];

  const renderTabs = () => {
    if (category?.subcategories?.length) {
      JOB_DETAILS_TABS.push({ label: 'Sub Categories', value: 'sub-categories' });
    }
    if (category?.sizes?.length) {
      JOB_DETAILS_TABS.push({ label: 'Sizes', value: 'size' });
    }
    if (category?.colors?.length) {
      JOB_DETAILS_TABS.push({ label: 'Colors', value: 'colors' });
    }

    return (
      <Tabs value={tabs.value} onChange={tabs.onChange} sx={{ mb: { xs: 3, md: 5 } }}>
        {JOB_DETAILS_TABS.map((tab) => (
          <Tab
            key={tab.value}
            iconPosition="end"
            value={tab.value}
            label={tab.label}
          // icon={tab.value === 'colors' ? <Label variant="filled">{job?.colors?.length}</Label> : ''}
          />
        ))}
      </Tabs>
    );
  };

  return (
    <DashboardContent>
      {renderTabs()}
      {renderToolbar()}

      {tabs.value === 'content' && <JobDetailsContent job={category} />}
      {category?.colors?.length && (
        <> {tabs.value === 'colors' && <JobDetailsCandidates colors={category?.colors ?? []} />}</>
      )}
      {category?.subcategories && (
        <>
          {tabs.value === 'sub-categories' && (
            <JobDetailsCandidates
              subCategory={category?.subcategories ?? []}
              type={'subcategory'}
            />
          )}
        </>
      )}
      {tabs.value === 'products' && (
        <>
          <CategoryProductList categoryId={category?.id} />
        </>
      )}

      {category?.sizes && (
        <>
          {tabs.value === 'size' && (
            <JobDetailsCandidates sizes={category?.sizes ?? []} type={'size'} />
          )}
        </>
      )}
    </DashboardContent>
  );
}
