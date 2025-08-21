import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { ProductListView } from 'src/sections/product/view';
import AccessDenied from 'src/components/AccessDenied';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Product list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    // <AccessDenied permission="product-list-view">
    <ProductListView />
    // </AccessDenied>
  );
}
