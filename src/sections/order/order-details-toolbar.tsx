import type { IDateValue } from 'src/types/common';

import { usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { fDateTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';
import { Field, Form } from 'src/components/hook-form';
import { ORDER_STATUS_OPTIONS } from 'src/_mock';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { AppDispatch } from 'src/redux/store';
import { useDispatch } from 'react-redux';
import { updateOrder } from 'src/redux/actions/OrderActions';
import { toast } from 'src/components/snackbar';

// ----------------------------------------------------------------------

type Props = {
  id?: string | number;
  status?: string;
  backHref: string;
  orderNumber?: string;
  createdAt?: IDateValue;
  onChangeStatus: (newValue: string) => void;
  statusOptions: { value: string; label: string }[];
};
const OrderSchema = z.object({
  status: z.string().optional(),
});
type OrderValues = z.infer<typeof OrderSchema>;

export function OrderDetailsToolbar({
  status,
  backHref,
  createdAt,
  orderNumber,
  id,
  statusOptions,
  onChangeStatus,
}: Props) {
  const [loading, setLoading] = useState(false);

  const menuActions = usePopover();
  const methods = useForm<OrderValues>({
    mode: 'all',
    resolver: zodResolver(OrderSchema),
    defaultValues: {
      status: status,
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
  const dispatch = useDispatch<AppDispatch>();

  const onStatusChange = async (event: React.ChangeEvent<{ value: unknown }>) => {
    const newStatus = event.target.value as string;
    setValue('status', newStatus);
    await onSubmit({ status: newStatus });
  };
  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      console.log('Order Update Data ==>', data);
      dispatch(updateOrder(id, data));
      toast.success('Order Status Updated!');
    } catch {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'top-right' } }}
    >
      <Form methods={methods}>
        <Field.Select
          // disabled={}
          name="status"
          label="Payment Status"
          value={currentStatus}
          onChange={onStatusChange}
          sx={{ minWidth: 180 }}
        >
          {ORDER_STATUS_OPTIONS.map((opt) => (
            <MenuItem key={opt.id} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Field.Select>
      </Form>
    </CustomPopover>
  );

  return (
    <>
      <Box
        sx={{
          gap: 3,
          display: 'flex',
          mb: { xs: 3, md: 5 },
          flexDirection: { xs: 'column', md: 'row' },
        }}
      >
        <Box sx={{ gap: 1, display: 'flex', alignItems: 'flex-start' }}>
          <IconButton component={RouterLink} href={backHref}>
            <Iconify icon="eva:arrow-ios-back-fill" />
          </IconButton>

          <Stack spacing={0.5}>
            <Box sx={{ gap: 1, display: 'flex', alignItems: 'center' }}>
              <Typography variant="h4"> Order {orderNumber} </Typography>
              <Label
                variant="soft"
                color={
                  (status === 'completed' && 'success') ||
                  (status === 'pending' && 'warning') ||
                  (status === 'cancelled' && 'error') ||
                  'default'
                }
              >
                {status}
              </Label>
            </Box>

            <Typography variant="body2" sx={{ color: 'text.disabled' }}>
              {fDateTime(createdAt)}
            </Typography>
          </Stack>
        </Box>

        <Box
          sx={{
            gap: 1.5,
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          <Button
            color="inherit"
            variant="outlined"
            endIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}
            onClick={menuActions.onOpen}
            sx={{ textTransform: 'capitalize' }}
          >
            {status}
          </Button>

          {/* <Button
            color="inherit"
            variant="outlined"
            startIcon={<Iconify icon="solar:printer-minimalistic-bold" />}
          >
            Print
          </Button> */}

          {/* <Button color="inherit" variant="contained" startIcon={<Iconify icon="solar:pen-bold" />}>
            Edit
          </Button> */}
        </Box>
      </Box>

      {renderMenuActions()}
    </>
  );
}
