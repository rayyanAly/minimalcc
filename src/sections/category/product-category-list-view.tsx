"use client"
import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    DataGrid,
    GridColDef,
    GridRowSelectionModel,
    GridRenderCellParams,
    GridRowId,
} from '@mui/x-data-grid';
import {
    Card,
    Button,
    Box,
    TextField,
    Stack,
    Avatar,
    Typography,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Switch,
} from '@mui/material';
import { AppDispatch, RootState } from 'src/redux/store';
import { listAllCategories, updateCategory, patchCategoryPublished, getCategoryDetails } from 'src/redux/actions/CategoryActions';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { EmptyContent } from 'src/components/empty-content';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { ICategory } from 'src/types/category';
import { ROUTE } from 'src/global-config';
import { RenderCellCreatedAt } from '../product/product-table-row';

export default function ProductCategoryListView() {
    const dispatch = useDispatch<AppDispatch>();
    const { loading, categories, metaData } = useSelector((state: RootState) => state.allCategoryList || { categories: [], metaData: {}, loading: false });
    const userLogin = useSelector((state: any) => state.userLogin);
    const { userInfo } = userLogin;
    const totalPages = metaData.totalPages || 1;
    const totalItems = metaData.totalItems || 0;
    const [paginationModel, setPaginationModel] = useState({ page: (metaData.currentPage || 1) - 1, pageSize: metaData.pageSize });
    const [search, setSearch] = useState('');
    const [selectedRowIds, setSelectedRowIds] = useState<GridRowSelectionModel>([]);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [subCatModalOpen, setSubCatModalOpen] = useState(false);
    const [subCatModalList, setSubCatModalList] = useState<ICategory[]>([]);
    const [categoriesState, setCategoriesState] = useState<ICategory[]>([]);

    useEffect(() => {
        dispatch(listAllCategories({ pageSize: paginationModel.pageSize, page: paginationModel.page + 1, search: search, parentCategory: '', withSub: true }));
    }, [dispatch, paginationModel, search]);

    useEffect(() => {
        setCategoriesState(categories);
    }, [categories]);

    // Keep paginationModel in sync with metaData
    useEffect(() => {
        setPaginationModel({
            page: (metaData.currentPage || 1) - 1,
            pageSize: metaData.pageSize || 10,
        });
    }, [metaData.currentPage, metaData.pageSize]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setPaginationModel((prev) => ({ ...prev, page: 0 }));
    };

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setConfirmDialogOpen(true);
    };

    const confirmDelete = () => {
        // TODO: dispatch deleteCategory(deleteId)
        toast.success('Category deleted!');
        setConfirmDialogOpen(false);
        setDeleteId(null);
    };

    const handleOpenSubCatModal = (subcategories: ICategory[]) => {
        setSubCatModalList(subcategories);
        setSubCatModalOpen(true);
    };
    const handleCloseSubCatModal = () => {
        setSubCatModalOpen(false);
        setSubCatModalList([]);
    };

    // Cell editing logic
    const processRowUpdate = async (newRow: ICategory, oldRow: ICategory) => {
        const changedFields: Partial<ICategory> = {};
        (['name', 'arName', 'priority'] as (keyof ICategory)[]).forEach((key) => {
            if (newRow[key] !== oldRow[key]) {
                changedFields[key] = newRow[key];
            }
        });
        if (Object.keys(changedFields).length > 0) {
            try {
                await dispatch(updateCategory(newRow.id, changedFields, [], []));
                toast.success('Category updated');
            } catch (err: any) {
                toast.error('Update failed');
            }
        }
        return { ...oldRow, ...changedFields };
    };

    // Publish switch logic
    const PublishSwitchCell = ({ value, id, row }: { value: boolean; id: number; row: ICategory }) => {
        const [loading, setLoading] = useState(false);
        const [checked, setChecked] = useState(!!value);

        useEffect(() => {
            setChecked(!!value);
        }, [value]);

        const handleToggle = async (event: React.ChangeEvent<HTMLInputElement>) => {
            const newChecked = event.target.checked;
            setChecked(newChecked); // Optimistic update
            setCategoriesState((prev) =>
                prev.map((cat) => (cat.id === id ? { ...cat, published: newChecked } : cat))
            );
            setLoading(true);
            try {
                await dispatch(patchCategoryPublished(id, newChecked));
                toast.success('Publish status updated');
            } catch (err) {
                setChecked(!newChecked); // Revert on error
                setCategoriesState((prev) =>
                    prev.map((cat) => (cat.id === id ? { ...cat, published: !newChecked } : cat))
                );
                toast.error('Failed to update publish status');
            } finally {
                setLoading(false);
            }
        };
        return (
            <Switch checked={checked} onChange={handleToggle} color="primary" disabled={loading} />
        );
    };

    // Subcategory publish switch for modal
    const SubcategoryPublishSwitch = ({ value, id }: { value: boolean; id: number }) => {
        const [loading, setLoading] = useState(false);
        const [checked, setChecked] = useState(!!value);

        useEffect(() => {
            setChecked(!!value);
        }, [value]);

        const handleToggle = async (event: React.ChangeEvent<HTMLInputElement>) => {
            const newChecked = event.target.checked;
            setChecked(newChecked); // Optimistic update
            setSubCatModalList((prev) =>
                prev.map((cat) => (cat.id === id ? { ...cat, published: newChecked } : cat))
            );
            setLoading(true);
            try {
                await dispatch(patchCategoryPublished(id, newChecked));
                toast.success('Publish status updated');
            } catch (err) {
                setChecked(!newChecked); // Revert on error
                setSubCatModalList((prev) =>
                    prev.map((cat) => (cat.id === id ? { ...cat, published: !newChecked } : cat))
                );
                toast.error('Failed to update publish status');
            } finally {
                setLoading(false);
            }
        };
        return (
            <Switch checked={checked} onChange={handleToggle} color="primary" disabled={loading} />
        );
    };

    const columns: GridColDef[] = [
        {
            field: 'published',
            headerName: 'Active',
            width: 100,
            editable: false,
            renderCell: (params) => (
                <PublishSwitchCell value={!!params.row.published} id={params.row.id} row={params.row} />
            ),
        },
        {
            field: 'image',
            headerName: 'Image',
            width: 64,
            renderCell: (params: GridRenderCellParams) =>
                params.value ? (
                    <Avatar
                        src={`${ROUTE.IMAGE_CDN}/category/${params.value}`}
                        alt={params.row.name}
                        sx={{ width: 48, height: 48 }}
                    />
                ) : null,
            sortable: false,
            filterable: false,
            editable: false,
        },
        { field: 'name', headerName: 'Name', flex: 1, minWidth: 160, editable: true },
        { field: 'arName', headerName: 'Arabic Name', flex: 1, minWidth: 160, editable: true },
        { field: 'priority', headerName: 'Priority', width: 100, editable: true },
        {
            field: 'createdAt',
            headerName: 'Create at',
            width: 160,
            renderCell: (params) => <RenderCellCreatedAt params={params} />,
        }, {
            field: 'subCategoryCount',
            headerName: 'Sub Category Count',
            width: 160,
            renderCell: (params: GridRenderCellParams) => {
                const count = params.row.subcategories ? params.row.subcategories.length : 0;
                return count > 0 ? (
                    <Button variant="text" onClick={() => handleOpenSubCatModal(params.row.subcategories)}>{count}</Button>
                ) : (
                    <span>0</span>
                );
            },
            sortable: false,
            filterable: false,
            editable: false,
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
            renderCell: (params: GridRenderCellParams) => (
                <Stack direction="row" spacing={1}>
                    <Button
                        component={RouterLink}
                        href={paths.dashboard.category.details(params.row.id)}
                        size="small"
                        startIcon={<Iconify icon="solar:eye-bold" />}
                        onClick={() => {

                            dispatch(getCategoryDetails(params.row.id));

                        }}
                    >
                        View
                    </Button>
                    <Button
                        component={RouterLink}
                        href={paths.dashboard.category.edit(params.row.id)}
                        size="small"
                        startIcon={<Iconify icon="solar:pen-bold" />}
                    >
                        Edit
                    </Button>
                    <IconButton color="error" size="small" onClick={() => handleDelete(params.row.id)}>
                        <Iconify icon="solar:trash-bin-trash-bold" />
                    </IconButton>
                </Stack>
            ),
        },
    ];

    return (
        <Card sx={{ minHeight: 640, flexGrow: 1, display: 'flex', flexDirection: 'column', p: 3 }}>
            <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                <TextField
                    label="Search Category"
                    value={search}
                    onChange={handleSearchChange}
                    size="small"
                />
                <Button
                    component={RouterLink}
                    href={paths.dashboard.category.new}
                    variant="contained"
                    startIcon={<Iconify icon="mingcute:add-line" />}
                >
                    New Category
                </Button>
            </Stack>
            <Box sx={{ flex: 1 }}>
                <DataGrid
                    rows={categoriesState}
                    columns={columns}
                    loading={loading}
                    getRowHeight={() => 'auto'}
                    pageSizeOptions={[5, 10, 20, { value: -1, label: 'All' }]}
                    paginationMode="server"
                    rowCount={totalItems}
                    paginationModel={paginationModel}
                    onPaginationModelChange={(model) => {
                        // DataGrid is 0-based, backend is 1-based
                        setPaginationModel(model);
                        dispatch(listAllCategories({
                            pageSize: model.pageSize,
                            page: model.page + 1,
                            search: search,
                            parentCategory: '',
                            withSub: true,
                        }));
                    }}
                    onRowSelectionModelChange={(newSelectionModel) => setSelectedRowIds(newSelectionModel)}
                    processRowUpdate={processRowUpdate}
                    slots={{
                        noRowsOverlay: () => <EmptyContent />,
                        noResultsOverlay: () => <EmptyContent title="No results found" />,
                    }}
                    sx={{ [`& .MuiDataGrid-cell`]: { alignItems: 'center', display: 'inline-flex' } }}
                    editMode="cell"
                />
                {/* Subcategory Modal */}
                <Dialog open={subCatModalOpen} onClose={handleCloseSubCatModal} maxWidth="sm" fullWidth>
                    <DialogTitle>Subcategories</DialogTitle>
                    <DialogContent>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Image</TableCell>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Published</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {subCatModalList.map((sub) => (
                                    <TableRow key={sub.id}>
                                        <TableCell>
                                            {sub.image && (
                                                <Avatar
                                                    src={`${ROUTE.IMAGE_CDN}/category/${sub.image}`}
                                                    alt={sub.name}
                                                    sx={{ width: 32, height: 32 }}
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell>{sub.name}</TableCell>
                                        <TableCell>
                                            <SubcategoryPublishSwitch value={!!sub.published} id={sub.id} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </DialogContent>
                </Dialog>
            </Box>
            <ConfirmDialog
                open={confirmDialogOpen}
                onClose={() => setConfirmDialogOpen(false)}
                title="Delete"
                content={<span>Are you sure you want to delete this category?</span>}
                action={
                    <Button
                        variant="contained"
                        color="error"
                        onClick={confirmDelete}
                    >
                        Delete
                    </Button>
                }
            />
        </Card>
    );
} 