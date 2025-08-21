import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { listCoupons, updateCoupon } from 'src/redux/actions/CouponActions';
import {
    Box,
    Button,
    Card,
    CardHeader,
    Collapse,
    Divider,
    Switch,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Iconify } from 'src/components/iconify';
import { CouponFormModal } from '../coupon-form-modal';
import { useBoolean } from 'minimal-shared/hooks';
import { toast } from 'src/components/snackbar';
import { useEffect } from 'react';
import { fDate } from 'src/utils/format-time';
import { ROUTE } from 'src/global-config';

export function CouponManager() {
    const dispatch = useDispatch<AppDispatch>();
    const { coupons } = useSelector((state: RootState) => state.couponList);
    const [localCouponStatus, setLocalCouponStatus] = useState<Record<string, boolean>>({});
    const [openCouponModal, setOpenCouponModal] = useState(false);
    const [openImageModal, setOpenImageModal] = useState(false);
    const [selectedImageUrl, setSelectedImageUrl] = useState<string>('');
    const openCoupons = useBoolean(true);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        dispatch(listCoupons(10, 1));
    }, [dispatch]);

    // Function to handle image view
    const handleViewImage = (imageUrl: string) => {
        if (imageUrl) {
            // Construct full S3 URL if only filename is stored
            const fullImageUrl = `${ROUTE.IMAGE_CDN}/coupons/${imageUrl}`
            setSelectedImageUrl(fullImageUrl);
            setOpenImageModal(true);
        } else {
            toast.error('No image available');
        }
    };

    const columns: GridColDef[] = [
        {
            field: 'code',
            headerName: 'Code',
            flex: 1,
            minWidth: 100,
            hideable: false,
            editable: true,
            renderCell: (params) => params.row.code,
        },
        {
            field: 'couponUser',
            headerName: 'Coupon User',
            flex: 1,
            minWidth: 100,
            hideable: false,
            editable: true,
            renderCell: (params) => params.row.couponUser,
        },
        {
            field: 'discountPercent',
            headerName: 'Discount Price',
            flex: 1,
            minWidth: 100,
            hideable: false,
            renderCell: (params) => params.row.discountPercent,
        },
        {
            field: 'createdAt',
            headerName: 'Created At',
            flex: 1,
            minWidth: 100,
            hideable: false,
            renderCell: (params) => {
                return (
                    <Box sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
                        <span style={{ marginLeft: 16, }}>
                            {new Date(params?.row?.createdAt).toLocaleString()}
                        </span>
                    </Box>
                );
            },
        },
        {
            field: 'expiryDate',
            headerName: 'Expiry Date',
            flex: 1,
            minWidth: 100,
            hideable: false,
            renderCell: (params) => {
                return (
                    <Box sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
                        <span style={{ marginLeft: 16, }}>
                            {new Date(params?.row?.expiryDate).toLocaleString()}
                        </span>
                    </Box>
                );
            },
        },
        {
            field: 'device',
            headerName: 'Device',
            width: 120,
            renderCell: (params) => {
                const devices = JSON.parse(params.row.device);
                return (
                    <Box sx={{ gap: 0.5, display: 'flex', flexDirection: 'row', alignContent: 'center', justifyContent: 'center', marginTop: 2 }}>
                        {devices.includes('mobile') && <Iconify icon="solar:smartphone-2-bold" />}
                        {devices.includes('website') && <Iconify icon="solar:tv-bold" />}
                    </Box>
                );
            },
        },
        {
            field: 'imageUrl',
            headerName: 'Image',
            width: 120,
            editable: false,
            renderCell: (params) => {
                return (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        {params.row.imageUrl ? (
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Iconify icon="solar:eye-bold" />}
                                onClick={() => handleViewImage(params.row.imageUrl)}
                                sx={{ fontSize: '0.75rem', minWidth: 'auto', px: 1 }}
                            >
                                View
                            </Button>
                        ) : (
                            <Typography variant="caption" color="text.secondary">
                                No Image
                            </Typography>
                        )}
                    </Box>
                );
            },
        },
        {
            field: 'createdBy',
            headerName: 'Created By',
            flex: 1,
            minWidth: 100,
            hideable: false,
            editable: false,
            renderCell: (params) => params.row?.createdByAdmin?.name,
        },
        {
            field: 'status',
            headerName: 'Active',
            width: 120,
            renderCell: (params) => {
                const handleToggle = () => {
                    const updatedCoupon = { ...params.row, status: !params.row.status };
                    setLocalCouponStatus(prev => ({
                        ...prev,
                        [params.row.id]: updatedCoupon.status
                    }));
                    processRowUpdate(updatedCoupon, params?.row);
                };
                return (
                    <Switch
                        checked={localCouponStatus[params.row.id] ?? params.row.status}
                        onChange={handleToggle}
                    />
                );
            },
        },
    ];

    const processRowUpdate = async (newRow: any, oldRow: any) => {
        const changedFields: Record<string, any> = {};
        Object.keys(newRow).forEach((key) => {
            const newValue = newRow[key];
            const oldValue = oldRow[key];
            if (newValue !== oldValue) {
                changedFields[key] = newValue;
            }
        });
        await handleCellEditCommit(changedFields, oldRow.id);
        return newRow;
    };

    const handleCellEditCommit = async (changedFields: any, id: any) => {
        try {
            setActionLoading(true);
            dispatch(updateCoupon(id, changedFields));
            setActionLoading(false);
            toast.success(`Updated successfully`);
        } catch (err) {
            toast.error('Update failed');
            setActionLoading(false);
        }
    };

    // Image Modal Component
    const ImageModal = () => (
        <Dialog
            open={openImageModal}
            onClose={() => setOpenImageModal(false)}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">Coupon Image</Typography>
                <IconButton
                    onClick={() => setOpenImageModal(false)}
                    sx={{ color: 'text.secondary' }}
                >
                    <Iconify icon="mingcute:close-line" />
                </IconButton>
            </DialogTitle>
            <DialogContent sx={{ p: 0 }}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: 300,
                        bgcolor: 'grey.100',
                    }}
                >
                    {selectedImageUrl ? (
                        <img
                            src={selectedImageUrl}
                            alt="Coupon"
                            style={{
                                maxWidth: '100%',
                                maxHeight: '500px',
                                objectFit: 'contain',
                                borderRadius: '8px',
                            }}
                            onError={(e) => {
                                e.currentTarget.src = '/placeholder-image.png'; // Add a placeholder image
                                toast.error('Failed to load image');
                            }}
                        />
                    ) : (
                        <Typography color="text.secondary">
                            No image to display
                        </Typography>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setOpenImageModal(false)}>
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );

    const renderCoupons = () => (
        <Card sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
                Existing Variations
            </Typography>
            <Divider />
            <DataGrid
                rows={coupons || []}
                columns={columns}
                editMode="cell"
                processRowUpdate={processRowUpdate}
                onCellEditStart={(params) => {
                    console.log('Started Editing ==>', {
                        id: params.id,
                        field: params.field,
                    });
                }}
                onCellEditStop={(params) => {
                    console.log('Stopped Editing ==>', {
                        id: params.id,
                        field: params.field,
                    });
                }}
            />
        </Card>
    );

    return (
        <Card sx={{ mb: { xs: 3, md: 5 } }}>
            <CardHeader
                title="Coupons"
                subheader="Add / Edit Coupons"
                action={
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            variant="contained"
                            startIcon={<Iconify icon="mingcute:add-line" />}
                            onClick={() => setOpenCouponModal(true)}
                        >
                            New Coupon
                        </Button>
                        <Button onClick={openCoupons.onToggle}>
                            <Iconify icon={openCoupons.value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
                        </Button>
                    </Box>
                }
                sx={{ mb: 3 }}
            />
            <Collapse in={openCoupons.value}>
                <Divider />
                {renderCoupons()}
            </Collapse>

            {/* Modals */}
            <CouponFormModal open={openCouponModal} onClose={() => setOpenCouponModal(false)} />
            <ImageModal />
        </Card>
    );
}
