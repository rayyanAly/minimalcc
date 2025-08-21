'use client';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { CONFIG } from 'src/global-config';
import { listUsers } from 'src/redux/actions/AccountActions';
import { AppDispatch } from 'src/redux/store';

import { UserListView } from 'src/sections/user/view';

// ----------------------------------------------------------------------

// export const metadata: Metadata = { title: `User list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <UserListView />;
}
