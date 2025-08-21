import type { IInvoice } from 'src/types/invoice';

import { useState, useCallback, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import TableRow from '@mui/material/TableRow';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';

import { fDate } from 'src/utils/format-time';
import { fCurrency } from 'src/utils/format-number';

import { INVOICE_STATUS_OPTIONS } from 'src/_mock';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';

import { InvoiceToolbar } from './invoice-toolbar';
import { InvoiceTotalSummary } from './invoice-total-summary';
import { Avatar, ListItemText } from '@mui/material';
import { ROUTE } from 'src/global-config';
import axiosInstance from 'src/lib/axios';
import { useSelector } from 'react-redux';
import { InvoiceDetailsContent } from './InvoiceDetailsContent';
import { usePDF } from 'react-to-pdf';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

// ----------------------------------------------------------------------

type Props = {
  invoice?: any;
  status?: string;
  // couponData?: any;
};

export function InvoiceDetails({ invoice }: Props) {
  const [currentStatus, setCurrentStatus] = useState(invoice?.paymentStatus);
  const userLogin = useSelector((state: any) => state.userLogin);
  const { userInfo, error: signupError } = userLogin ?? {};
  const [couponData, setCouponData] = useState<any>({});
  const handleChangeStatus = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentStatus(event.target.value);
  }, []);

  const { toPDF, targetRef } = usePDF({ filename: `${invoice?.invoiceNumber}.pdf`, });

  const getCouponData = async (id: number) => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      };

      const { data } = await axiosInstance.get<{
        success: boolean;
        data: any;
        messages: string[];
      }>(`/api/coupons/${id}`, config);

      if (data.success) {
        setCouponData(data.data);
      }

      console.log('Coupon Data ==>', data.data);
    } catch (error) {
      console.log('Error getting coupon');
    }
  };

  // useEffect(() => {
  //   console.log('Invoice ==>', invoice);
  //   if (invoice?.couponId) {
  //     getCouponData(invoice?.couponId);
  //   }
  // }, []);

  const renderFooter = () => (
    <Box
      sx={{
        py: 3,
        gap: 2,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      <div>
        {/* <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
          NOTES
        </Typography> */}
        <Typography variant="body2">
          🎉 Your order has been received: Thank you for shopping at LIFE SMILE. We hope that it's
          exactly what you were looking for. Let us know how you like it.{' '}
        </Typography>
      </div>

      <Stack sx={{ typography: 'body2' }} width={'100%'}>
        <Box
          width={'full'}
          display={'flex'}
          flexDirection={'row'}
          gap={'20'}
          justifyContent={'space-between'}
        >
          <Box>
            Recieved by : __________________
            <br />
            <br />
            Client Signature : __________________
            <br />
            <br />
            Date : __________________ <br />
            <br />
            Delivery Method : __________________ <br />
            <br />
          </Box>
          <Box>
            Delivery Agent Name : __________________ <br />
            <br />
            Delivery Agent Signature : __________________ <br />
            <br />
            Date : __________________ <br />
            <br />
          </Box>
        </Box>
      </Stack>
    </Box>
  );

  const renderList = () => (
    <Scrollbar sx={{ mt: 5 }}>
      <Table sx={{ minWidth: 960 }}>
        <TableHead>
          <TableRow>
            <TableCell width={40}>#</TableCell>
            <TableCell sx={{ typography: 'subtitle2' }}>Description</TableCell>
            <TableCell>Qty</TableCell>
            <TableCell align="right">Unit price</TableCell>
            <TableCell align="right">Total</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {invoice?.cart?.CartItem.map((row: any, index: any) => (
            <TableRow key={index}>
              <TableCell>{index + 1}</TableCell>

              <TableCell>
                <Box
                  sx={{
                    py: 2,
                    gap: 2,
                    width: 1,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Avatar
                    alt={row.name}
                    src={`${ROUTE.IMAGE_CDN}/product/${row?.productImage}`}
                    variant="rounded"
                    sx={{ width: 64, height: 64 }}
                  />

                  <ListItemText
                    primary={row.name}
                    secondary={row.category}
                    slotProps={{
                      primary: { noWrap: true },
                      secondary: { sx: { color: 'text.disabled' } },
                    }}
                  />
                </Box>
              </TableCell>

              <TableCell>{row.productQuantity}</TableCell>
              <TableCell align="right">{fCurrency(row.discountedPrice)}</TableCell>
              <TableCell align="right">
                {fCurrency(row.discountedPrice * row.productQuantity)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Scrollbar>
  );

  const [loading, setLoading] = useState(false);

  return (
    <>
      {(!invoice || loading) ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <InvoiceToolbar
            invoice={invoice}
            currentStatus={invoice?.paymentStatus}
            onChangeStatus={handleChangeStatus}
            statusOptions={INVOICE_STATUS_OPTIONS}
            couponData={couponData}
          />
          {/* <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button variant="contained" onClick={() => toPDF()}>Download PDF</Button>
          </Box> */}
          <InvoiceDetailsContent invoice={invoice} forPrint={false} />
          {/* Hidden printable area for PDF */}
          <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
            <div ref={targetRef}>
              <InvoiceDetailsContent invoice={invoice} forPrint={true} />
            </div>
          </div>
        </>
      )}
    </>
  );
}
