"use client"
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Card, Typography, IconButton, Tooltip, ListItemText } from '@mui/material';
import { DataGrid, gridClasses, GridColDef } from '@mui/x-data-grid';
import { listNotifications, updateNotification } from 'src/redux/actions/NotificationActions';
import { AppDispatch, RootState } from 'src/redux/store';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { DashboardContent } from 'src/layouts/dashboard';
import { fDate, fTime } from 'src/utils/format-time';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useRouter } from 'next/navigation';
import Link from '@mui/material/Link';
import { RouterLink } from 'src/routes/components';
import { EmptyContent } from 'src/components/empty-content';
import AccessDenied from 'src/components/AccessDenied';

export default function NotificationListPage() {
    const dispatch = useDispatch<AppDispatch>();
    const notificationList = useSelector((state: RootState) => state.notificationList);
    const notificationUpdate = useSelector((state: RootState) => state.updateNotification);
    let updateSuccess = false;
    if (notificationUpdate && typeof notificationUpdate === 'object' && 'success' in notificationUpdate) {
        updateSuccess = Boolean((notificationUpdate as any).success);
    }
    let notifications: any[] = [];
    let loading = false;
    let error: string | undefined = undefined;
    if ('loading' in notificationList) loading = notificationList.loading;
    if ('error' in notificationList) error = notificationList.error;
    if ('notifications' in notificationList) notifications = notificationList.notifications;

    const router = useRouter();

    useEffect(() => {
        dispatch(listNotifications());
    }, [dispatch]);

    useEffect(() => {
        if (updateSuccess) {
            dispatch(listNotifications());
            toast.success('Notification marked as read!');
        }
    }, [updateSuccess, dispatch]);

    const handleMarkAsRead = (id: string) => {
        dispatch(updateNotification(id, { isRead: true }));

    };

    const columns: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 90 },
        {
            field: 'itemCode',
            headerName: 'Item Cde',
            flex: 1,
            minWidth: 200,
            hideable: false,
            renderCell: (params) => (
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <ListItemText style={{ marginTop: 15 }}
                        primary={
                            <Link component={RouterLink} href={`/dashboard/product/${params.row?.product?.id}/edit`} color="inherit">
                                {params.row?.itemCode}
                            </Link>
                        }
                        slotProps={{
                            primary: { noWrap: true },
                            secondary: { sx: { color: 'text.disabled' } },
                        }}
                    />
                </Box>
            ),
        },
        {
            field: 'title',
            headerName: 'Message',
            flex: 1,
            minWidth: 360,
            hideable: false,
            renderCell: (params) => (
                <>{params?.row?.title}</>
            ),
        },
        // {
        //     field: 'createdAt', headerName: 'Created At', width: 180, renderCell: (params) => (<Box sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
        //         <span>{fDate(params.row.createdAt)}</span>
        //         <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
        //             {fTime(params.row.createdAt)}
        //         </Box>
        //     </Box>)
        // },
        {
            field: 'updatedAt', headerName: 'Updated At', width: 180, renderCell: (params) => (<Box sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
                <span>{fDate(params.row.updatedAt)}</span>
                <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
                    {fTime(params.row.updatedAt)}
                </Box>
            </Box>)
        },
        // {
        //     field: 'read',
        //     headerName: 'Read',
        //     width: 100,
        //     renderCell: (params) =>
        //         !params.row.isReaded ? (
        //             <Iconify icon="solar:check-circle-bold" sx={{ color: 'success.main' }} />
        //         ) : (
        //             <Iconify icon="solar:stop-circle-bold" sx={{ color: 'text.disabled' }} />
        //         ),
        // },
        {
            field: 'markAsRead',
            headerName: 'Mark as Read',
            width: 140,
            sortable: false,
            filterable: false,
            renderCell: (params) =>
                !params.row.isReaded ? (
                    <Tooltip title="Mark as Read">
                        <IconButton color="primary" onClick={() => handleMarkAsRead(params.row.id)}>
                            <Iconify icon="solar:check-circle-bold" />
                        </IconButton>
                    </Tooltip>
                ) : null,
        },
    ];

    return (
        // <AccessDenied permission="notification-list-view">
        <DashboardContent>
            <CustomBreadcrumbs
                heading="Notifications"
                links={[
                    { name: 'Dashboard', href: '/dashboard' },
                    { name: 'Notifications' },
                ]}
            />
            <Card sx={{ p: 2 }}>
                <Box sx={{ height: 800, width: '100%' }}>
                    <DataGrid
                        rows={notifications || []}
                        columns={columns}
                        loading={loading}
                        getRowId={(row) => row.id}
                        initialState={{ pagination: { paginationModel: { pageSize: 100 } } }}
                        disableRowSelectionOnClick
                        getRowHeight={() => 'auto'}
                        sx={{ [`& .${gridClasses.cell}`]: { alignItems: 'center', display: 'inline-flex' } }}
                        slots={{
                            noRowsOverlay: () => <EmptyContent />,
                            noResultsOverlay: () => <EmptyContent title="No results found" />,
                        }}
                    />
                    {error && (
                        <Typography color="error" sx={{ mt: 2 }}>{error}</Typography>
                    )}
                </Box>
            </Card>
        </DashboardContent>
        // </AccessDenied>
    );
} 