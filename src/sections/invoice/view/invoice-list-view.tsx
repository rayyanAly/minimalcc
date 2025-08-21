'use client';

import type { TableHeadCellProps } from 'src/components/table';
import type { IInvoice, IInvoiceTableFilters } from 'src/types/invoice';

import { sumBy } from 'es-toolkit';
import { useState, useCallback, useEffect } from 'react';
import { varAlpha } from 'minimal-shared/utils';
import { useBoolean, useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import TableBody from '@mui/material/TableBody';
import { useTheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fDate, fIsAfter, fIsBetween, fTime } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { _invoices, INVOICE_SERVICE_OPTIONS, INVOICE_STATUS_OPTIONS_V2 } from 'src/_mock';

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

import { InvoiceAnalytic } from '../invoice-analytic';
import { InvoiceTableRow } from '../invoice-table-row';
import { InvoiceTableToolbar } from '../invoice-table-toolbar';
import { InvoiceTableFiltersResult } from '../invoice-table-filters-result';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { listOrders } from 'src/redux/actions/OrderActions';
import { ProgressBar } from 'src/components/progress-bar';
import { fCurrency } from 'src/utils/format-number';
import { CardHeader, CircularProgress, Collapse, LinearProgress, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { IOrderTableFilters } from 'src/types/order';
import { useDebounce } from 'src/hooks/use-debounce';
import { InvoicePDFDownload, InvoiceHtmlDocument } from '../invoice-pdf';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { useSnackbar } from 'notistack';
import ReactDOM from 'react-dom/client';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { listCoupons } from 'src/redux/actions/CouponActions';
import { updateCoupon } from 'src/redux/actions/CouponActions';
import { CouponFormModal } from '../coupon-form-modal';
import generatePDF from 'react-to-pdf';
import { InvoiceDetailsContent } from '../InvoiceDetailsContent';
import { ROUTE } from 'src/global-config';
import { CouponManager } from 'src/sections/invoice/view/coupon-manager';

// ----------------------------------------------------------------------

const TABLE_HEAD: TableHeadCellProps[] = [
  { id: 'invoiceNumber', label: 'Customer' },
  { id: 'createDate', label: 'Create' },
  { id: 'paymentType', label: 'Payment Type' },
  { id: 'price', label: 'Amount' },
  { id: 'couponCode', label: 'Coupon Code' },
  { id: 'status', label: 'Status' },
  { id: '' },
];

// ----------------------------------------------------------------------

export function InvoiceListView() {
  const theme = useTheme();

  const table = useTable({ defaultOrderBy: 'createDate' });
  const dispatch = useDispatch<AppDispatch>();
  const [actionLoading, setActionLoading] = useState(false);
  const [localCouponStatus, setLocalCouponStatus] = useState<Record<string, boolean>>({});
  const [openCouponModal, setOpenCouponModal] = useState(false);

  const confirmDialog = useBoolean();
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

  const [tableData, setTableData] = useState<any[]>(_invoices);

  const filters = useSetState<IInvoiceTableFilters>({
    name: '',
    status: 'all',
    startDate: null,
    endDate: null,
    service: [],
  });
  const { state: currentFilters, setState: updateFilters } = filters;

  // Add debounced search
  const debouncedSearch = useDebounce(currentFilters.name, 500);

  const dateError = fIsAfter(currentFilters.startDate, currentFilters.endDate);
  const { coupons } = useSelector((state: RootState) => state.couponList);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    dispatch(listCoupons(10, 1));
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      listOrders({
        page: table.page + 1,
        pageSize: table.rowsPerPage,
        limit: table.rowsPerPage,
        status: currentFilters.status !== 'all' ? currentFilters.status : undefined,
        paymentStatus: undefined,
        search: debouncedSearch || undefined,
        startDate: currentFilters.startDate
          ? currentFilters.startDate.utcOffset(0, true).format('YYYY-MM-DD')
          : undefined,
        endDate: currentFilters.endDate
          ? currentFilters.endDate?.utcOffset(0, true).format('YYYY-MM-DD')
          : undefined,
      })
    );
  }, [
    dispatch,
    table.page,
    table.rowsPerPage,
    currentFilters.status,
    debouncedSearch,
    currentFilters.startDate,
    currentFilters.endDate,
  ]);

  const openCoupons = useBoolean(false);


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

  const getInvoiceLength = (status: string) =>
    tableData.filter((item) => item.paymentStatus === status).length;

  const getTotalAmount = (status: string) =>
    sumBy(
      tableData.filter((item) => item.status === status),
      (invoice) => invoice.totalAmount
    );

  const getPercentByStatus = (data: number) => (metaData?.totalItems / data) * 100;

  const STATUS_OPTIONS = [{ value: 'all', label: 'All' }, ...INVOICE_STATUS_OPTIONS_V2];

  const handleDeleteRow = useCallback(
    (id: string) => {
      const deleteRow = tableData.filter((row) => row.id !== id);

      toast.success('Delete success!');

      setTableData(deleteRow);

      table.onUpdatePageDeleteRow(dataInPage.length);
    },
    [dataInPage.length, table, tableData]
  );

  const handleDeleteRows = useCallback(() => {
    const deleteRows = tableData.filter((row) => !table.selected.includes(row.id));

    toast.success('Delete success!');

    setTableData(deleteRows);

    table.onUpdatePageDeleteRows(dataInPage.length, dataFiltered.length);
  }, [dataFiltered.length, dataInPage.length, table, tableData]);

  const handleFilterStatus = useCallback(
    (event: React.SyntheticEvent, newValue: string) => {
      table.onResetPage();
      updateFilters({ status: newValue });
    },
    [updateFilters, table]
  );

  const handleDownloadMultiplePDFs = async () => {
    if (table.selected.length === 0) {
      enqueueSnackbar('Please select at least one invoice', { variant: 'warning' });
      return;
    }

    try {
      const zip = new JSZip();
      for (const invoiceId of table.selected) {
        const selectedInvoice = dataFiltered.find((invoice) => invoice.id === invoiceId);
        if (selectedInvoice) {
          // Deep clone the invoice to avoid mutating state
          const invoiceCopy = JSON.parse(JSON.stringify(selectedInvoice));
          // Fetch base64 images for all CartItems
          if (invoiceCopy.cart && invoiceCopy.cart.CartItem) {
            await Promise.all(
              invoiceCopy.cart.CartItem.map(async (item: any) => {
                if (item.productImage) {
                  const url = `${ROUTE.IMAGE_CDN}/product/${item.productImage}`;
                  item.productImageBase64 = await fetchImageAsBase64(url);
                }
              })
            );
          }
          // Create a container for the invoice
          const container = document.createElement('div');
          container.style.position = 'absolute';
          container.style.left = '-9999px';
          document.body.appendChild(container);

          // Render the invoice details content into the container
          const root = ReactDOM.createRoot(container);
          root.render(
            <InvoiceDetailsContent invoice={invoiceCopy} forPrint />
          );

          // Wait for the DOM to update
          await new Promise((resolve) => setTimeout(resolve, 100));

          // Generate the PDF
          const pdf = await generatePDF(() => container, { filename: `${selectedInvoice.invoiceNumber}.pdf`, method: 'build' });
          // Add to zip
          zip.file(`${selectedInvoice.invoiceNumber}.pdf`, pdf.output('blob'));

          // Clean up
          root.unmount();
          document.body.removeChild(container);
        }
      }

      // Generate and download the zip file
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'invoices.zip');
      enqueueSnackbar('Invoices downloaded successfully', { variant: 'success' });
    } catch (error) {
      console.error('Error in download process:', error);
      enqueueSnackbar('Error downloading PDFs', { variant: 'error' });
    }
  };

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title="Delete"
      content={
        <>
          Are you sure want to delete <strong> {table.selected.length} </strong> items?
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

  const renderCollapseButton = (value: boolean, onToggle: () => void) => (
    <IconButton onClick={onToggle}>
      <Iconify icon={value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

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
            <span>{fDate(params.row.createdAt)}</span>
            <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
              {fTime(params.row.createdAt)}
            </Box>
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
            <span>{fDate(params.row.expiryDate)}</span>
            <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
              {fTime(params.row.expiryDate)}
            </Box>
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
      console.log("In cell edit-->", changedFields)
      setActionLoading(true);
      dispatch(updateCoupon(id, changedFields))
      // dispatch(
      //   listCoupons(
      //     10,
      //     1 // your action expects 1-based page?
      //   )
      // );
      setActionLoading(false);
      toast.success(`Updated successfully`);
    } catch (err) {
      console.error(err);
      toast.error('Update failed');
      setActionLoading(false);
    }
  };
  const renderCoupons = () => {
    return (
      <>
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
              // GridCellEditStartParams has no `value` field
              console.log('Started Editing ==>', {
                id: params.id,
                field: params.field,
              });
            }}
            onCellEditStop={(params) => {
              // GridCellEditStopParams also has no `value`
              console.log('Stopped Editing ==>', {
                id: params.id,
                field: params.field,
              });
            }}
          />
        </Card>
      </>
    );
  };

  return (
    <>
      <DashboardContent>
        <CustomBreadcrumbs
          heading="List"
          links={[
            { name: 'Dashboard', href: paths.dashboard.root },
            { name: 'Invoice', href: paths.dashboard.invoice.root },
            { name: 'List' },
          ]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />
        <CouponManager />

        <Card sx={{ mb: { xs: 3, md: 5 } }}>
          {loading ? (
            <Box>
              <LinearProgress color="primary" />
            </Box>
          ) : (
            <Scrollbar sx={{ minHeight: 108 }}>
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

                {/* <InvoiceAnalytic
                          title="Completed"
                          total={metaData?.statusStats?.completed?.count}
                          percent={getPercentByStatus(metaData?.statusStats?.completed?.count)}
                          // icon="solar:bell-bing-bold-duotone"
                          // color={theme.vars.palette.error.main}
                          icon="solar:file-check-bold-duotone"
                          color={theme.vars.palette.success.main}
                        /> */}

                <InvoiceAnalytic
                  title="Cancelled"
                  total={metaData?.paymentStatusStats?.cancelled?.count}
                  percent={getPercentByStatus(metaData?.paymentStatusStats?.cancelled?.count)}
                  price={metaData?.paymentStatusStats?.cancelled?.sum}
                  icon="solar:bell-bing-bold-duotone"
                  color={theme.vars.palette.error.main}
                />
              </Stack>
            </Scrollbar>
          )}
        </Card>

        <Card>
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
                      tab.value === 'confirmed'
                        ? 'success'
                        : tab.value === 'pending'
                          ? 'warning'
                          : tab.value === 'delivered'
                            ? 'primary'
                            : tab.value === 'cancelled'
                              ? 'error'
                              : tab.value === 'shipping'
                                ? 'secondary'
                                : 'default'
                    }
                  >
                    {
                      // count off the filtered or full list?
                      tab.value === 'all'
                        ? metaData.totalItems
                        : tab.value === 'confirmed'
                          ? metaData?.statusStats?.confirmed?.count
                          : tab.value === 'pending'
                            ? metaData?.statusStats?.pending?.count
                            : tab.value === 'delivered'
                              ? metaData?.statusStats?.delivered?.count
                              : tab.value === 'cancelled'
                                ? metaData?.statusStats?.cancelled?.count
                                : tab.value === 'shipping'
                                  ? metaData?.statusStats?.shipping?.count
                                  : 0
                    }
                  </Label>
                }
              />
            ))}
          </Tabs>

          <InvoiceTableToolbar
            filters={filters}
            dateError={dateError}
            onResetPage={table.onResetPage}
            options={{ services: INVOICE_SERVICE_OPTIONS.map((option) => option.name) }}
          />

          {canReset && (
            <InvoiceTableFiltersResult
              filters={filters}
              onResetPage={table.onResetPage}
              totalResults={dataFiltered.length}
              sx={{ p: 2.5, pt: 0 }}
            />
          )}

          <Box sx={{ position: 'relative' }}>
            <TableSelectedAction
              dense={table.dense}
              numSelected={table.selected.length}
              rowCount={dataFiltered.length}
              onSelectAllRows={(checked) => {
                table.onSelectAllRows(
                  checked,
                  dataFiltered.map((row) => row)
                );
              }}
              action={
                <Box sx={{ display: 'flex' }}>
                  {/* <Tooltip title="Sent">
                    <IconButton color="primary">
                      <Iconify icon="custom:send-fill" />
                    </IconButton>
                  </Tooltip> */}

                  <Tooltip title="Download">
                    <IconButton
                      color="primary"
                      onClick={handleDownloadMultiplePDFs}
                    >
                      <Iconify icon="solar:download-bold" />
                    </IconButton>
                  </Tooltip>

                  {/* <Tooltip title="Print">
                    <IconButton color="primary">
                      <Iconify icon="solar:printer-minimalistic-bold" />
                    </IconButton>
                  </Tooltip> */}

                  {/* <Tooltip title="Delete">
                    <IconButton color="primary" onClick={confirmDialog.onTrue}>
                      <Iconify icon="solar:trash-bin-trash-bold" />
                    </IconButton>
                  </Tooltip> */}
                </Box>
              }
            />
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
                <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 800 }}>
                  <TableHeadCustom
                    order={table.order}
                    orderBy={table.orderBy}
                    headCells={TABLE_HEAD}
                    rowCount={dataFiltered.length}
                    numSelected={table.selected.length}
                    onSort={table.onSort}
                    onSelectAllRows={(checked) =>
                      table.onSelectAllRows(
                        checked,
                        dataFiltered.map((row) => row.id)
                      )
                    }
                  />

                  <TableBody>
                    {dataInPage.map((row) => (
                      <InvoiceTableRow
                        key={row.id}
                        row={row}
                        selected={table.selected.includes(row.id)}
                        onSelectRow={() => table.onSelectRow(row.id)}
                        onDeleteRow={() => handleDeleteRow(row.id)}
                        editHref={paths.dashboard.invoice.edit(row.id)}
                        detailsHref={paths.dashboard.invoice.details(row.id)}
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
      <CouponFormModal
        open={openCouponModal}
        onClose={() => setOpenCouponModal(false)}
      />
    </>
  );
}

// ----------------------------------------------------------------------

type ApplyFilterProps = {
  dateError: boolean;
  inputData: any[];
  filters: IInvoiceTableFilters;
  comparator: (a: any, b: any) => number;
};

function applyFilter({ inputData, comparator, filters, dateError }: ApplyFilterProps) {
  const { name, status, service, startDate, endDate } = filters;

  const stabilizedThis = inputData.map((el, index) => [el, index] as const);

  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });

  inputData = stabilizedThis.map((el) => el[0]);

  if (name) {
    const lc = name.toLowerCase();

    inputData = inputData.filter((customer: any) => {
      const invoice = customer.invoiceNumber?.toString() ?? '';
      const custName = customer.User?.name ?? '';
      const custEmail = customer.User?.email ?? '';

      return [invoice, custName, custEmail].some((str) => str.toLowerCase().includes(lc));
    });
  }

  if (status !== 'all') {
    inputData = inputData.filter((invoice) => invoice.status === status);
  }

  // if (service.length) {
  //   inputData = inputData.filter((invoice) =>
  //     invoice.items.some((filterItem) => service.includes(filterItem.service))
  //   );
  // }

  if (!dateError) {
    if (startDate && endDate) {
      inputData = inputData.filter((invoice) => fIsBetween(invoice.createdAt, startDate, endDate));
    }
  }

  return inputData;
}

// Add this helper function at the top or in a utils file
async function fetchImageAsBase64(url: string) {
  try {
    const response = await fetch(url, { mode: 'cors' });
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    return null;
  }
}
