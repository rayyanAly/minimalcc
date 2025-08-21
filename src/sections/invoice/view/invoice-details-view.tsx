'use client';

import type { IInvoice } from 'src/types/invoice';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { InvoiceDetails } from '../invoice-details';
import { useEffect, useState } from 'react';
import { getOrderDetails } from 'src/redux/actions/OrderActions';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { ORDER_DETAILS_RESET } from 'src/redux/constants/orderConstants';
import axiosInstance from 'src/lib/axios';

// ----------------------------------------------------------------------

type Props = {
  id?: string;
};

export function InvoiceDetailsView({ id }: Props) {
  const [status, setStatus] = useState('');
  const orderDetails = useSelector((state: any) => state.orderDetail);
  const { order } = orderDetails;
  const orderupdate = useSelector((state: any) => state.orderUpdate);
  const { loading, success } = orderupdate;
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(getOrderDetails(id));
    setStatus(order?.status);

    // return () => {
    //   dispatch({ type: ORDER_DETAILS_RESET });
    // };
  }, [dispatch, success]);
  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={order?.invoiceNumber}
        backHref={paths.dashboard.order.root}
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Invoice', href: paths.dashboard.order.root },
          { name: order?.invoiceNumber },
        ]}
        sx={{ mb: 3 }}
      />
      {
        order && !loading && <InvoiceDetails invoice={order} status={order?.status} />

      }
    </DashboardContent>
  );
}
