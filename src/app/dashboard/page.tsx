import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { OverviewAppView } from 'src/sections/overview/app/view';

export default function Dashboard() {
  return <OverviewAppView />;
}
