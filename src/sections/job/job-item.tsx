import type { IJobItem } from 'src/types/job';
import type { CardProps } from '@mui/material/Card';

import { usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Card from '@mui/material/Card';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';

import { RouterLink } from 'src/routes/components';

import { fDate } from 'src/utils/format-time';
import { fCurrency } from 'src/utils/format-number';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';
import { ICategory } from 'src/types/category';
import { ROUTE } from 'src/global-config';
import { Badge, Chip } from '@mui/material';
import { useDispatch } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { getCategoryDetails, deleteCategory, listCategories } from 'src/redux/actions/CategoryActions';
import { toast } from 'src/components/snackbar';

// ----------------------------------------------------------------------

type Props = CardProps & {
  job: ICategory;
  editHref: string;
  detailsHref: string;
  onDelete: () => void;
};

export function JobItem({ job, editHref, detailsHref, onDelete, sx, ...other }: Props) {
  const menuActions = usePopover();
  const dispatch = useDispatch<AppDispatch>();

  const handleDelete = async () => {
    try {
      await dispatch(deleteCategory(job.id));
      toast.success('Category deleted successfully');
      dispatch(listCategories({ pageSize: 10, page: 1 })); // Refresh the list
      menuActions.onClose();
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Failed to delete category');
    }
  };

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <li>
          <MenuItem
            component={RouterLink}
            href={detailsHref}
            onClick={() => {
              menuActions.onClose();
            }}
          >
            <Iconify icon="solar:eye-bold" />
            View
          </MenuItem>
        </li>

        <li>
          <MenuItem
            component={RouterLink}
            href={editHref}
            onClick={() => {
              menuActions.onClose();
            }}
          >
            <Iconify icon="solar:pen-bold" />
            Edit
          </MenuItem>
        </li>

        <MenuItem
          onClick={handleDelete}
          sx={{ color: 'error.main' }}
        >
          <Iconify icon="solar:trash-bin-trash-bold" />
          Delete
        </MenuItem>
      </MenuList>
    </CustomPopover>
  );
  return (
    <>
      <Card sx={sx} {...other}>
        <IconButton onClick={menuActions.onOpen} sx={{ position: 'absolute', top: 8, right: 8 }}>
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>

        <Box sx={{ p: 3, pb: 2 }}>
          <Avatar
            alt={job.name}
            // src={job.image}
            src={`${ROUTE.IMAGE_CDN}/category/${job.image}`}
            variant="rounded"
            sx={{ width: 48, height: 48, mb: 2 }}
          />
          <ListItemText
            sx={{ mb: 1 }}
            primary={
              <Link
                component={RouterLink}
                href={detailsHref}
                color="inherit"
                onClick={() => dispatch(getCategoryDetails(job.id))}
              >
                {job.name}
              </Link>
            }
            secondary={`Posted date: ${fDate(job.createdAt)}`}
            slotProps={{
              primary: { sx: { typography: 'subtitle1' } },
              secondary: {
                sx: { mt: 1, typography: 'caption', color: 'text.disabled' },
              },
            }}
          />
          <ListItemText
            primary={`Proirity : ${job.priority}`}
            // secondary={`Proirity : ${job.priority}`}
            slotProps={{
              primary: { noWrap: true },
              secondary: { sx: { color: 'text.disabled' } },
            }}
          />

          {job.published ? (
            <Chip label="Active" color="success" style={{ marginTop: 3 }} />
          ) : (
            <Chip label="In Active" variant="outlined" color="error" />
          )}
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />
      </Card>

      {renderMenuActions()}
    </>
  );
}
