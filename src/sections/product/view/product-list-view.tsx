'use client';

import type { Theme, SxProps } from '@mui/material/styles';
import type { UseSetStateReturn } from 'minimal-shared/hooks';
import type { IProductItem, IProductTableFilters } from 'src/types/product';
import type {
  GridColDef,
  GridSlotProps,
  GridRowSelectionModel,
  GridActionsCellItemProps,
  GridColumnVisibilityModel,
} from '@mui/x-data-grid';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useBoolean, useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import {
  DataGrid,
  gridClasses,
  GridToolbarExport,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbarQuickFilter,
  GridToolbarFilterButton,
  GridToolbarColumnsButton,
} from '@mui/x-data-grid';

import { LIVE_URL, paths, STAGING_URL } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { PRODUCT_SORT_OPTIONS, PRODUCT_STOCK_OPTIONS } from 'src/_mock';
import { useGetProducts } from 'src/actions/product';
import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ProductTableToolbar } from '../product-table-toolbar';
import { ProductTableFiltersResult } from '../product-table-filters-result';
import {
  RenderCellStock,
  RenderCellPrice,
  RenderCellPublish,
  RenderCellProduct,
  RenderCellCreatedAt,
  RenderCellVariations,
  RenderCellItemCode,
  RenderCellBadge,
  RenderCellProiority,
  RenderCellQuantity,
  RenderCellVariationsType,
} from '../product-table-row';
import { RenderCellDesc } from '../product-table-row';
import { deleteProduct, listProducts, fetchProductKpis } from 'src/redux/actions/ProductActions';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { PRODUCT_DETAILS_RESET, PRODUCT_UPDATE_RESET } from 'src/redux/constants/productConstants';
import { TextField } from '@mui/material';
import axiosInstance from 'src/lib/axios';
import { ProductSearch } from '../product-search';
import Switch from '@mui/material/Switch';
import AccessDenied from 'src/components/AccessDenied';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import HistoryIcon from '@mui/icons-material/History';
import Typography from '@mui/material/Typography';
import { InvoiceAnalytic } from 'src/sections/invoice/invoice-analytic';
import { Stack, Divider } from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import { useTheme } from '@mui/material/styles';

// ----------------------------------------------------------------------

const PUBLISH_OPTIONS = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
];

const HIDE_COLUMNS = { category: false };

const HIDE_COLUMNS_TOGGLABLE = ['category', 'actions'];

// ----------------------------------------------------------------------

const stripHtml = (html: string) => {
  if (!html) return '';
  const tmp = document.createElement('DIV');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
};

// ----------------------------------------------------------------------

function ProductHistoryDialog({ open, onClose, product }: { open: boolean; onClose: () => void; product: any }) {
  if (!product) return null;
  const history = product.history || {};
  const createdBy = history.createdBy || product.createdBy || {};
  const updates = Array.isArray(history) ? history : [];
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Product History</DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
            Created by:
          </Typography>
          <Typography variant="body2" sx={{ ml: 2, display: 'inline-block' }}>
            {createdBy.name || createdBy.email || createdBy.id || 'Unknown'}
            {product?.createdAt && (
              <span style={{ marginLeft: 16, color: '#888' }}>
                on {new Date(product?.createdAt).toLocaleString()}
              </span>
            )}
          </Typography>
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
            Update History
          </Typography>
          {updates.length > 0 ? (
            <Table size="small" sx={{ background: 'background.paper', borderRadius: 2, mb: 2 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', p: 1 }}>Updated By</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', p: 1 }}>Date and Time</TableCell>
                  {/* <TableCell sx={{ fontWeight: 'bold', p: 1 }}>Changes</TableCell> */}
                </TableRow>
              </TableHead>
              <TableBody>
                {updates.map((u: any, idx: number) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ p: 1 }}>{u.updatedBy?.name || u.updatedBy?.email || u.id || 'Unknown'}</TableCell>
                    <TableCell sx={{ p: 1 }}>{u.updatedAt ? new Date(u.updatedAt).toLocaleString() : ''}</TableCell>
                    {/* <TableCell sx={{ p: 1 }}>{u.changes ? JSON.stringify(u.changes) : ''}</TableCell> */}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Typography variant="body2" sx={{ color: '#888', ml: 2 }}>
              No update history available.
            </Typography>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
}

// ----------------------------------------------------------------------

export function ProductListView() {
  const confirmDialog = useBoolean();
  const dispatch = useDispatch<AppDispatch>();
  const [actionLoading, setActionLoading] = useState(false);
  const { products, productsLoading, metadata } = useGetProducts();

  const [selectedRowIds, setSelectedRowIds] = useState<GridRowSelectionModel>([]);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const userLogin = useSelector((state: any) => state.userLogin);
  const { userInfo } = userLogin;
  const filters = useSetState<IProductTableFilters>({ publish: [], stock: [], status: [] });
  const { state: currentFilters } = filters;

  const [columnVisibilityModel, setColumnVisibilityModel] =
    useState<GridColumnVisibilityModel>(HIDE_COLUMNS);

  const [searchQuery, setSearchQuery] = useState('');
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [historyProduct, setHistoryProduct] = useState<any>(null);

  const theme = useTheme();
  const productKpiState = useSelector((state: any) => state.productKpis);
  const { kpis, loading: kpiLoading } = productKpiState;

  useEffect(() => {
    dispatch(fetchProductKpis());
  }, [dispatch]);

  // Server-side search: fetch products from API when searchQuery changes
  // useEffect(() => {
  //   dispatch(listProducts(10, 1, searchQuery));
  // }, [dispatch, searchQuery]);

  useEffect(() => {
    if (products.length) {
      // Optionally reset selection or other state here
    }
  }, [products]);

  const canReset = currentFilters.publish.length > 0 || currentFilters.stock.length > 0;

  // Use products from Redux, not local filtering
  const dataFiltered = applyFilter({
    inputData: products,
    filters: currentFilters,
  });

  const handlePagination = ({ page, pageSize }: any) => {
    dispatch(listProducts(pageSize, page));
  };

  const handleDeleteRow = useCallback(
    (id: string) => {

      dispatch(deleteProduct(Number(id)));
      toast.success('Delete success!');
      dispatch(
        listProducts(
          50,
          1 // your action expects 1-based page?
        )
      );
      // No need to setTableData or depend on tableData; remove unused code and dependency
    },
    []
  );

  const handleDeleteRows = useCallback(async () => {
    setActionLoading(true);
    if (selectedRowIds.length === 0) {
      toast.info('No rows selected');
      return;
    }

    try {
      // fire off deletes in parallel
      await Promise.all(selectedRowIds.map((id) => dispatch(deleteProduct(Number(id)))));

      dispatch(
        listProducts(
          50,
          1 // your action expects 1-based page?
        )
      );
      toast.success(`Deleted ${selectedRowIds.length} product(s)`);

      // clear selection
      setSelectedRowIds([]);
      setActionLoading(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete some products');
      setActionLoading(false);
    }
  }, [selectedRowIds]);

  const CustomToolbarCallback = useCallback(
    () => (
      <CustomToolbar
        filters={filters}
        canReset={canReset}
        selectedRowIds={selectedRowIds}
        setFilterButtonEl={setFilterButtonEl}
        filteredResults={dataFiltered.length}
        onOpenConfirmDeleteRows={confirmDialog.onTrue}
        dataFiltered={dataFiltered}
        userInfo={userInfo}
      />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentFilters, selectedRowIds, dataFiltered]
  );
  function PublishSwitchCell({ value, id, row, processRowUpdate }: { value: boolean; id: number; row: any; processRowUpdate: (newRow: any, oldRow: any) => Promise<any> }) {
    const [loading, setLoading] = useState(false);

    const handleToggle = async (event: React.ChangeEvent<HTMLInputElement>) => {
      setLoading(true);
      try {
        const newRow = { ...row, published: event.target.checked };
        await processRowUpdate(newRow, row);
        toast.success('Publish status updated');
      } catch (err) {
        toast.error('Failed to update publish status');
      } finally {
        setLoading(false);
      }
    };

    return (
      <Switch
        checked={!!value}
        onChange={handleToggle}
        color="primary"
        disabled={loading}
      />
    );
  }

  const columns: GridColDef[] = [
    {
      field: 'published',
      headerName: 'Active',
      flex: 1,
      minWidth: 100,
      hideable: false,
      renderCell: (params) => (
        <PublishSwitchCell value={!!params.row.published} id={params.row.id} row={params.row} processRowUpdate={processRowUpdate} />
      ),
    }, {
      field: 'name',
      headerName: 'Product',
      flex: 1,
      minWidth: 360,
      hideable: false,
      renderCell: (params) => (
        <RenderCellProduct params={params} href={`${LIVE_URL}/${params?.row?.slug}`}
        />
      ),
    },
    {
      field: 'itemCode',
      headerName: 'Item Code',
      width: 100,
      editable: true,
      renderCell: (params) => <RenderCellItemCode params={params} />,
      // renderEditCell: (params) => console.log('in render edit cell', params),
    },
    {
      field: 'createdAt',
      headerName: 'Create at',
      width: 160,
      renderCell: (params) => <RenderCellCreatedAt params={params} />,
    },
    // {
    //   field: 'inventoryType',
    //   headerName: 'Stock',
    //   width: 160,
    //   type: 'singleSelect',
    //   valueOptions: PRODUCT_STOCK_OPTIONS,
    //   renderCell: (params) => <RenderCellStock params={params} />,
    // },
    {
      field: 'price',
      headerName: 'Price',
      width: 140,
      editable: false,
      renderCell: (params) => <RenderCellPrice params={params} />,
    },
    // {
    //   field: 'publish',
    //   headerName: 'Publish',
    //   width: 110,
    //   type: 'singleSelect',
    //   editable: true,
    //   valueOptions: PUBLISH_OPTIONS,
    //   renderCell: (params) => <RenderCellPublish params={params} />,
    // },
    {
      field: 'variationType',
      headerName: 'Variations Type',
      width: 100,
      editable: false,
      renderCell: (params) => <RenderCellVariationsType params={params} />,
    },
    {
      field: 'variations',
      headerName: 'Variations',
      width: 100,
      editable: false,
      renderCell: (params) => <RenderCellVariations params={params} />,
    },
    {
      field: 'priority',
      headerName: 'Priority',
      width: 100,
      editable: true,
      renderCell: (params) => <RenderCellProiority params={params} />,
    },
    {
      field: 'quantity',
      headerName: 'Quantity',
      width: 100,
      editable: false,
      renderCell: (params) => <RenderCellQuantity params={params} />,
    },
    {
      field: 'badge',
      headerName: 'Badge',
      width: 100,
      editable: true,
      renderCell: (params) => <RenderCellBadge params={params} />,
    },

    // {
    //   hideable: true,
    //   field: 'longDesc',
    //   headerName: 'Long Desc',
    //   width: 360,
    //   editable: false,
    //   renderCell: (params) => <RenderCellDesc desc={params?.row?.longDesc} />,
    // },
    // {
    //   hideable: true,
    //   field: 'longDescAr',
    //   headerName: 'Long Desc Ar',
    //   width: 360,
    //   editable: false,
    //   renderCell: (params) => <RenderCellDesc desc={params?.row?.longDescAr} />,
    // },
    // {
    //   hideable: true,
    //   field: 'shortDesc',
    //   headerName: 'Short Desc',
    //   width: 360,
    //   editable: false,
    //   renderCell: (params) => <RenderCellDesc desc={params?.row?.shortDesc} />,
    // },
    // {
    //   hideable: true,
    //   field: 'shortDescAr',
    //   headerName: 'Short Desc Ar',
    //   width: 360,
    //   editable: false,
    //   renderCell: (params) => <RenderCellDesc desc={params?.row?.shortDescAr} />,
    // },
    {
      field: 'history',
      headerName: 'History',
      width: 100,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Tooltip title="View History">
          <IconButton
            onClick={() => {
              setHistoryProduct(params.row);
              setHistoryDialogOpen(true);
            }}
            color="primary"
          >
            <HistoryIcon />
          </IconButton>
        </Tooltip>
      ),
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
        ...(userInfo?.role === 'admin' && userInfo?.permissions?.products?.delete ? [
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

  const getTogglableColumns = () =>
    columns
      .filter((column) => !HIDE_COLUMNS_TOGGLABLE.includes(column.field))
      .map((column) => column.field);

  const renderConfirmDialog = () => {
    if (userInfo.role === 'admin') {
      return (
        <ConfirmDialog
          open={confirmDialog.value}
          onClose={confirmDialog.onFalse}
          title="Delete"
          content={<>Admins Cannot Delete , Only Super Admins Can </>}
          action={
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                confirmDialog.onFalse();
              }}
            >
              Close
            </Button>
          }
        />
      );
    } else {
      return (
        <ConfirmDialog
          open={confirmDialog.value}
          onClose={confirmDialog.onFalse}
          title="Delete"
          content={
            <>
              Are you sure want to delete <strong> {selectedRowIds.length} </strong> items?
            </>
          }
          action={
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                handleDeleteRows();
                confirmDialog.onFalse();
              }}
            >
              Delete
            </Button>
          }
        />
      );
    }
  };

  const processRowUpdate = async (newRow: any, oldRow: any) => {
    const changedFields: Record<string, any> = {};
    Object.keys(newRow).forEach((key) => {
      const newValue = newRow[key];
      const oldValue = oldRow[key];

      if (newValue !== oldValue) {
        // if we're updating price, coerce to number
        if (key === 'price' || key === 'priority' || key === 'quantity') {
          changedFields[key] = Number(newValue);
        } else {
          changedFields[key] = newValue;
        }
      }
    });

    console.log('oldRow==>', oldRow);

    await handleCellEditCommit(changedFields, oldRow.id);
    return newRow;
  };

  const handleCellEditCommit = async (changedFields: any, id: any) => {
    try {
      setActionLoading(true);

      await axiosInstance.patch(`/api/products/${id}`, { changedFields });
      dispatch(
        listProducts(
          50,
          1 // your action expects 1-based page?
        )
      );
      setActionLoading(false);
      toast.success(`Updated successfully`);
    } catch (err) {
      console.error(err);
      toast.error('Update failed');
      setActionLoading(false);
    }
  };

  return (
    <>

      {!userInfo?.permissions?.products?.view ? <AccessDenied /> : <>
        <DashboardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <CustomBreadcrumbs
            heading="List"
            links={[
              { name: 'Dashboard', href: paths.dashboard.root },
              { name: 'Product', href: paths.dashboard.product.root },
              { name: 'List' },
            ]}
            action={
              <Button
                component={RouterLink}
                href={paths.dashboard.product.new}
                variant="contained"
                startIcon={<Iconify icon="mingcute:add-line" />}
              >
                New product
              </Button>
            }
            sx={{ mb: { xs: 3, md: 5 } }}
          />

          {/* KPI Cards */}
          <Card sx={{ mb: 3, p: 2 }}>
            {kpiLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 120 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Stack direction="row" spacing={2} divider={<Divider orientation="vertical" flexItem sx={{ borderStyle: 'dashed' }} />}>
                <InvoiceAnalytic
                  title="Total Products"
                  total={kpis?.totalProducts || 0}
                  price={0}
                  percent={100}
                  icon="solar:cart-3-bold"
                  color={theme.vars.palette.info.main}
                />
                <InvoiceAnalytic
                  title="Published Products"
                  total={kpis?.totalPublished || 0}
                  price={0}
                  percent={kpis?.totalProducts ? (kpis.totalPublished / kpis.totalProducts) * 100 : 0}
                  icon="solar:check-circle-bold"
                  color={theme.vars.palette.success.main}
                />
                <InvoiceAnalytic
                  title="Unpublished Products"
                  total={kpis?.totalUnpublished || 0}
                  price={0}
                  percent={kpis?.totalProducts ? (kpis.totalUnpublished / kpis.totalProducts) * 100 : 0}
                  icon="solar:close-circle-bold"
                  color={theme.vars.palette.error.main}
                />
              </Stack>
            )}
          </Card>

          {/* Search Bar */}
          <Box sx={{ mb: 3, maxWidth: 400 }}>
            <ProductSearch
              redirectPath={() => ''}
              sx={{ width: 1 }}
              onInputChange={(event: any, value: string) => {
                setSearchQuery(value);
                dispatch(listProducts(50, 1, value));
              }}
              disableNavigation
            />
          </Box>
          <Card
            sx={{
              minHeight: 1200,
              flexGrow: { md: 1 },
              display: { md: 'flex' },
              height: { xs: 800, md: '1px' },
              flexDirection: { md: 'column' },
            }}
          >
            <DataGrid
              // checkboxSelection
              disableRowSelectionOnClick
              rows={dataFiltered}
              columns={columns}
              loading={productsLoading || actionLoading}
              getRowHeight={() => 'auto'}
              pageSizeOptions={[25, 50, 100, { value: -1, label: 'All' }]}
              initialState={{ pagination: { paginationModel: { pageSize: 50 } } }}
              onRowSelectionModelChange={(newSelectionModel) => setSelectedRowIds(newSelectionModel)}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={(newModel) => setColumnVisibilityModel(newModel)}
              slots={{
                toolbar: CustomToolbarCallback,
                noRowsOverlay: () => <EmptyContent />,
                noResultsOverlay: () => <EmptyContent title="No results found" />,
              }}
              slotProps={{
                toolbar: { setFilterButtonEl },
                panel: { anchorEl: filterButtonEl },
                columnsManagement: { getTogglableColumns },
              }}
              pagination
              onPaginationModelChange={({ pageSize, page }) => {
                handlePagination({ pageSize, page });
              }}
              sx={{ [`& .${gridClasses.cell}`]: { alignItems: 'center', display: 'inline-flex' } }}
              onCellEditStart={(params) => {
                const { id, field, value } = params;
                console.log('Started Editing ==>', { id, field, value });
              }}
              processRowUpdate={processRowUpdate}
              onCellEditStop={(params) => {
                const { id, field, value } = params;
                console.log('Stoped Editing ==>', { id, field, value });
              }}
              editMode="cell"
            />
          </Card>
        </DashboardContent>

        {renderConfirmDialog()}
        <ProductHistoryDialog open={historyDialogOpen} onClose={() => setHistoryDialogOpen(false)} product={historyProduct} />
      </>}

    </>
  );
}

// ----------------------------------------------------------------------

declare module '@mui/x-data-grid' {
  interface ToolbarPropsOverrides {
    setFilterButtonEl: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  }
}

type CustomToolbarProps = GridSlotProps['toolbar'] & {
  canReset: boolean;
  filteredResults: number;
  selectedRowIds: GridRowSelectionModel;
  filters: UseSetStateReturn<IProductTableFilters>;
  dataFiltered: IProductItem[];
  onOpenConfirmDeleteRows: () => void;
  userInfo: any;
};

function CustomToolbar({
  filters,
  canReset,
  selectedRowIds,
  filteredResults,
  setFilterButtonEl,
  onOpenConfirmDeleteRows,
  dataFiltered,
  userInfo,
}: CustomToolbarProps) {
  const handleExport = () => {
    const rows: string[][] = [];

    // Header row: added Variation Type column before Variation Name
    const header = [
      'Name',
      'Active',
      'Item Code',
      'Price',
      'Quantity',
      'Badge',
      'Variation Type',       // New column added here
      'Variation Name',
      'Variation Item Code',
      'Variation Quantity',
      'Variation Price',
      'Variation Active'
    ];
    rows.push(header);

    dataFiltered.forEach((row: IProductItem) => {
      const hasVariations = row.variations && row.variations.length > 0;
      // Main product row
      rows.push([
        row.name || '',
        row.published ? 'Active' : 'Not Active',
        row.itemCode || '',
        row.price != null ? row.price.toString() : '',
        row.quantity != null ? row.quantity.toString() : '',
        row.badge || '',
        hasVariations ? `${row.variationType}` : 'Single',  // Variation Type: 'Single' if no variations
        '', // Variation Name empty for product row
        '', // Variation Item Code empty
        '', // Variation Quantity empty
        '', // Variation Price empty
        '',
      ]);

      if (hasVariations) {
        row.variations.forEach((variation: any) => {
          rows.push([
            '', // Empty main product columns for sub-rows
            '',
            '',
            '',
            '',
            '',
            variation.type || '',           // Variation Type for this variation
            variation.name || '',
            variation.itemCode || '',
            variation.quantity != null ? variation.quantity.toString() : '',
            variation.price != null ? variation.price.toString() : '',
            variation.active ? 'Active' : 'Not Active',

          ]);
        });
      }
    });

    const csvString = rows
      .map(row =>
        row
          .map(value => `"${String(value).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8-sig' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'product-descriptions.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };



  return (
    <>
      <GridToolbarContainer>
        {/* <ProductTableToolbar
          filters={filters}
          options={{
            stocks: PRODUCT_STOCK_OPTIONS,
            publishs: PUBLISH_OPTIONS,
            badge: PRODUCT_SORT_OPTIONS,
            status: [],
          }}
        /> */}

        {/* <GridToolbarQuickFilter /> */}




        <Box
          sx={{
            gap: 1,
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          {!!selectedRowIds.length && userInfo?.role === 'suadmin' && (
            <Button
              size="small"
              color="error"
              startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
              onClick={onOpenConfirmDeleteRows}
            >
              Delete ({selectedRowIds.length})
            </Button>
          )}

          <GridToolbarColumnsButton />
          <GridToolbarFilterButton ref={setFilterButtonEl} />
          <Button
            size="small"
            startIcon={<Iconify icon="solar:download-bold" />}
            onClick={handleExport}
          >
            Export
          </Button>
        </Box>
      </GridToolbarContainer>

      {canReset && (
        <ProductTableFiltersResult
          filters={filters}
          totalResults={filteredResults}
          sx={{ p: 2.5, pt: 0 }}
        />
      )}
    </>
  );
}

// ----------------------------------------------------------------------

type GridActionsLinkItemProps = Pick<GridActionsCellItemProps, 'icon' | 'label' | 'showInMenu'> & {
  href: string;
  sx?: SxProps<Theme>;
  ref?: React.RefObject<HTMLLIElement | null>;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  target?: string;
};

export function GridActionsLinkItem({
  ref,
  href,
  label,
  icon,
  sx,
  onClick,
  target
}: GridActionsLinkItemProps) {
  return (
    <MenuItem ref={ref} sx={sx}>
      <Link
        target={target}
        onClick={onClick}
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

// ----------------------------------------------------------------------

type ApplyFilterProps = {
  inputData: IProductItem[];
  filters: IProductTableFilters;
};

function applyFilter({ inputData, filters }: ApplyFilterProps) {
  const { stock, publish } = filters;

  if (stock.length) {
    inputData = inputData.filter((product) => stock.includes(product.inventoryType));
  }

  if (publish.length) {
    inputData = inputData.filter((product) => publish.includes(product.publish));
  }

  return inputData;
}
