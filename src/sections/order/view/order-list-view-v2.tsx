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

import { useState, useEffect, useCallback } from 'react';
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

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { PRODUCT_SORT_OPTIONS, PRODUCT_STOCK_OPTIONS } from 'src/_mock';
import { useGetProducts } from 'src/actions/product';
import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { listProducts } from 'src/redux/actions/ProductActions';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { PRODUCT_DETAILS_RESET, PRODUCT_UPDATE_RESET } from 'src/redux/constants/productConstants';
import { Stack, TextField, useTheme } from '@mui/material';
import axiosInstance from 'src/lib/axios';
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
  RenderCellInvoice,
  RenderCellSubtotal,
  RenderCellUserInfo,
  RenderCellStatus,
} from 'src/sections/product/product-table-row';
import { ProductTableToolbar } from 'src/sections/product/product-table-toolbar';
import { ProductTableFiltersResult } from 'src/sections/product/product-table-filters-result';
import { listOrders } from 'src/redux/actions/OrderActions';
import { useGetOrders } from 'src/actions/order';
import { TableHeadCustom } from 'src/components/table';
import { InvoiceAnalytic } from 'src/sections/invoice/invoice-analytic';

// ----------------------------------------------------------------------

const PUBLISH_OPTIONS = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
];

const HIDE_COLUMNS = { category: false };

const HIDE_COLUMNS_TOGGLABLE = ['category', 'actions'];

// ----------------------------------------------------------------------

export function OrderListViewV2() {
  const confirmDialog = useBoolean();
  const dispatch = useDispatch<AppDispatch>();
  const [actionLoading, setActionLoading] = useState(false);
  const { orders, ordersLoading } = useGetOrders();
  const theme = useTheme();

  const [tableData, setTableData] = useState<any[]>(orders);
  const [selectedRowIds, setSelectedRowIds] = useState<GridRowSelectionModel>([]);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const userLogin = useSelector((state: any) => state.userLogin);
  const { userInfo } = userLogin;
  const filters = useSetState<IProductTableFilters>({ publish: [], stock: [], status: [] });
  const { state: currentFilters } = filters;

  const [columnVisibilityModel, setColumnVisibilityModel] =
    useState<GridColumnVisibilityModel>(HIDE_COLUMNS);

  // console.log('Product list from redux ==>', products);
  useEffect(() => {
    if (orders.length) {
      setTableData(orders);
    }
  }, [orders]);

  const canReset = currentFilters.publish.length > 0 || currentFilters.stock.length > 0;

  const dataFiltered = applyFilter({
    inputData: tableData,
    filters: currentFilters,
  });

  const handlePagination = ({ page, pageSize }: any) => {
    dispatch(listOrders({ pageSize, page }));
  };

  const handleDeleteRow = useCallback(
    (id: string) => {
      const deleteRow = tableData.filter((row) => row.id !== id);

      toast.success('Delete success!');

      setTableData(deleteRow);
    },
    [tableData]
  );

  const handleDeleteRows = useCallback(async () => {
    setActionLoading(true);
    if (selectedRowIds.length === 0) {
      toast.info('No rows selected');
      return;
    }

    try {
      // fire off deletes in parallel
      //   await Promise.all(selectedRowIds.map((id) => axiosInstance.delete(`/api/products/${id}`)));

      dispatch(listOrders({ pageSize: 10, page: 1 }));
      toast.success(`Deleted ${selectedRowIds.length} product(s)`);

      // remove them locally
      setTableData((prev) => prev.filter((row) => !selectedRowIds.includes(row.id)));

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
      />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentFilters, selectedRowIds]
  );

  const columns: GridColDef[] = [
    { field: 'category', headerName: 'Category', filterable: false },
    {
      field: 'invoiceNumber',
      headerName: 'Invoice',
      flex: 1,
      width: 100,
      hideable: false,
      renderCell: (params) => <RenderCellInvoice params={params} />,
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
      field: 'subtotal',
      headerName: 'Sub Total',
      width: 140,
      //   editable: true,
      //   renderCell: (params) => 'User Email',

      renderCell: (params) => <RenderCellSubtotal params={params} />,
    },
    {
      field: 'username',
      headerName: 'User Name',
      width: 160,
      //   renderCell: (params) => 'User Name',

      renderCell: (params) => <RenderCellUserInfo params={params} type={'name'} />,
    },
    {
      field: 'useremail',
      headerName: 'User Email',
      width: 160,
      //   renderCell: (params) => 'User Name',

      renderCell: (params) => <RenderCellUserInfo params={params} type={'email'} />,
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
      field: 'paymentStatus',
      headerName: 'Payment Status',
      width: 100,
      editable: false,
      renderCell: (params) => <RenderCellStatus params={params} />,
    },
    // {
    //   field: 'variations',
    //   headerName: 'Variations',
    //   width: 100,
    //   editable: false,
    //   renderCell: (params) => <RenderCellVariations params={params} />,
    // },
    // {
    //   field: 'priority',
    //   headerName: 'Priority',
    //   width: 100,
    //   editable: true,
    //   renderCell: (params) => <RenderCellProiority params={params} />,
    // },
    // {
    //   field: 'quantity',
    //   headerName: 'Quantity',
    //   width: 100,
    //   editable: true,
    //   renderCell: (params) => <RenderCellQuantity params={params} />,
    // },
    // {
    //   field: 'badge',
    //   headerName: 'Badge',
    //   width: 100,
    //   editable: true,
    //   renderCell: (params) => <RenderCellBadge params={params} />,
    // },
    // {
    //   field: 'itemCode',
    //   headerName: 'Item Code',
    //   width: 100,
    //   editable: true,
    //   renderCell: (params) => <RenderCellItemCode params={params} />,
    //   // renderEditCell: (params) => console.log('in render edit cell', params),
    // },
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
          href={paths.dashboard.order.details(params.row.id)}
        />,
        // <GridActionsLinkItem
        //   showInMenu
        //   icon={<Iconify icon="solar:pen-bold" />}
        //   label="Edit"
        //   href={paths.dashboard.product.edit(params.row.id)}
        //   onClick={() => {
        //     // dispatch({ type: ORDER });
        //     // dispatch({ type: ORDE });
        //   }}
        // />,
        // <GridActionsCellItem
        //   showInMenu={false}
        //   icon={<Iconify icon="solar:trash-bin-trash-bold" />}
        //   label="Delete"
        //   onClick={() => handleDeleteRow(params.row.id)}
        //   sx={{ color: 'error.main' }}
        // />,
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

      //   await axiosInstance.patch(`/api/products/${id}`, { changedFields });
      //   dispatch(
      //     listProducts(
      //       10,
      //       1 // your action expects 1-based page?
      //     )
      //   );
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
      <DashboardContent
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <CustomBreadcrumbs
          heading="List"
          links={[
            { name: 'Dashboard', href: paths.dashboard.root },
            { name: 'Orders', href: paths.dashboard.order.root },
            { name: 'List' },
          ]}
          sx={{ mb: 3 }}
        />

        {/* Analytics row */}
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
          <InvoiceAnalytic
            title="Total Orders"
            total={tableData.length}
            percent={100}
            price={100}
            icon="solar:bill-list-bold-duotone"
            color={theme.vars.palette.info.main}
          />
          <InvoiceAnalytic
            title="Total Orders"
            total={tableData.length}
            percent={100}
            price={100}
            icon="solar:bill-list-bold-duotone"
            color={theme.vars.palette.info.main}
          />
          <InvoiceAnalytic
            title="Total Orders"
            total={tableData.length}
            percent={100}
            price={100}
            icon="solar:bill-list-bold-duotone"
            color={theme.vars.palette.info.main}
          />
          <InvoiceAnalytic
            title="Total Orders"
            total={tableData.length}
            percent={100}
            price={100}
            icon="solar:bill-list-bold-duotone"
            color={theme.vars.palette.info.main}
          />

          {/* add more cards as needed */}
        </Stack>

        {/* DataGrid in a flexed Card */}
        <Card
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0, // so children can shrink on overflow
          }}
        >
          {/* Box wrapper to allow DataGrid to fill height */}
          <Box sx={{ flex: 1, minHeight: 0 }}>
            <DataGrid
              checkboxSelection
              disableRowSelectionOnClick
              rows={dataFiltered}
              columns={columns}
              loading={ordersLoading || actionLoading}
              pageSizeOptions={[5, 10, 20, { value: -1, label: 'All' }]}
              initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
              onRowSelectionModelChange={(m) => setSelectedRowIds(m as typeof selectedRowIds)}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={setColumnVisibilityModel}
              slots={{
                toolbar: CustomToolbarCallback,
                noRowsOverlay: () => <EmptyContent />,
                noResultsOverlay: () => <EmptyContent title="No results found" />,
              }}
              pagination
              onPaginationModelChange={({ page, pageSize }) => handlePagination({ page, pageSize })}
              getRowHeight={() => 'auto'}
              sx={{
                height: '100%', // fill the Box
                [`& .${gridClasses.cell}`]: {
                  alignItems: 'center',
                  display: 'inline-flex',
                },
              }}
              editMode="cell"
              processRowUpdate={processRowUpdate}
              onCellEditStart={(params) => {
                console.log('Started Editing', params);
              }}
              onCellEditStop={(params) => {
                console.log('Stopped Editing', params);
              }}
            />
          </Box>
        </Card>
      </DashboardContent>
      {renderConfirmDialog()}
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

  onOpenConfirmDeleteRows: () => void;
};

function CustomToolbar({
  filters,
  canReset,
  selectedRowIds,
  filteredResults,
  setFilterButtonEl,
  onOpenConfirmDeleteRows,
}: CustomToolbarProps) {
  return (
    <>
      <GridToolbarContainer>
        <ProductTableToolbar
          filters={filters}
          options={{
            stocks: [],
            publishs: [],
            badge: [],
            status: [
              { label: 'Pending', value: 'pending' },
              { label: 'Success', value: 'success' },
              { label: 'Cancelled', value: 'cancelled' },
              { label: 'Completed', value: 'completed' },
            ],
          }}
          isOrder={true}
        />

        <GridToolbarQuickFilter />

        <Box
          sx={{
            gap: 1,
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          {!!selectedRowIds.length && (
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
          <GridToolbarExport />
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
};

export function GridActionsLinkItem({
  ref,
  href,
  label,
  icon,
  sx,
  onClick,
}: GridActionsLinkItemProps) {
  return (
    <MenuItem ref={ref} sx={sx}>
      <Link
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
  inputData: any[];
  filters: IProductTableFilters;
};

function applyFilter({ inputData, filters }: ApplyFilterProps) {
  const { stock, publish, status } = filters;

  if (stock.length) {
    inputData = inputData.filter((product) => stock.includes(product.inventoryType));
  }

  if (publish.length) {
    inputData = inputData.filter((product) => publish.includes(product.publish));
  }

  if (status.length) {
    inputData = inputData.filter((order) => status.includes(order.paymentStatus));
  }

  return inputData;
}
