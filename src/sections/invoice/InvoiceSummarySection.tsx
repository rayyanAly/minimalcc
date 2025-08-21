import React from 'react';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { InvoiceTotalSummary } from './invoice-total-summary';
import CustomerNotes from './CustomerNotes';

interface InvoiceSummarySectionProps {
    invoice: any;
    couponData: any;
}

const baseFont = 22;

const InvoiceSummarySection: React.FC<InvoiceSummarySectionProps> = ({ invoice, couponData }) => (
    <>
        <Divider sx={{ borderStyle: 'dashed' }} />
        {
            invoice?.cart?.CartItem?.length > 4 && <>
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
            </>
        }
        <InvoiceTotalSummary
            couponDiscount={15}
            subtotal={invoice?.subtotal}
            discount={invoice?.discount}
            shipping={invoice?.shippingCharge}
            totalAmount={invoice?.totalAmount}
            copounCode={couponData && invoice.couponId && couponData?.code}
        />

        <Divider sx={{ borderStyle: 'dashed' }} />
        {
            invoice?.cart?.CartItem?.length > 4 && <>
                <br />
                <br />

            </>
        }
        <CustomerNotes notes={invoice?.customerNotes} length={invoice?.cart?.CartItem?.length} />

    </>
);

export default InvoiceSummarySection; 