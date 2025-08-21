import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DataGrid, GridColDef, GridRowSelectionModel, GridActionsCellItem } from '@mui/x-data-grid';
import { Card, Button, Box, MenuItem, ListItemIcon, Link } from '@mui/material';
import { getProductsByCategoryId } from 'src/redux/actions/ProductActions';
import { AppDispatch, RootState } from 'src/redux/store';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { EmptyContent } from 'src/components/empty-content';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { LIVE_URL, paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { RenderCellProduct, RenderCellPrice, RenderCellCreatedAt, RenderCellDesc } from 'src/sections/product/product-table-row';
import { deleteProduct } from 'src/redux/actions/ProductActions';
import { useParams } from 'next/navigation';
import { PRODUCT_DETAILS_RESET, PRODUCT_UPDATE_RESET } from 'src/redux/constants/productConstants';

export default function CategoryProductList({ categoryId }: { categoryId: number }) {
    const params = useParams();
    const catId = params?.id
    const dispatch = useDispatch<AppDispatch>();
    const { products, loading, error } = useSelector((state: RootState) => state.productListByCategory);
    const userLogin = useSelector((state: any) => state.userLogin);
    const { userInfo } = userLogin;
    const [selectedRowIds, setSelectedRowIds] = useState<GridRowSelectionModel>([]);
    const [actionLoading, setActionLoading] = useState(false);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    console.log('catId ==>', catId);
    useEffect(() => {
        // if (categoryId && !isNaN(categoryId)) {
        dispatch(getProductsByCategoryId(Number(catId), -1, 1));
        // }
    }, [dispatch, categoryId]);

    const handleDeleteRow = useCallback(
        (id: string) => {
            dispatch(deleteProduct(Number(id)));
            toast.success('Delete success!');
            if (categoryId && !isNaN(categoryId)) {
                dispatch(getProductsByCategoryId(categoryId, 50, 1));
            }
        },
        [dispatch, categoryId]
    );

    const columns: GridColDef[] = [
        {
            field: '', headerName: 'Category', width: 120, renderCell: (params) => (
                <>{params?.row?.category?.name}</>
            ),
        },
        {
            field: 'name',
            headerName: 'Product',
            flex: 1,
            minWidth: 200,
            renderCell: (params) => (
                <RenderCellProduct params={params} href={`${LIVE_URL}/${params?.row?.slug}`} />
            ),
        },
        {
            field: 'createdAt',
            headerName: 'Created At',
            width: 160,
            renderCell: (params) => <RenderCellCreatedAt params={params} />,
        },
        {
            field: 'price',
            headerName: 'Price',
            width: 120,
            renderCell: (params) => <RenderCellPrice params={params} />,
        },
        {
            field: 'longDesc',
            headerName: 'Long Desc',
            width: 300,
            renderCell: (params) => <RenderCellDesc desc={params?.row?.longDesc} />,
        },
        {
            type: 'actions',
            field: 'actions',
            headerName: ' ',
            align: 'right',
            headerAlign: 'right',
            width: 80,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            getActions: (params) => [
                <GridActionsLinkItem
                    showInMenu
                    icon={<Iconify icon="solar:eye-bold" />}
                    label="View"
                    href={`${LIVE_URL}/${params?.row?.slug}`}
                    target="_blank"
                />,
                <GridActionsLinkItem
                    showInMenu
                    icon={<Iconify icon="solar:pen-bold" />}
                    label="Edit"
                    href={paths.dashboard.product.edit(params.row.id)}
                    onClick={() => {
                        dispatch({ type: PRODUCT_UPDATE_RESET });
                        dispatch({ type: PRODUCT_DETAILS_RESET });
                    }}
                />,
                ...(userInfo?.role === 'suadmin' ? [
                    <GridActionsCellItem
                        showInMenu={false}
                        icon={<Iconify icon="solar:trash-bin-trash-bold" />}
                        label="Delete"
                        onClick={() => handleDeleteRow(params.row.id)}
                        sx={{ color: 'error.main' }}
                    />
                ] : [])
            ],
        },
    ];

    return (
        <Card sx={{ minHeight: 640, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <DataGrid
                rows={products || []}
                columns={columns}
                loading={loading || actionLoading}
                getRowHeight={() => 'auto'}
                pageSizeOptions={[5, 10, 20, { value: -1, label: 'All' }]}
                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                onRowSelectionModelChange={(newSelectionModel) => setSelectedRowIds(newSelectionModel)}
                slots={{
                    noRowsOverlay: () => <EmptyContent />,
                    noResultsOverlay: () => <EmptyContent title="No results found" />,
                }}
                pagination
                sx={{ [`& .MuiDataGrid-cell`]: { alignItems: 'center', display: 'inline-flex' } }}
            />
            <ConfirmDialog
                open={confirmDialogOpen}
                onClose={() => setConfirmDialogOpen(false)}
                title="Delete"
                content={<span>Are you sure you want to delete the selected products?</span>}
                action={
                    <Button
                        variant="contained"
                        color="error"
                        onClick={() => {
                            // handle bulk delete if needed
                            setConfirmDialogOpen(false);
                        }}
                    >
                        Delete
                    </Button>
                }
            />
        </Card>
    );
}

// Helper for link actions in grid
function GridActionsLinkItem({ href, label, icon, showInMenu, target }: any) {
    return (
        <MenuItem>
            <Link
                target={target}
                component={RouterLink}
                href={href}
                underline="none"
                color="inherit"
                sx={{ width: 1, display: 'flex', alignItems: 'center' }}
            >
                {icon && <ListItemIcon>{icon}</ListItemIcon>}
                {label}
            </Link>
        </MenuItem>
    );
}
