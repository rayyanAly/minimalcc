import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { PostListView } from 'src/sections/blog/view';
import AccessDenied from 'src/components/AccessDenied';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Post list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  // return <h1>Under development..</h1>;
  return (
    // <AccessDenied permission="post-list-view">
    <PostListView />
    // </AccessDenied>
  );
}
