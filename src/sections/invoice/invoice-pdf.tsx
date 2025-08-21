'use client';
import React, { useRef } from 'react';
import { usePDF } from 'react-to-pdf';
import { Box, Typography, Divider, Tooltip, IconButton, CircularProgress, Avatar } from '@mui/material';
import { fDate } from 'src/utils/format-time';
import { fCurrency } from 'src/utils/format-number';
import { Iconify } from 'src/components/iconify';
import Image from 'next/image';
import { ROUTE } from 'src/global-config';

// ----------------------------------------------------------------------

type InvoicePDFProps = {
  invoice?: any;
  currentStatus: string;
  couponData: any;
};

export function InvoicePDFDownload({ invoice, currentStatus, couponData }: InvoicePDFProps) {
  const { toPDF, targetRef } = usePDF({ filename: `${invoice?.invoiceNumber}.pdf` });

  return (
    <>
      <Tooltip title="Download">
        <IconButton onClick={() => toPDF()}>
          <Iconify icon="eva:cloud-download-fill" />
        </IconButton>
      </Tooltip>
      {/* Hidden printable area */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <InvoiceHtmlDocument
          ref={targetRef}
          invoice={invoice}
          currentStatus={currentStatus}
          couponData={couponData}
        />
      </div>
    </>
  );
}

// The printable invoice as a regular React component
export const InvoiceHtmlDocument = React.forwardRef<HTMLDivElement, InvoicePDFProps>(
  ({ invoice, currentStatus, couponData }, ref) => {
    const subtotal = fCurrency(invoice?.subtotal);
    const shipping = fCurrency(invoice?.shipping);
    const discount = invoice?.discount ?? 0;
    const totalAmount = fCurrency(invoice?.totalAmount);
    const copounDiscount =
      ((invoice?.subtotal ?? 0) * (couponData?.discountPercent ?? 0)) / 100 > 100 &&
        couponData?.code?.toLowerCase() === 'first15'
        ? -100
        : -((invoice?.subtotal ?? 0) * (couponData?.discountPercent ?? 0)) / 100;

    return (
      <Box ref={ref} sx={{ width: 800, p: 4, bgcolor: '#fff', color: '#000', fontFamily: 'Roboto', fontSize: 12 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Image src="/logo/red_logo.png" alt="Logo" width={200} height={150} objectFit='cover' />
          <Box textAlign="right">
            <Typography variant="subtitle2" sx={{ fontSize: 13 }}>Invoice Number: {invoice?.invoiceNumber}</Typography>
          </Box>
        </Box>
        {/* Billing Info */}
        <Box display="flex" justifyContent="space-between" mb={4}>
          <Box>
            <Typography fontWeight={700} sx={{ fontSize: 13 }}>Invoice from</Typography>
            <Typography sx={{ fontSize: 12 }}>Life Smile {invoice?.userAgent === 'desktop' ? 'Website' : 'Mobile'}</Typography>
            <Typography sx={{ fontSize: 12 }}>48 Al Suq Al Kabeer St</Typography>
            <Typography sx={{ fontSize: 12 }}>Deira Al Sabkha, Dubai, UAE</Typography>
          </Box>
          <Box>
            <Typography fontWeight={700} sx={{ fontSize: 13 }}>Invoice to</Typography>
            <Typography sx={{ fontSize: 12 }}>{invoice?.User?.name}</Typography>
            <Typography sx={{ fontSize: 12 }}>{invoice?.address?.apartment}</Typography>
            <Typography sx={{ fontSize: 12 }}>{invoice?.address?.address}</Typography>
            <Typography sx={{ fontSize: 12 }}>{invoice?.address?.city}</Typography>
            <Typography sx={{ fontSize: 12 }}>{invoice?.address?.country}</Typography>
            <Typography sx={{ fontSize: 12 }}>Phone: {invoice?.address?.phone}</Typography>
          </Box>
        </Box>
        {/* Dates */}
        <Box display="flex" mb={4}>
          <Box>
            <Typography fontWeight={700} sx={{ fontSize: 13 }}>Date create</Typography>
            <Typography sx={{ fontSize: 12 }}>{fDate(invoice?.createdAt)}</Typography>
          </Box>
        </Box>
        {/* Table */}
        <Typography fontWeight={700} mb={1} sx={{ fontSize: 13 }}>Invoice details</Typography>
        <Box>
          <Box display="flex" fontWeight={700} borderBottom="1px solid #e9ecef" py={1} sx={{ fontSize: 12 }}>
            <Box width="5%" sx={{ borderRight: '1px solid #e9ecef' }}>#</Box>
            <Box width="50%" sx={{ borderRight: '1px solid #e9ecef' }}>Description</Box>
            <Box width="30%" sx={{ borderRight: '1px solid #e9ecef' }}>Item Code</Box>
            <Box width="15%" sx={{ borderRight: '1px solid #e9ecef' }}>Qty</Box>
            <Box width="15%" sx={{ borderRight: '1px solid #e9ecef' }}>Unit price</Box>
            <Box width="15%" textAlign="right">Total</Box>
          </Box>
          {invoice?.cart?.CartItem?.map((item: any, idx: number) => (
            <Box key={item.id} display="flex" alignItems="center" borderBottom="1px solid #e9ecef" py={1} sx={{ fontSize: 12 }}>
              <Box width="5%" sx={{ borderRight: '1px solid #e9ecef' }}>{idx + 1}</Box>
              <Box width="50%" display="flex" alignItems="center" gap={1} sx={{ borderRight: '1px solid #e9ecef' }}>
                {item.productImage && (
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid #eee',
                      borderRadius: 8,
                      marginRight: 8,
                      overflow: 'hidden',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={`${ROUTE.PRODUCT_CDN}${item.productImage}`}
                      alt={item.slug}
                      style={{
                        objectFit: 'contain',
                        width: '100%',
                        height: '100%',
                        display: 'block',
                      }}
                      onError={(e) => {
                        console.error('Error loading image:', e);
                      }}
                      height={56}
                      width={56}
                    />
                  </div>
                )}
                <span
                  style={{
                    fontWeight: 700,
                    flex: 1,
                    minWidth: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    lineHeight: 1.3,
                    fontSize: 12,
                    marginLeft: 4,
                  }}
                >
                  {item.name}
                </span>
              </Box>
              <Box width="30%" sx={{ borderRight: '1px solid #e9ecef' }}>{item.productCode}</Box>
              <Box width="15%" sx={{ borderRight: '1px solid #e9ecef' }}>{item.productQuantity}</Box>
              <Box width="15%" sx={{ borderRight: '1px solid #e9ecef' }}>{fCurrency(item.discountedPrice)}</Box>
              <Box width="15%" textAlign="right">{fCurrency(item.discountedPrice * item.productQuantity)}</Box>
            </Box>
          ))}
          {/* Totals */}
          {[
            { name: 'Subtotal', value: subtotal },
            { name: 'Shipping', value: shipping },
            { name: 'Discount', value: discount ? `% ${discount}` : 0 },
            { name: 'Coupoun Discount', value: copounDiscount },
            { name: 'Total', value: totalAmount, styles: { fontWeight: 700, fontSize: 13 } },
          ].map((item) => (
            <Box key={item.name} display="flex" py={1} sx={{ fontSize: 12 }}>
              <Box width="5%" />
              <Box width="50%" />
              <Box width="30%" />
              <Box width="15%">{item.name}</Box>
              <Box width="15%" textAlign="right" style={item.styles}>{item.value}</Box>
            </Box>
          ))}
        </Box>
        {/* Customer Notes */}
        <Box mt={4}>
          <Typography fontWeight={700} sx={{ fontSize: 13 }}>Customer Notes :</Typography>
          <Typography sx={{ fontSize: 12 }}>{invoice?.customerNotes}</Typography>
        </Box>
        {/* Footer */}
        <Divider sx={{ my: 4 }} />
        <Box>
          <Typography fontWeight={700} sx={{ fontSize: 13 }}>NOTES</Typography>
          <Typography sx={{ fontSize: 12 }}>
            Your order has been received: Thank you for shopping at LIFE SMILE. We hope that it's exactly what you were looking for. Let us know how you like it.
          </Typography>
          <Box display="flex" mt={2} gap={4}>
            <Box>
              <Typography sx={{ fontSize: 12 }}>Recieved by : __________________</Typography>
              <Typography sx={{ fontSize: 12 }}>Client Signature : __________________</Typography>
              <Typography sx={{ fontSize: 12 }}>Date : __________________</Typography>
              <Typography sx={{ fontSize: 12 }}>Delivery Method : __________________</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: 12 }}>Delivery Agent Name : __________________</Typography>
              <Typography sx={{ fontSize: 12 }}>Delivery Agent Signature : __________________</Typography>
              <Typography sx={{ fontSize: 12 }}>Date : __________________</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }
);

InvoiceHtmlDocument.displayName = 'InvoiceHtmlDocument';
