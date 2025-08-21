import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';
import { CouponListView } from 'src/sections/coupon/view/coupon-list-view';


// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Coupon list | Dashboard - ${CONFIG.appName}` };

export default function Page() {


  return <CouponListView />;
}
