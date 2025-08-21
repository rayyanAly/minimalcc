import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { OrderListView } from 'src/sections/order/view';
import { OrderListViewV2 } from 'src/sections/order/view/order-list-view-v2';
import AccessDenied from 'src/components/AccessDenied';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Order list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    // <AccessDenied permission="order-list-view">
    <OrderListView />
    // </AccessDenied>
  );
  // return <OrderListViewV2 />;
}
