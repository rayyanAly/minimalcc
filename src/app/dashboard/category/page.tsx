import type { Metadata } from 'next';
import { CONFIG } from 'src/global-config';
import ProductCategoryListView from 'src/sections/category/product-category-list-view';

export const metadata: Metadata = { title: `Category list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ProductCategoryListView />;
}
