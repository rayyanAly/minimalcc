'use client';

import type { TableHeadCellProps } from 'src/components/table';
import type { IOrderItem, IOrderTableFilters } from 'src/types/order';

import { useCallback, useEffect, useState } from 'react';
import { varAlpha } from 'minimal-shared/utils';
import { useBoolean, useSetState } from 'minimal-shared/hooks';
import { useDebounce } from 'src/hooks/use-debounce';
import { saveAs } from 'file-saver';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import TableBody from '@mui/material/TableBody';
import IconButton from '@mui/material/IconButton';
import { paths } from 'src/routes/paths';
import { fIsAfter, fIsBetween } from 'src/utils/format-time';
import { DashboardContent } from 'src/layouts/dashboard';
import { ORDER_STATUS_OPTIONS } from 'src/_mock';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  emptyRows,
  rowInPage,
  TableNoData,
  getComparator,
  TableEmptyRows,
  TableHeadCustom,
  TableSelectedAction,
  TablePaginationCustom,
} from 'src/components/table';

import { OrderTableRow } from '../order-table-row';
import { OrderTableToolbar } from '../order-table-toolbar';
import { OrderTableFiltersResult } from '../order-table-filters-result';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { getOrderKPIs, listOrders } from 'src/redux/actions/OrderActions';
import { ProgressBar } from 'src/components/progress-bar';
import {
  CircularProgress,
  Divider,
  LinearProgress,
  Stack,
  Typography,
  useTheme,
  TextField,
} from '@mui/material';
import { InvoiceAnalytic } from 'src/sections/invoice/invoice-analytic';
import AccessDenied from 'src/components/AccessDenied';
import { CouponManager } from 'src/sections/invoice/view/coupon-manager';

const STATUS_OPTIONS = [{ value: 'all', label: 'All' }, ...ORDER_STATUS_OPTIONS];

const TABLE_HEAD: TableHeadCellProps[] = [
  { id: 'orderNumber', label: 'Order', width: 88 },
  // { id: 'name', label: 'Customer' },
  { id: 'createdAt', label: 'Date', width: 140 },
  { id: 'totalQuantity', label: 'Items', width: 120, align: 'center' },
  { id: 'totalAmount', label: 'Price', width: 140 },
  { id: 'dicountAmount', label: 'Discount Amount', width: 140 },
  { id: 'shippingCharge', label: 'Shipping Chnarge', width: 140 },
  { id: 'User Agent', label: 'User Agent', width: 110 },
  { id: 'couponCode', label: 'Coupon Code' },
  { id: 'Payment Type', label: 'Payment Type', width: 110 },
  { id: 'Order Status', label: 'Order Status', width: 110 },
  { id: 'Payment Status', label: 'Payment Status', width: 110 },
  { id: '', width: 88 },
];

export function OrderListView() {
  const table = useTable({ defaultOrderBy: 'orderNumber' });
  const dispatch = useDispatch<AppDispatch>();
  const confirmDialog = useBoolean();
  const theme = useTheme();
  const [orderStatus, setOrderStatus] = useState(false);
  const userLogin = useSelector((state: any) => state.userLogin);
  const [exportAll, setExportAll] = useState(false);

  const { userInfo } = userLogin;
  const {
    loading,
    error,
    orders = [],
    metaData = {
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      pageSize: 10,
      sumOfOrdersAmount: 0,
      paymentStatusStats: 0,
      statusStats: 0,
    },
  } = useSelector((state: RootState) => state.orderList);

  // filters state
  const filters = useSetState<IOrderTableFilters>({
    name: '',
    status: 'all',
    startDate: null,
    endDate: null,
    couponCode: '',
  });
  const { state: currentFilters, setState: updateFilters } = filters;

  // Add debounced search
  const debouncedSearch = useDebounce(currentFilters.name, 500);
  const debouncedCouponCode = useDebounce(currentFilters.couponCode, 500);

  const dateError = fIsAfter(currentFilters.startDate, currentFilters.endDate);
  // console.log({ page: table.page, rowsPerPage: table.rowsPerPage });
  // const {su} = updateOrderDetail;
  // refetch whenever page/limit or any filter changes
  useEffect(() => {
    dispatch(
      listOrders({
        page: table.page + 1,
        pageSize: table.rowsPerPage,
        limit: table.rowsPerPage,
        paymentStatus: currentFilters.status !== 'all' ? currentFilters.status : undefined,
        search: debouncedSearch || undefined,
        couponCode: debouncedCouponCode || undefined,
        status: undefined,
        startDate: currentFilters.startDate
          ? currentFilters.startDate.utcOffset(0, true).format('YYYY-MM-DD')
          : undefined,
        endDate: currentFilters.endDate
          ? currentFilters.endDate?.utcOffset(0, true).format('YYYY-MM-DD')
          : undefined,
      })
    );

    // dispatch(getOrderKPIs());
  }, [
    dispatch,
    table.page,
    table.rowsPerPage,
    currentFilters.status,
    debouncedSearch,
    debouncedCouponCode,
    currentFilters.startDate,
    currentFilters.endDate,
  ]);

  // apply sorting & filtering to the redux orders
  const dataFiltered = applyFilter({
    inputData: orders,
    comparator: getComparator(table.order, table.orderBy),
    filters: currentFilters,
    dateError,
  });

  // Use the filtered data directly since it's already paginated from the server
  const dataInPage = dataFiltered;

  const canReset =
    !!currentFilters.name ||
    currentFilters.status !== 'all' ||
    (!!currentFilters.startDate && !!currentFilters.endDate);

  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  const handleDeleteRow = useCallback(
    (id: string) => {
      toast.success('Delete success!');
      table.onUpdatePageDeleteRow(dataInPage.length);
      // dispatch deleteOrder(id) if you have that action
    },
    [dataInPage.length, table]
  );

  const handleDeleteRows = useCallback(() => {
    toast.success('Delete success!');
    table.onUpdatePageDeleteRows(dataInPage.length, dataFiltered.length);
  }, [dataFiltered.length, dataInPage.length, table]);

  const handleFilterStatus = useCallback(
    (_: React.SyntheticEvent, newValue: string) => {
      table.onResetPage();
      updateFilters({ status: newValue });
    },
    [updateFilters, table]
  );

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title="Delete"
      content={
        <>
          Are you sure want to delete <strong>{table.selected.length}</strong> items?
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

  const getPercentByStatus = (data: number) => (metaData?.totalItems / data) * 100;

  // Add export logic and button to the toolbar
  function handleExport(dataFiltered: any[]) {
    if (!dataFiltered.length) return;

    console.log("in export ==>", dataFiltered)
    const csvData = dataFiltered.map((row: any) => {
      // Discount logic as in OrderTableRow
      const subtotal = row?.subtotal ?? 0;
      const couponDiscount = row?.couponDiscount ?? row?.couponPercent ?? row?.coupon?.discountPercent ?? 0;
      const couponCode = row?.couponCode ?? row?.coupon?.code;
      let discountValue = '0';
      if (couponCode && couponDiscount) {
        if ((subtotal * couponDiscount) / 100 > 100 && couponCode.toLowerCase() === 'first15') {
          discountValue = (row?.subtotal - 100).toString();
        } else {
          discountValue = (row?.subtotal - ((subtotal * couponDiscount) / 100)).toString();
        }
      }
      return {
        customerName: row?.address?.fullname ?? row?.User?.name ?? '',
        invoiceNumber: row?.invoiceNumber ?? '',
        createdDate: row?.createdAt ?? '',
        createdTime: row?.createdAt ? new Date(row.createdAt).toLocaleTimeString() : '',
        itemCount: row?.cart?.CartItem?.length ?? '',
        subtotal: row?.subtotal ?? '',
        discount: discountValue,
        userAgent: row?.userAgent ?? '',
        couponCode: row?.couponCode ?? '',
        paymentType: row?.paymentType ?? '',
        orderStatus: row?.status ?? '',
        paymentStatus: row?.paymentStatus ?? '',
      };
    });
    const csvString = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map((row: Record<string, any>) => Object.values(row).map((value) => `"${value ?? ''}"`).join(',')),
    ].join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvString], { type: 'text/csv;charset=utf-8-sig' });
    saveAs(blob, 'orders.csv');
  }

  return (
    <>

      {!userInfo?.permissions?.orders?.view ? <AccessDenied /> : <>
        <DashboardContent>
          <CustomBreadcrumbs
            heading="List"
            links={[
              { name: 'Dashboard', href: paths.dashboard.root },
              { name: 'Order', href: paths.dashboard.order.root },
              { name: 'List' },
            ]}
            sx={{ mb: { xs: 3, md: 5 } }}
          />




          <Card sx={{ mb: { xs: 3, md: 5 } }}>
            {loading ? (
              <Box>
                <LinearProgress color="primary" />
              </Box>
            ) : (
              <>


                <Scrollbar sx={{ minHeight: 108 }}>
                  <Typography padding={2} variant="h5">
                    Order Status
                  </Typography>
                  <Stack
                    divider={<Divider orientation="vertical" flexItem sx={{ borderStyle: 'dashed' }} />}
                    sx={{ py: 2, flexDirection: 'row' }}
                  >
                    {/* <InvoiceAnalytic
                    title="Total In Page"
                    total={Number(metaData?.pageSize)}
                    percent={100}
                    price={Number(metaData?.sumOfOrdersAmount)}
                    icon="solar:bill-list-bold-duotone"
                    color={theme.vars.palette.info.main}
                  /> */}

                    <InvoiceAnalytic
                      title="Confrimed"
                      total={metaData?.statusStats?.confirmed?.count}
                      percent={getPercentByStatus(metaData?.statusStats?.confirmed?.count)}
                      price={metaData?.statusStats?.confirmed?.sum}
                      icon="solar:file-check-bold-duotone"
                      color={theme.vars.palette.success.main}
                    />

                    <InvoiceAnalytic
                      title="Pending"
                      total={metaData?.statusStats?.pending?.count}
                      percent={getPercentByStatus(metaData?.statusStats?.pending?.count)}
                      price={metaData?.statusStats?.pending?.sum}
                      icon="solar:sort-by-time-bold-duotone"
                      color={theme.vars.palette.warning.main}
                    />

                    <InvoiceAnalytic
                      title="Completed"
                      total={metaData?.statusStats?.completed?.count}
                      percent={getPercentByStatus(metaData?.statusStats?.completed?.count)}
                      price={metaData?.statusStats?.completed?.sum}
                      // icon="solar:bell-bing-bold-duotone"
                      // color={theme.vars.palette.error.main}
                      icon="solar:file-check-bold-duotone"
                      color={theme.vars.palette.success.main}
                    />

                    <InvoiceAnalytic
                      title="Cancelled"
                      total={metaData?.statusStats?.cancelled?.count}
                      percent={getPercentByStatus(metaData?.statusStats?.cancelled?.count)}
                      price={metaData?.statusStats?.cancelled?.sum}
                      icon="solar:bell-bing-bold-duotone"
                      color={theme.vars.palette.error.main}
                    />
                  </Stack>
                </Scrollbar>
                <Divider />
                {/* <Scrollbar sx={{ minHeight: 108 }}>
                <Typography padding={2} variant="h5">
                  Payment Status
                </Typography>
                <Stack
                  divider={<Divider orientation="vertical" flexItem sx={{ borderStyle: 'dashed' }} />}
                  sx={{ py: 2, flexDirection: 'row' }}
                >
                  <InvoiceAnalytic
                    title="Total In Page"
                    total={Number(metaData?.pageSize)}
                    percent={100}
                    price={Number(metaData?.sumOfOrdersAmount)}
                    icon="solar:bill-list-bold-duotone"
                    color={theme.vars.palette.info.main}
                  />

                  <InvoiceAnalytic
                    title="Success"
                    total={metaData?.paymentStatusStats?.success?.count}
                    percent={getPercentByStatus(metaData?.paymentStatusStats?.success?.count)}
                    price={metaData?.paymentStatusStats?.success?.sum}
                    icon="solar:file-check-bold-duotone"
                    color={theme.vars.palette.success.main}
                  />

                  <InvoiceAnalytic
                    title="Pending"
                    total={metaData?.paymentStatusStats?.pending?.count}
                    percent={getPercentByStatus(metaData?.paymentStatusStats?.pending?.count)}
                    price={metaData?.paymentStatusStats?.pending?.sum}
                    icon="solar:sort-by-time-bold-duotone"
                    color={theme.vars.palette.warning.main}
                  />

                  <InvoiceAnalytic
                    title="Completed"
                    total={metaData?.statusStats?.completed?.count}
                    percent={getPercentByStatus(metaData?.statusStats?.completed?.count)}
                    icon="solar:bell-bing-bold-duotone"
                    color={theme.vars.palette.error.main}
                    icon="solar:file-check-bold-duotone"
                    color={theme.vars.palette.success.main}
                  />

                  <InvoiceAnalytic
                    title="Cancelled"
                    total={metaData?.paymentStatusStats?.cancelled?.count}
                    percent={getPercentByStatus(metaData?.paymentStatusStats?.cancelled?.count)}
                    price={metaData?.paymentStatusStats?.cancelled?.sum}
                    icon="solar:bell-bing-bold-duotone"
                    color={theme.vars.palette.error.main}
                  />
                </Stack>
              </Scrollbar> */}

              </>
            )}
          </Card>
          <Card>
            <Box sx={{ mb: 2, maxWidth: 320, mt: 2, marginLeft: 3 }}>
              <TextField
                label="Search by Coupon Code"
                value={currentFilters.couponCode}
                onChange={(e) => {
                  updateFilters({ couponCode: e.target.value })
                }}
                fullWidth
                size="small"
                variant="outlined"
              />
            </Box>
            <Typography padding={2} variant="h5">
              Status : {currentFilters.status.toUpperCase()}
            </Typography>
            <Tabs
              value={currentFilters.status}
              onChange={handleFilterStatus}
              sx={[
                (theme) => ({
                  px: 2.5,
                  boxShadow: `inset 0 -2px 0 0 ${varAlpha(
                    theme.vars.palette.grey['500Channel'],
                    0.08
                  )}`,
                }),
              ]}
            >
              {STATUS_OPTIONS.map((tab) => (
                <Tab
                  key={tab.value}
                  value={tab.value}
                  label={tab.label}
                  iconPosition="end"
                  icon={
                    <Label
                      variant={
                        tab.value === 'all' || tab.value === currentFilters.status ? 'filled' : 'soft'
                      }
                      color={
                        tab.value === 'success'
                          ? 'success'
                          : tab.value === 'pending'
                            ? 'warning'
                            : tab.value === 'cancelled'
                              ? 'error'
                              : 'default'
                      }
                    >
                      {
                        // count off the filtered or full list?
                        tab.value === 'all'
                          ? metaData.totalItems
                          : tab.value === 'success'
                            ? metaData?.paymentStatusStats?.success?.count
                            : tab.value === 'pending'
                              ? metaData?.paymentStatusStats?.pending?.count
                              : metaData?.paymentStatusStats?.cancelled?.count
                      }
                    </Label>
                  }
                />
              ))}
            </Tabs>

            {/* Coupon Code Search Field */}

            <OrderTableToolbar
              filters={filters}
              onResetPage={table.onResetPage}
              dateError={dateError}
            />

            {canReset && (
              <OrderTableFiltersResult
                filters={filters}
                totalResults={dataFiltered.length}
                onResetPage={table.onResetPage}
                sx={{ p: 2.5, pt: 0 }}
              />
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2, alignItems: 'center', gap: 2 }}>
              <Button
                size="small"
                startIcon={<Iconify icon="solar:download-bold" />}
                onClick={() => handleExport(exportAll ? orders : dataFiltered)}
              >
                Export{exportAll ? ' All' : ''}
              </Button>
              {/* <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <input
                  type="checkbox"
                  checked={exportAll}
                  onChange={e => setExportAll(e.target.checked)}
                  style={{ marginRight: 4 }}
                />
                Export all data
              </label> */}
            </Box>

            <Box sx={{ position: 'relative' }}>
              {/* <TableSelectedAction
              dense={table.dense}
              numSelected={table.selected.length}
              rowCount={dataFiltered.length}
              onSelectAllRows={(checked) =>
                table.onSelectAllRows(
                  checked,
                  dataFiltered.map((row) => row.id)
                )
              }
              action={
                <Tooltip title="Delete">
                  <IconButton color="primary" onClick={confirmDialog.onTrue}>
                    <Iconify icon="solar:trash-bin-trash-bold" />
                  </IconButton>
                </Tooltip>
              }
            /> */}

              {loading ? (
                <Box
                  display={'flex'}
                  justifyContent={'center'}
                  alignItems={'center'}
                  // width="100%"
                  height="444"
                  width="960"
                // bgcolor={'red'}
                >
                  <CircularProgress />
                </Box>
              ) : (
                <Scrollbar sx={{ minHeight: 444 }}>
                  <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
                    <TableHeadCustom
                      order={table.order}
                      orderBy={table.orderBy}
                      headCells={TABLE_HEAD}
                      rowCount={dataFiltered.length}
                      numSelected={table.selected.length}
                      onSort={table.onSort}
                    // onSelectAllRows={(checked) =>
                    //   table.onSelectAllRows(
                    //     checked,
                    //     dataFiltered.map((row) => row.id)
                    //   )
                    // }
                    />

                    <TableBody>
                      {dataInPage.map((row) => (
                        <OrderTableRow
                          key={row.id}
                          row={row}
                          selected={table.selected.includes(row.id)}
                          onSelectRow={() => table.onSelectRow(row.id)}
                          onDeleteRow={() => handleDeleteRow(row.id)}
                          detailsHref={paths.dashboard.order.details(row.id)}
                        />
                      ))}

                      {/* <TableEmptyRows
                          height={table.dense ? 56 : 56 + 20}
                          emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
                        /> */}

                      <TableNoData notFound={notFound} />
                    </TableBody>
                  </Table>
                </Scrollbar>
              )}
            </Box>

            <TablePaginationCustom

              page={table.page}
              dense={table.dense}
              count={metaData.totalItems}
              rowsPerPage={table.rowsPerPage}
              onPageChange={(e, newPage) => {
                console.log("On page change ==>", { e, newPage })
                table.onChangePage(e, newPage);
              }}
              onChangeDense={table.onChangeDense}
              onRowsPerPageChange={(e) => {
                table.onChangeRowsPerPage(e);
                table.onChangePage(e, 0); // Reset to first page when changing rows per page
              }}
            />
          </Card>
        </DashboardContent>

        {renderConfirmDialog()}
      </>}

    </>
  );
}

// ----------------------------------------------------------------------

type ApplyFilterProps = {
  dateError: boolean;
  inputData: any[];
  filters: IOrderTableFilters;
  comparator: (a: any, b: any) => number;
};

function applyFilter({ inputData, comparator, filters, dateError }: ApplyFilterProps) {
  const { status, name, startDate, endDate } = filters;

  console.log({ startDate, endDate });
  // stable sort
  const stabilized = inputData.map((el, i) => [el, i] as const);
  stabilized.sort((a, b) => {
    const cmp = comparator(a[0], b[0]);
    if (cmp !== 0) return cmp;
    return a[1] - b[1];
  });
  let data = stabilized.map((el) => el[0]);
  // text search
  if (name) {
    const lc = name.toLowerCase();

    data = data.filter((customer) => {
      const invoice = customer.invoiceNumber?.toString() ?? '';
      const custName = customer.User?.name ?? '';
      const custEmail = customer.User?.email ?? '';

      return [invoice, custName, custEmail].some((str) => str.toLowerCase().includes(lc));
    });
  }

  // status
  if (status !== 'all') {
    data = data.filter((o) => o.paymentStatus === status);
  }

  // date range
  if (!dateError && startDate && endDate) {
    data = data.filter((o) => fIsBetween(o.createdAt, startDate, endDate));
  }

  // console.log('Filtered data ==>', data);

  return data;
}
