import type { IJobItem } from 'src/types/job';

import { useCallback, useState } from 'react';

import Box from '@mui/material/Box';
import Pagination, { paginationClasses } from '@mui/material/Pagination';
import IconButton from '@mui/material/IconButton';
import Collapse from '@mui/material/Collapse';

import { paths } from 'src/routes/paths';

import { JobItem } from './job-item';
import { ICategory } from 'src/types/category';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  jobs: ICategory[];
};

// Helper component for a single category and its subcategories
function JobCategoryBox({ job, handleDelete }: { job: ICategory; handleDelete: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const hasSubcategories = Array.isArray(job.subcategories) && job.subcategories.length > 0;
  return (
    <Box key={job.id} sx={{ mb: 3, p: 2, borderRadius: 2, bgcolor: 'background.paper', boxShadow: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: hasSubcategories ? 1 : 0 }}>
        <JobItem
          job={job}
          editHref={paths.dashboard.category.edit(job.id.toString())}
          detailsHref={paths.dashboard.category.details(job.id.toString())}
          onDelete={() => handleDelete(job.id.toString())}
        />
        {hasSubcategories && (
          <IconButton size="small" onClick={() => setOpen((prev) => !prev)}>
            <Iconify icon={open ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'} />
          </IconButton>
        )}
      </Box>
      {hasSubcategories && (
        <Collapse in={open} timeout="auto" unmountOnExit>
          <Box sx={{ ml: 4, mt: 2, p: 2, bgcolor: 'background.neutral', borderRadius: 1 }}>
            <strong style={{ display: 'block', marginBottom: 8 }}>Subcategories:</strong>
            <Box component="ul" sx={{ pl: 2, mb: 0, listStyle: 'none' }}>
              {(job.subcategories ?? []).map((sub) => (
                <li key={sub.id} style={{ marginBottom: 12 }}>
                  <JobItem
                    job={sub}
                    editHref={paths.dashboard.category.edit(sub.id.toString())}
                    detailsHref={paths.dashboard.category.details(sub.id.toString())}
                    onDelete={() => handleDelete(sub.id.toString())}
                  />
                </li>
              ))}
            </Box>
          </Box>
        </Collapse>
      )}
    </Box>
  );
}

export function JobList({ jobs }: Props) {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const handleDelete = useCallback((id: string) => {
    console.info('DELETE', id);
  }, []);

  return (
    <>
      <Box
        sx={{
          gap: 3,
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
        }}
      >
        {jobs.map((job) => (
          <JobCategoryBox key={job.id} job={job} handleDelete={handleDelete} />
        ))}
      </Box>
    </>
  );
}
