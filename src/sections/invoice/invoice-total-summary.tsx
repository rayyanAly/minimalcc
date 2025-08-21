import type { BoxProps } from '@mui/material/Box';
import type { Theme, SxProps } from '@mui/material/styles';

import Box from '@mui/material/Box';

import { fPercent, fCurrency, fCurrencyWithLogo } from 'src/utils/format-number';

// ----------------------------------------------------------------------

type InvoiceTotalSummaryProps = BoxProps & {
  taxes?: number;
  shipping?: number;
  subtotal?: number;
  discount?: number;
  totalAmount?: number;
  couponDiscount?: number;
  copounCode?: string;
};

export function InvoiceTotalSummary({
  sx,
  taxes,
  shipping,
  subtotal,
  discount,
  totalAmount,
  couponDiscount,
  copounCode,
  ...other
}: InvoiceTotalSummaryProps) {
  let baseFont = 28,
    headerFont = 30

  const rowStyles: SxProps<Theme> = {
    display: 'flex',
    alignItems: 'center',
    fontSize: baseFont
  };

  const labelStyles: SxProps<Theme> = {
    color: 'text.secondary',
    fontSize: baseFont,
    marginRight: 30
  };

  const valueStyles: SxProps<Theme> = {
    width: 160,
    fontSize: baseFont
  };



  return (
    <Box
      sx={[
        {
          mt: 3,
          gap: 2,
          display: 'flex',
          textAlign: 'right',
          typography: 'body2',
          alignItems: 'flex-end',
          flexDirection: 'column',
          marginRight: 3
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Box sx={rowStyles}>
        <Box component="span" sx={labelStyles}>
          Subtotal
        </Box>
        <Box component="span" sx={[valueStyles, { fontWeight: 'fontWeightSemiBold' }]}>
          {fCurrencyWithLogo(subtotal) || '0'}
        </Box>
      </Box>

      <Box sx={rowStyles}>
        <Box component="span" sx={labelStyles}>
          Shipping
        </Box>
        <Box component="span" sx={[{ ...valueStyles }, !!shipping && { color: 'error.main' }]}>
          + {shipping || '0'}
        </Box>
      </Box>

      <Box sx={rowStyles}>
        <Box component="span" sx={labelStyles}>
          Discount
        </Box>

        <Box component="span" sx={[{ ...valueStyles }]}>
          {discount ? `% ${discount}` : '0'}
        </Box>
      </Box>
      {copounCode && couponDiscount && <Box sx={rowStyles}>
        <Box component="span" sx={labelStyles}>
          Coupon Discount
        </Box>
        <Box component="span" sx={valueStyles}>
          {/* {couponDiscount
            ? fPercent(calculateFinalPrice(totalAmount ?? 0, couponDiscount ?? 0))
            : '-'} */}
          {/* {((subtotal ?? 0) * (couponDiscount ?? 0)) / 100 > 100 &&
            copounCode?.toLowerCase() === 'first15' || true
            ? - 100
            : - ((subtotal ?? 0) * (couponDiscount ?? 0)) / 100}{' '} */}
          {((subtotal ?? 0) * (couponDiscount ?? 0)) / 100 > 100 &&
            copounCode?.toLowerCase() === 'first15'
            ? - 100
            : - ((subtotal ?? 0) * (couponDiscount ?? 0)) / 100}{' '}
          {/* - 82.35 */}
          {/* {((props.(subtotal ?? 0) *
                                props.coupon.discountPercent) /
                                100 <=
                              100
                                ? (props.subtotal *
                                    props.coupon.discountPercent) /
                                  100
                                : 100
                              ).toFixed(1)}{" "}
                              {props.currency} */}
        </Box>
      </Box>}


      <Box sx={[rowStyles, { typography: 'subtitle1' }]}>
        <Box component="span" sx={labelStyles}>
          Total
        </Box>
        <Box component="span" sx={valueStyles}>
          {fCurrencyWithLogo(totalAmount) || '0'}
        </Box>
      </Box>
    </Box>
  );
}
