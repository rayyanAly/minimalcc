import type { IOrderPayment } from 'src/types/order';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import CardHeader from '@mui/material/CardHeader';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  payment?: any;
  type?: any;
};

export function OrderDetailsPayment({ payment, type }: Props) {
  return (
    <>
      <CardHeader
        title="Payment"
        // action={
        //   <IconButton>
        //     <Iconify icon="solar:pen-bold" />
        //   </IconButton>
        // }
      />

      <Box
        sx={{
          p: 3,
          gap: 0.5,
          display: 'flex',
          typography: 'body2',
          alignItems: 'center',
          justifyContent: 'flex-start',
        }}
      >
        {payment?.toUpperCase()}
      </Box>
    </>
  );
}
