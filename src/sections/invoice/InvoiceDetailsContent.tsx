import React, { useEffect, useState } from 'react';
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
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { fDate } from 'src/utils/format-time';
import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import { InvoiceTotalSummary } from './invoice-total-summary';
import { Avatar, ListItemText } from '@mui/material';
import { ROUTE } from 'src/global-config';
import Image from 'next/image';
import axiosInstance from 'src/lib/axios';
import { useSelector } from 'react-redux';
import InvoiceProductTable from './InvoiceProductTable'
import InvoiceSummarySection from './InvoiceSummarySection';
import { fCurrencyWithLogo } from 'src/utils/format-number';
import InvoiceHeader from './InvoiceHeader';

export function InvoiceDetailsContent({ invoice, forPrint = true }: { invoice: any, forPrint: boolean }) {
    const [couponData, setCouponData] = useState<any>({});
    const userLogin = useSelector((state: any) => state.userLogin);
    const { userInfo, error: signupError } = userLogin ?? {};

    // Create a light theme for the invoice
    const lightTheme = createTheme({
        palette: {
            mode: 'light',
            background: {
                default: '#ffffff',
                paper: '#ffffff',
            },
            text: {
                primary: '#000000',
                secondary: '#666666',
            },
        },
    });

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

    useEffect(() => {
        setCouponData({}); // Clear previous coupon data
        if (invoice?.couponId) {
            getCouponData(invoice?.couponId);
        }
    }, [invoice?.couponId]);

    let baseFont = 22,
        headerFont = 30,
        detailsFont = 28

    return (
        // <ThemeProvider theme={lightTheme}>
        <Card sx={{
            minHeight: 1800,
            pt: 5,
            px: 5,
            fontSize: baseFont,
            backgroundColor: '#ffffff !important',
            color: '#000000 !important',
            '& *': {
                color: '#000000 !important',
                backgroundColor: 'transparent',
                borderColor: '#e0e0e0 !important',
            },
            '& .MuiCard-root': {
                backgroundColor: '#ffffff !important',
            },
            '& .MuiTableCell-root': {
                color: '#000000 !important',
                borderColor: '#e0e0e0 !important',
                backgroundColor: '#ffffff !important',
            },
            '& .MuiTypography-root': {
                color: '#000000 !important',
            },
            // Specific overrides for Label component
            '& .MuiChip-root, & [class*="Label"]': {
                color: '#000000 !important',
                backgroundColor: '#f5f5f5 !important',
                borderColor: '#e0e0e0 !important',
            },
            '@media print': {
                width: '210mm',
                minWidth: '210mm',
                maxWidth: '210mm',
                px: 0,
                pt: 0,
                pb: 0,
                mx: 0,
                fontSize: headerFont,
                backgroundColor: '#ffffff !important',
                WebkitPrintColorAdjust: 'exact',
                colorAdjust: 'exact',
            },
        }}>
            <InvoiceHeader invoice={invoice} detailsFont={detailsFont} fDate={fDate} Label={Label} Typography={Typography} couponData={couponData} />
            <Scrollbar sx={{ mt: 5 }}>
                <InvoiceProductTable items={invoice?.cart?.CartItem} baseFont={28} />
            </Scrollbar>
            <InvoiceSummarySection invoice={invoice} couponData={couponData} />
        </Card>
        // </ThemeProvider>
    );
}
