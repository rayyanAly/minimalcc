'use client';
import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import MenuList from '@mui/material/MenuList';
import Collapse from '@mui/material/Collapse';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import Chip from '@mui/material/Chip';

import { RouterLink } from 'src/routes/components';

import { fCurrency } from 'src/utils/format-number';
import { fDate, fTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomPopover } from 'src/components/custom-popover';
import { ROUTE } from 'src/global-config';
import { ORDER_DETAILS_RESET } from 'src/redux/constants/orderConstants';
import { useDispatch } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { Field, Form } from 'src/components/hook-form';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'src/components/snackbar';
import { useState } from 'react';
import { ORDER_PAYMENT_STATUS_OPTIONS, ORDER_STATUS_OPTIONS } from 'src/_mock';
import { updateOrder } from 'src/redux/actions/OrderActions';
import { paths } from 'src/routes/paths';

type Props = {
  row: any;
  selected: boolean;
  detailsHref: string;
  onSelectRow: () => void;
  onDeleteRow: () => void;
};

const OrderSchema = z.object({
  status: z.string().optional(),
  paymentStatus: z.string().optional(),
});
type OrderValues = z.infer<typeof OrderSchema>;

export function OrderTableRow({ row, selected, onSelectRow, onDeleteRow, detailsHref }: Props) {
  const confirmDialog = useBoolean();
  const menuActions = usePopover();
  const collapseRow = useBoolean();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [editingStatus, setEditingStatus] = useState(false);
  const [editingPaymentStatus, setEditingPaymentStatus] = useState(false);

  const methods = useForm<OrderValues>({
    mode: 'all',
    resolver: zodResolver(OrderSchema),
    defaultValues: {
      status: row?.status,
      paymentStatus: row?.paymentStatus,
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
  const currentPaymentStatus = watch('paymentStatus');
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

  const onStatusChange = async (event: React.ChangeEvent<{ value: unknown }>) => {
    const newStatus = event.target.value as string;
    setValue('status', newStatus);
    await onSubmit({ status: newStatus });
    setEditingStatus(false);
  };

  const onPaymentStatusChange = async (event: React.ChangeEvent<{ value: unknown }>) => {
    const newPaymentStatus = event.target.value as string;
    setValue('paymentStatus', newPaymentStatus);
    await onSubmit({ paymentStatus: newPaymentStatus });
    setEditingPaymentStatus(false);
  };

  const copyOrderToClipboard = async () => {
    try {
      const text =
        [
          `Name         : ${row?.address?.fullname ?? row?.User?.name}`,
          `Invoice No.  : ${row?.invoiceNumber}`,
          `Phone        : ${row?.address?.phone}`,
          `Email        : ${row?.User?.email ?? '-'}`,
          `Appartment   : ${row?.address?.apartment}`,
          `City         : ${row?.address?.city}`,
          `Country      : ${row?.address?.country}`,
          `Payment Type : ${row?.paymentType}`
        ].join('\n');

      await navigator.clipboard.writeText(text);
      toast.success('Order details copied to clipboard');
    } catch (err) {
      toast.error('Failed to copy order details');
    }
  };



  const renderPrimaryRow = () => (
    <TableRow hover selected={selected}>
      {/* <TableCell padding="checkbox">
        <Checkbox
          checked={selected}
          onClick={onSelectRow}
          slotProps={{
            input: {
              id: `${row?.invoiceNumber}-checkbox`,
              'aria-label': `${row?.invoiceNumber} checkbox`,
            },
          }}
        />
      </TableCell> */}

      <TableCell>
        {/* <Link
          component={RouterLink}
          href={detailsHref}
          onClick={() => {
            dispatch({ type: ORDER_DETAILS_RESET });
          }}
          color="inherit"
          underline="always"
        >
          {row?.invoiceNumber}
        </Link> */}
        <ListItemText
          primary={row.address?.fullname ?? row.User?.name}
          secondary={
            <Link component={RouterLink} href={paths.dashboard.invoice.details(row.id)} color="inherit">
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
      </TableCell>

      {/* <TableCell>
        <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
          <Avatar alt={row?.User?.name} src={row?.User?.avatarUrl} />

          <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
            <Box component="span">{row?.User?.name}</Box>
            <Box component="span" sx={{ color: 'text.disabled' }}>
              {row?.User?.email}
            </Box>
          </Stack>
        </Box>
      </TableCell> */}

      <TableCell>
        <ListItemText
          primary={fDate(row?.createdAt)}
          secondary={fTime(row?.createdAt)}
          slotProps={{
            primary: { noWrap: true, sx: { typography: 'body2' } },
            secondary: { sx: { mt: 0.5, typography: 'caption' } },
          }}
        />
      </TableCell>

      <TableCell align="center">{row?.cart?.CartItem.length}</TableCell>
      <TableCell>{fCurrency(row?.subtotal)}</TableCell>
      <TableCell>
        {(() => {
          // Discount logic as in InvoiceTotalSummary
          const subtotal = row?.subtotal ?? 0;
          const couponDiscount = row?.couponDiscount ?? row?.couponPercent ?? row?.coupon?.discountPercent ?? 0;
          const couponCode = row?.couponCode ?? row?.coupon?.code;
          let discountValue = '0';
          if (couponCode && couponDiscount) {
            if ((subtotal * couponDiscount) / 100 > 100 && couponCode.toLowerCase() === 'first15') {
              discountValue = fCurrency(row?.subtotal - 100);
            } else {
              discountValue = fCurrency(row?.subtotal - ((subtotal * couponDiscount) / 100));
            }
          }
          return discountValue;
        })()}
      </TableCell>
      <TableCell>{fCurrency(row?.shippingCharge ?? 0)}</TableCell>

      <TableCell>
        <Chip
          icon={
            /mobile|android|iphone|ipad/i.test(row?.userAgent)
              ? <Iconify icon="solar:phone-bold" />
              : <Iconify icon="solar:monitor-bold" />
          }
          label={
            /mobile|android|iphone|ipad/i.test(row?.userAgent)
              ? 'APP'
              : 'WEB'
          }
          color={
            /mobile|android|iphone|ipad/i.test(row?.userAgent)
              ? 'info'
              : 'default'
          }
          variant="outlined"
        />
      </TableCell>
      <TableCell>{row?.couponCode}</TableCell>

      <TableCell>
        {(() => {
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
        })()}
      </TableCell>

      <TableCell>
        {editingStatus ? (
          <Form methods={methods}>
            <Field.Select
              name="status"
              label="Status"
              value={currentStatus}
              onChange={onStatusChange}
              sx={{ minWidth: 120 }}
              onBlur={() => setEditingStatus(false)}
              autoFocus
            >
              {ORDER_STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.id} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Field.Select>
          </Form>
        ) : (
          <Chip
            label={ORDER_STATUS_OPTIONS.find((opt) => opt.value === currentStatus)?.label || currentStatus}
            color={currentStatus === 'confirmed' || currentStatus === 'success' ? 'success' : currentStatus === 'cancelled' ? 'error' : 'warning'}
            variant="filled"
            onClick={() => setEditingStatus(true)}
            sx={{ cursor: 'pointer', minWidth: 120 }}
          />
        )}
      </TableCell>

      <TableCell>
        {editingPaymentStatus ? (
          <Form methods={methods}>
            <Field.Select
              name="paymentStatus"
              label="Payment Status"
              value={currentPaymentStatus}
              onChange={onPaymentStatusChange}
              sx={{ minWidth: 120 }}
              onBlur={() => setEditingPaymentStatus(false)}
              autoFocus
            >
              {ORDER_PAYMENT_STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.id} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Field.Select>
          </Form>
        ) : (
          <Chip
            label={ORDER_PAYMENT_STATUS_OPTIONS.find((opt) => opt.value === currentPaymentStatus)?.label || currentPaymentStatus}
            color={currentPaymentStatus === 'confirmed' || currentPaymentStatus === 'success' ? 'success' : currentPaymentStatus === 'cancelled' ? 'error' : 'warning'}
            variant="filled"
            onClick={() => setEditingPaymentStatus(true)}
            sx={{ cursor: 'pointer', minWidth: 120 }}
          />
        )}
      </TableCell>

      <TableCell align="right" sx={{ px: 1, whiteSpace: 'nowrap' }}>
        <IconButton
          color={collapseRow.value ? 'inherit' : 'default'}
          onClick={collapseRow.onToggle}
          sx={{ ...(collapseRow.value && { bgcolor: 'action.hover' }) }}
        >
          <Iconify icon="eva:arrow-ios-downward-fill" />
        </IconButton>

        <IconButton color={menuActions.open ? 'inherit' : 'default'} onClick={menuActions.onOpen}>
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>


      </TableCell>
    </TableRow>
  );

  const renderSecondaryRow = () => (
    <TableRow>
      <TableCell sx={{ p: 0, border: 'none' }} colSpan={8}>
        <Collapse
          in={collapseRow.value}
          timeout="auto"
          unmountOnExit
          sx={{ bgcolor: 'background.neutral' }}
        >
          <Paper sx={{ m: 1.5 }}>
            {row?.cart?.CartItem.map((item: any) => (
              <Box
                key={item.id}
                sx={(theme) => ({
                  display: 'flex',
                  alignItems: 'center',
                  p: theme.spacing(1.5, 2, 1.5, 1.5),
                  '&:not(:last-of-type)': {
                    borderBottom: `solid 2px ${theme.vars.palette.background.neutral}`,
                  },
                })}
              >
                <Avatar
                  src={`${ROUTE.IMAGE_CDN}/product/${item.productImage}`}
                  variant="rounded"
                  sx={{ width: 48, height: 48, mr: 2 }}
                />

                <ListItemText
                  primary={item.name}
                  secondary={item.productCode}
                  slotProps={{
                    primary: { sx: { typography: 'body2' } },
                    secondary: { sx: { mt: 0.5, color: 'text.disabled' } },
                  }}
                />

                <div>x{item.productQuantity}</div>
                <Box sx={{ width: 110, textAlign: 'right' }}>{fCurrency(item.discountedPrice)}</Box>
              </Box>
            ))}
          </Paper>
        </Collapse>
      </TableCell>
    </TableRow>
  );

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        {/* <MenuItem
          onClick={() => {
            confirmDialog.onTrue();
            menuActions.onClose();
          }}
          sx={{ color: 'error.main' }}
        >
          <Iconify icon="solar:trash-bin-trash-bold" />
          Delete
        </MenuItem> */}
        <li>
          <MenuItem component={RouterLink} href={detailsHref} onClick={menuActions.onClose}>
            <Iconify icon="solar:eye-bold" />
            View
          </MenuItem>
        </li>
        <li>
          <MenuItem onClick={() => {
            copyOrderToClipboard()
            // confirmDialog.onTrue();
            menuActions.onClose();
          }}>
            <Iconify icon="solar:copy-bold" />
            Copy
          </MenuItem>
        </li>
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
      {renderPrimaryRow()}
      {renderSecondaryRow()}
      {renderMenuActions()}
      {renderConfirmDialog()}
    </>
  );
}
