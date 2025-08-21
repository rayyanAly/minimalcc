'use client';

import type { IOrderItem } from 'src/types/order';

import { useState, useCallback, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';

import { ORDER_STATUS_OPTIONS } from 'src/_mock';
import { DashboardContent } from 'src/layouts/dashboard';

import { OrderDetailsItems } from '../order-details-items';
import { OrderDetailsToolbar } from '../order-details-toolbar';
import { OrderDetailsHistory } from '../order-details-history';
import { OrderDetailsPayment } from '../order-details-payment';
import { OrderDetailsCustomer } from '../order-details-customer';
import { OrderDetailsDelivery } from '../order-details-delivery';
import { OrderDetailsShipping } from '../order-details-shipping';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { getOrderDetails } from 'src/redux/actions/OrderActions';
import { ORDER_DETAILS_RESET } from 'src/redux/constants/orderConstants';

// ----------------------------------------------------------------------

type Props = {
  id?: string;
};

export function OrderDetailsView({ id }: Props) {
  const [status, setStatus] = useState('');
  const orderDetails = useSelector((state: any) => state.orderDetail);
  const { order } = orderDetails;
  const orderupdate = useSelector((state: any) => state.orderUpdate);
  const { loading, success } = orderupdate;
  const dispatch = useDispatch<AppDispatch>();
  const handleChangeStatus = useCallback((newValue: string) => {
    setStatus(newValue);
  }, []);

  useEffect(() => {
    dispatch(getOrderDetails(id));
    setStatus(order?.status);

    return () => {
      dispatch({ type: ORDER_DETAILS_RESET });
    };
  }, [dispatch, success]);

  return (
    <DashboardContent>
      <OrderDetailsToolbar
        id={order?.id}
        status={order?.status}
        createdAt={order?.createdAt}
        orderNumber={order?.invoiceNumber}
        backHref={paths.dashboard.order.root}
        onChangeStatus={handleChangeStatus}
        statusOptions={ORDER_STATUS_OPTIONS}
      />

      {loading || !order ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Box
              sx={{ gap: 3, display: 'flex', flexDirection: { xs: 'column-reverse', md: 'column' } }}
            >
              <OrderDetailsItems
                items={order?.cart?.CartItem}
                taxes={order?.taxes}
                shipping={order?.shippingCharge}
                discount={order?.discount}
                subtotal={order?.subtotal}
                totalAmount={order?.totalAmount}
              />

              {/* <OrderDetailsHistory history={order?.history} /> */}
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Card>
              <OrderDetailsCustomer customer={order?.User} />

              {/* <Divider sx={{ borderStyle: 'dashed' }} />
              <OrderDetailsDelivery delivery={order?.address} /> */}

              <Divider sx={{ borderStyle: 'dashed' }} />
              <OrderDetailsShipping shippingAddress={order?.address} />

              <Divider sx={{ borderStyle: 'dashed' }} />
              <OrderDetailsPayment payment={order?.paymentType} type={order?.paymentType} />
            </Card>
          </Grid>
        </Grid>
      )}
    </DashboardContent>
  );
}
