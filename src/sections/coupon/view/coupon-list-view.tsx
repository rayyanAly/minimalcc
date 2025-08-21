"use client";
import React from 'react';
import { useSelector } from 'react-redux';
import AccessDenied from 'src/components/AccessDenied';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { DashboardContent } from 'src/layouts/dashboard';
import { CouponManager } from 'src/sections/invoice/view/coupon-manager';

export function CouponListView() {
  const userLogin = useSelector((state: any) => state.userLogin);

  const { userInfo } = userLogin;
  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Coupons"
        links={[
          { name: 'Dashboard', href: '/dashboard' },
          { name: 'Coupons' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      {userInfo?.permissions?.coupons?.view && userInfo?.permissions?.coupons?.create ? <CouponManager />
        : <AccessDenied />
      }
    </DashboardContent>
  );
} 