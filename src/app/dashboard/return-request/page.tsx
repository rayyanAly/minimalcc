"use client"
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Card, Typography, IconButton, CardHeader, Button } from '@mui/material';
import { DataGrid, gridClasses, GridColDef } from '@mui/x-data-grid';
import { listReturnRequests, deleteReturnRequest } from 'src/redux/actions/ReturnRequestActions';
import { AppDispatch, RootState } from 'src/redux/store';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { DashboardContent } from 'src/layouts/dashboard';
import { fDate, fTime } from 'src/utils/format-time';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { EmptyContent } from 'src/components/empty-content';
import { ConfirmDialog } from 'src/components/custom-dialog/confirm-dialog';
import AccessDenied from 'src/components/AccessDenied';

export default function ReturnRequestListPage() {
    const dispatch = useDispatch<AppDispatch>();
    const returnRequestList = useSelector((state: RootState) => state.returnRequestList);
    const returnRequestDelete = useSelector((state: RootState) => state.deleteReturnRequest);
    let returnRequests: any[] = [];
    let metadata: any = {};
    let loading = false;
    let error: string | undefined = undefined;
    if ('loading' in returnRequestList) loading = returnRequestList.loading;
    if ('error' in returnRequestList) error = returnRequestList.error;
    if ('returnRequests' in returnRequestList) returnRequests = returnRequestList.returnRequests.returnRequests;
    if ('metadata' in returnRequestList) metadata = returnRequestList.returnRequests.metadata;
    const userLogin = useSelector((state: any) => state.userLogin);
    const { userInfo } = userLogin;
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    useEffect(() => {
        dispatch(listReturnRequests(paginationModel.page + 1, paginationModel.pageSize));
    }, [dispatch, paginationModel]);

    useEffect(() => {
        if (returnRequestDelete && typeof returnRequestDelete === 'object' && 'success' in returnRequestDelete && returnRequestDelete.success) {
            toast.success('Return request deleted!');
            dispatch(listReturnRequests(paginationModel.page + 1, paginationModel.pageSize));
        }
    }, [returnRequestDelete, dispatch, paginationModel]);

    const askDelete = (id: string) => {
        setDeleteId(id);
        setConfirmOpen(true);
    };
    const handleConfirmDelete = () => {
        if (deleteId) dispatch(deleteReturnRequest(deleteId));
        setConfirmOpen(false);
        setDeleteId(null);
    };
    const handleCancelDelete = () => {
        setConfirmOpen(false);
        setDeleteId(null);
    };

    const columns: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 90 },
        { field: 'user', headerName: 'User', width: 160, renderCell: (params) => params.row.user?.name || '-' },
        { field: 'reason', headerName: 'Reason', flex: 1, minWidth: 200 },
        { field: 'status', headerName: 'Status', width: 120 },
        {
            field: 'createdAt', headerName: 'Created At', width: 180, renderCell: (params) => (<Box sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
                <span>{fDate(params.row.createdAt)}</span>
                <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
                    {fTime(params.row.createdAt)}
                </Box>
            </Box>)
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 100,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <IconButton color="error" onClick={() => askDelete(params.row.id)}>
                    <Iconify icon="solar:trash-bin-trash-bold" />
                </IconButton>
            ),
        },
    ];

    return (
        // <AccessDenied permission="returnrequest-list-view">
        <>
            {!userInfo?.permissions?.returnRequests?.view ? <AccessDenied /> : <>

                <DashboardContent>
                    <CustomBreadcrumbs
                        heading="Return Requests"
                        links={[
                            { name: 'Dashboard', href: '/dashboard' },
                            { name: 'Return Requests' },
                        ]}
                    />
                    <Card sx={{ p: 2 }}>
                        <CardHeader title="Return Requests" sx={{ mb: 3 }} />
                        <Box sx={{ height: 800, width: '100%' }}>
                            <DataGrid
                                rows={returnRequests || []}
                                columns={columns}
                                loading={loading}
                                getRowId={(row) => row.id}
                                pagination
                                paginationMode="server"
                                rowCount={metadata?.count || 0}
                                paginationModel={paginationModel}
                                onPaginationModelChange={setPaginationModel}
                                pageSizeOptions={[10, 25, 50, 100]}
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
                    <ConfirmDialog
                        open={confirmOpen}
                        onClose={handleCancelDelete}
                        title="Delete Return Request"
                        content="Are you sure you want to delete this return request?"
                        action={
                            <Button variant="contained" color="error" onClick={handleConfirmDelete}>
                                Yes, Delete
                            </Button>
                        }
                    />
                </DashboardContent>
            </>}
        </>

        // </AccessDenied>
    );
} 