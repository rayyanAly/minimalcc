"use client"
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Card, Typography, IconButton, Tooltip, ListItemText, CardHeader } from '@mui/material';
import { DataGrid, gridClasses, GridColDef } from '@mui/x-data-grid';
import { listFeedbacks, updateFeedback, createFeedback, deleteFeedback } from 'src/redux/actions/FeedbackActions';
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
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { useForm } from 'react-hook-form';
import { Form } from 'src/components/hook-form/form-provider';
import { RHFTextField } from 'src/components/hook-form/rhf-text-field';
import { FeedbackFormModal } from 'src/sections/feedback/FeedbackFormModal';
import { ConfirmDialog } from 'src/components/custom-dialog/confirm-dialog';
import AccessDenied from 'src/components/AccessDenied';

export default function FeedbackListPage() {
    const dispatch = useDispatch<AppDispatch>();
    const feedbackList = useSelector((state: RootState) => state.feedbackList);
    const feedbackUpdate = useSelector((state: RootState) => state.updateFeedback);
    const feedbackCreate = useSelector((state: RootState) => state.createFeedback);
    const feedbackDelete = useSelector((state: RootState) => state.deleteFeedback);
    let feedbacks: any[] = [];
    let metadata: any = {};
    let loading = false;
    let error: string | undefined = undefined;
    if ('loading' in feedbackList) loading = feedbackList.loading;
    if ('error' in feedbackList) error = feedbackList.error;
    if ('feedbacks' in feedbackList) feedbacks = feedbackList.feedbacks.feedbacks;
    if ('metadata' in feedbackList) metadata = feedbackList.feedbacks.metadata;

    const userLogin = useSelector((state: any) => state.userLogin);
    const { userInfo } = userLogin;
    const router = useRouter();

    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [open, setOpen] = useState(false);
    const methods = useForm({ defaultValues: { content: '', rate: '', isAccepted: false } });
    const { handleSubmit, reset } = methods;
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    useEffect(() => {
        dispatch(listFeedbacks(paginationModel.page + 1, paginationModel.pageSize));
    }, [dispatch, paginationModel]);

    useEffect(() => {
        if (feedbackUpdate && typeof feedbackUpdate === 'object' && 'success' in feedbackUpdate && feedbackUpdate.success) {
            toast.success('Feedback status updated!');
            dispatch(listFeedbacks(paginationModel.page + 1, paginationModel.pageSize));
        }
    }, [feedbackUpdate, dispatch, paginationModel]);

    const handleToggleAccepted = (id: string, current: boolean) => {
        dispatch(updateFeedback(id, { isAccepted: !current }));
    };

    const handleOpen = () => setOpen(true);
    const handleClose = () => { setOpen(false); reset(); };

    const onSubmit = (data: any) => {
        dispatch(createFeedback(data));
    };

    useEffect(() => {
        if (feedbackCreate && typeof feedbackCreate === 'object' && 'success' in feedbackCreate && feedbackCreate.success) {
            toast.success('Feedback created!');
            handleClose();
            dispatch(listFeedbacks(paginationModel.page + 1, paginationModel.pageSize));
        }
    }, [feedbackCreate]);

    const handleDelete = (id: string) => {
        dispatch(deleteFeedback(id));
    };

    useEffect(() => {
        if (feedbackDelete && typeof feedbackDelete === 'object' && 'success' in feedbackDelete && feedbackDelete.success) {
            toast.success('Feedback deleted!');
            dispatch(listFeedbacks(paginationModel.page + 1, paginationModel.pageSize));
        }
    }, [feedbackDelete, dispatch, paginationModel]);

    const askDelete = (id: string) => {
        setDeleteId(id);
        setConfirmOpen(true);
    };
    const handleConfirmDelete = () => {
        if (deleteId) handleDelete(deleteId);
        setConfirmOpen(false);
        setDeleteId(null);
    };
    const handleCancelDelete = () => {
        setConfirmOpen(false);
        setDeleteId(null);
    };

    const columns: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 90 },
        {
            field: 'user',
            headerName: 'User Name',
            width: 120,
            renderCell: (params) => params.row.user?.name ? params.row.user.name : '-'
        },
        { field: 'content', headerName: 'Content', flex: 1, minWidth: 200 },
        { field: 'rate', headerName: 'Rating', width: 100, renderCell: (params) => params.row.rate ? params.row.rate : '-' },
        // {
        //     field: 'media',
        //     headerName: 'Media',
        //     width: 120,
        //     renderCell: (params) => params.row.media ? <Link href={params.row.media} target="_blank" rel="noopener noreferrer">View</Link> : '-'
        // },
        {
            field: 'createdAt', headerName: 'Created At', width: 180, renderCell: (params) => (<Box sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
                <span>{fDate(params.row.createdAt)}</span>
                <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
                    {fTime(params.row.createdAt)}
                </Box>
            </Box>)
        },
        {
            field: 'isAccepted',
            headerName: 'Accepted',
            width: 140,
            renderCell: (params) => (
                <Switch
                    checked={!!params.row.isAccepted}
                    color="success"
                    onChange={() => handleToggleAccepted(params.row.id, params.row.isAccepted)}
                />
            ),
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
        // <AccessDenied permission="feedback-list-view">
        <>
            {!userInfo?.permissions?.feedback?.view ? <AccessDenied /> : <>
                <FeedbackFormModal open={open} onClose={handleClose} page={paginationModel.page + 1} pageSize={paginationModel.pageSize} />
                <ConfirmDialog
                    open={confirmOpen}
                    onClose={handleCancelDelete}
                    title="Delete Feedback"
                    content="Are you sure you want to delete this feedback?"
                    action={
                        <Button variant="contained" color="error" onClick={handleConfirmDelete}>
                            Yes, Delete
                        </Button>
                    }
                />

                <Card sx={{ p: 2 }}>
                    <CardHeader
                        title="Feedbacks"
                        // subheader="Add / Edit Coupons"
                        action={
                            <Box sx={{ display: 'flex', gap: 1 }}>

                                <Button
                                    variant="contained"
                                    startIcon={<Iconify icon="mingcute:add-line" />}
                                    onClick={handleOpen}
                                    disabled={!userInfo?.permissions?.feedback?.create}
                                >
                                    New Feedback
                                </Button>
                            </Box>
                        }
                        sx={{ mb: 3 }}
                    />
                    <Box sx={{ height: 800, width: '100%' }}>
                        <DataGrid
                            rows={feedbacks || []}
                            columns={columns}
                            loading={loading}
                            getRowId={(row) => row.id}
                            pagination
                            paginationMode="server"
                            rowCount={feedbackList.feedbacks?.metadata?.count}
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
                </Card></>}


        </>
        // </AccessDenied>
    );
} 