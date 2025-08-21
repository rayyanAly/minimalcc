'use client';
import type { Metadata } from 'next';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AccessDenied from 'src/components/AccessDenied';

import { CONFIG } from 'src/global-config';
import { getUserDetails } from 'src/redux/actions/AccountActions';
import { AppDispatch } from 'src/redux/store';

import { AccountGeneralView } from 'src/sections/account/view';

// ----------------------------------------------------------------------

// export const metadata: Metadata = {
//   title: `Account general settings | Dashboard - ${CONFIG.appName}`,
// };

export default function Page() {
  const dispatch = useDispatch<AppDispatch>();
  const userLogin = useSelector((state: any) => state.userLogin);

  const { userInfo } = userLogin;

  useEffect(() => {
    dispatch(getUserDetails(userInfo?.id));
  }, []);
  return <>
    {userInfo?.role === 'suadmin' ? <AccountGeneralView /> : <AccessDenied />}

  </>
}
