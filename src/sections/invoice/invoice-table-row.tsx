import type { IInvoice } from 'src/types/invoice';

import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';

import { RouterLink } from 'src/routes/components';

import { fCurrency } from 'src/utils/format-number';
import { fDate, fTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';
import { ORDER_DETAILS_RESET } from 'src/redux/constants/orderConstants';
import { useDispatch } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { useState } from 'react';
import { updateOrder } from 'src/redux/actions/OrderActions';
import { toast } from 'src/components/snackbar';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Field, Form } from 'src/components/hook-form';
import { INVOICE_STATUS_OPTIONS, ORDER_STATUS_OPTIONS } from 'src/_mock';
import { Chip } from '@mui/material';

// ----------------------------------------------------------------------

type Props = {
  row: any;
  selected: boolean;
  editHref: string;
  detailsHref: string;
  onSelectRow: () => void;
  onDeleteRow: () => void;
};

const OrderSchema = z.object({
  status: z.string().optional(),
});
type OrderValues = z.infer<typeof OrderSchema>;

export function InvoiceTableRow({
  row,
  selected,
  editHref,
  onSelectRow,
  onDeleteRow,
  detailsHref,
}: Props) {
  const menuActions = usePopover();
  const confirmDialog = useBoolean();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      console.log('Order Update Data ==>', data);
      dispatch(updateOrder(row.id, data));
      toast.success('Order Status Updated!');
    } catch {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const methods = useForm<OrderValues>({
    mode: 'all',
    resolver: zodResolver(OrderSchema),
    defaultValues: {
      status: row?.status,
    },
  });

  const {
    reset,
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting },
  } = methods;

  const currentStatus = watch('status');

  const onStatusChange = async (event: React.ChangeEvent<{ value: unknown }>) => {
    const newStatus = event.target.value as string;
    setValue('status', newStatus);
    await onSubmit({ status: newStatus });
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
              dispatch({ type: ORDER_DETAILS_RESET });
              menuActions.onClose();
            }}
          >
            <Iconify icon="solar:eye-bold" />
            View
          </MenuItem>
        </li>

        {/* <li>
          <MenuItem component={RouterLink} href={editHref} onClick={menuActions.onClose}>
            <Iconify icon="solar:pen-bold" />
            Edit
          </MenuItem>
        </li> */}

        <Divider sx={{ borderStyle: 'dashed' }} />

        <MenuItem
          onClick={() => {
            confirmDialog.onTrue();
            menuActions.onClose();
          }}
          sx={{ color: 'error.main' }}
        >
          <Iconify icon="solar:trash-bin-trash-bold" />
          Delete
        </MenuItem>
      </MenuList>
    </CustomPopover>
  );

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title="Delete"
      content="Are you sure want to delete?"
      action={
        <Button variant="contained" color="error" onClick={onDeleteRow}>
          Delete
        </Button>
      }
    />
  );

  return (
    <>
      <TableRow hover selected={selected}>
        <TableCell padding="checkbox">
          <Checkbox
            checked={selected}
            onClick={onSelectRow}
            slotProps={{
              input: {
                id: `${row.id}-checkbox`,
                'aria-label': `${row.id} checkbox`,
              },
            }}
          />
        </TableCell>
        <TableCell>
          <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
            <Avatar alt={row.User?.name}>{row.User?.name.charAt(0).toUpperCase()}</Avatar>

            <ListItemText
              primary={row.User?.name}
              secondary={
                <Link component={RouterLink} href={detailsHref} color="inherit">
                  {row.invoiceNumber}
                </Link>
              }
              slotProps={{
                primary: { noWrap: true, sx: { typography: 'body2' } },
                secondary: {
                  sx: { color: 'text.disabled', '&:hover': { color: 'text.secondary' } },
                },
              }}
            />
          </Box>
        </TableCell>
        <TableCell>
          <ListItemText
            primary={fDate(row.createdAt)}
            secondary={fTime(row.createdAt)}
            slotProps={{
              primary: { noWrap: true, sx: { typography: 'body2' } },
              secondary: { sx: { mt: 0.5, typography: 'caption' } },
            }}
          />
        </TableCell>
        <TableCell>{(() => {
          const type = (row?.paymentType || '').toLowerCase();
          if (type === 'cash') {
            return <Chip icon={<Iconify icon="solar:bill-list-bold" />} label="Cash" color="success" variant="outlined" />;
          }
          if (type === 'apple') {
            return <Chip icon={<Iconify icon="solar:bill-list-bold" />} label="Apple Pay" color="info" variant="outlined" />;
          }
          if (type === 'card') {
            return <Chip icon={<Iconify icon="solar:cart-3-bold" />} label="Card" color="secondary" variant="outlined" />;
          }
          if (type === 'tabby') {
            return <Chip icon={<Iconify icon="solar:bill-list-bold" />} label="Tabby" color="warning" variant="outlined" />;
          }
          if (type === 'tamara') {
            return <Chip icon={<Iconify icon="solar:bill-list-bold" />} label="Tamara" color="warning" variant="outlined" />;
          }
          return <Chip icon={<Iconify icon="solar:bill-list-bold" />} label={row?.paymentType} variant="outlined" />;
        })()}</TableCell>

        <TableCell>{fCurrency(row.totalAmount)}</TableCell>
        <TableCell>{row.couponCode}</TableCell>

        <TableCell>
          <Label
            variant="soft"
            color={
              row.status === 'completed' || row.status === 'confirmed' || row.status === 'success'
                ? 'success'
                : row.status === 'pending'
                  ? 'warning'
                  : 'error'
            }
          >
            {row?.status}
          </Label>
        </TableCell>
        <TableCell align="right" sx={{ px: 1 }}>
          <IconButton color={menuActions.open ? 'inherit' : 'default'} onClick={menuActions.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>

      {renderMenuActions()}
      {renderConfirmDialog()}
    </>
  );
}
