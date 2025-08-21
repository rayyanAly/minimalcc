"use client"
import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { getUserDetails } from 'src/redux/actions/AccountActions';
import { AppDispatch } from 'src/redux/store';

interface AccessDeniedProps {
    permission: string; // e.g. 'products.view', 'orders.create', etc.
    children: React.ReactNode;
}

const permissionMap: Record<string, (perms: any) => boolean> = {
    // Products
    'product-list-view': perms => perms?.products?.view,
    'product-create': perms => perms?.products?.create,
    'product-edit': perms => perms?.products?.edit,
    'product-delete': perms => perms?.products?.delete,
    // Orders
    'order-list-view': perms => perms?.orders?.view,
    'order-create': perms => perms?.orders?.create,
    'order-edit': perms => perms?.orders?.edit,
    'order-delete': perms => perms?.orders?.delete,
    // Posts
    'post-list-view': perms => perms?.posts?.view,
    'post-create': perms => perms?.posts?.create,
    'post-edit': perms => perms?.posts?.edit,
    'post-delete': perms => perms?.posts?.delete,
    // Users
    'user-list-view': perms => perms?.users?.view,
    'user-create': perms => perms?.users?.create,
    'user-edit': perms => perms?.users?.edit,
    'user-delete': perms => perms?.users?.delete,
    // Categories
    'category-list-view': perms => perms?.categories?.view,
    'category-create': perms => perms?.categories?.create,
    'category-edit': perms => perms?.categories?.edit,
    'category-delete': perms => perms?.categories?.delete,
    // Coupons
    'coupon-list-view': perms => perms?.coupons?.view,
    'coupon-create': perms => perms?.coupons?.create,
    'coupon-edit': perms => perms?.coupons?.edit,
    'coupon-delete': perms => perms?.coupons?.delete,
    // Tags
    'tag-list-view': perms => perms?.tags?.view,
    'tag-create': perms => perms?.tags?.create,
    'tag-edit': perms => perms?.tags?.edit,
    'tag-delete': perms => perms?.tags?.delete,
    // Notifications
    'notification-list-view': perms => perms?.notifications?.view,
    'notification-create': perms => perms?.notifications?.create,
    'notification-edit': perms => perms?.notifications?.edit,
    'notification-delete': perms => perms?.notifications?.delete,
    // Feedback
    'feedback-list-view': perms => perms?.feedback?.view,
    'feedback-create': perms => perms?.feedback?.create,
    'feedback-edit': perms => perms?.feedback?.edit,
    'feedback-delete': perms => perms?.feedback?.delete,
    // Return Requests
    'returnrequest-list-view': perms => perms?.returnRequests?.view,
    'returnrequest-create': perms => perms?.returnRequests?.create,
    'returnrequest-edit': perms => perms?.returnRequests?.edit,
    'returnrequest-delete': perms => perms?.returnRequests?.delete,
};

const AccessDenied: React.FC = () => {
    return (
        <Box sx={{ p: 6, textAlign: 'center' }}>
            <Typography variant="h3" color="error" gutterBottom>
                Access Denied
            </Typography>
            <Typography variant="body1">
                You do not have permission to view this page.
            </Typography>
        </Box>
    );
};

export default AccessDenied; 