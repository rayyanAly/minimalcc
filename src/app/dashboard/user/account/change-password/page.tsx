import type { Metadata } from 'next';
import AccessDenied from 'src/components/AccessDenied';

import { CONFIG } from 'src/global-config';

import { AccountChangePasswordView } from 'src/sections/account/view';

// ----------------------------------------------------------------------

export const metadata: Metadata = {
  title: `Account change password settings | Dashboard - ${CONFIG.appName}`,
};

export default function Page() {
  return <>

    <AccountChangePasswordView />
  </>
}
