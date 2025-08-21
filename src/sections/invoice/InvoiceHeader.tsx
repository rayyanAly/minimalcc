import React from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { fCurrencyWithLogo } from 'src/utils/format-number';

function InvoiceLogo() {
    return (
        <Box
            component="img"
            alt="Invoice logo"
            src="/logo/red_logo.png"
            sx={{ width: 200, height: 150 }}
        />
    );
}

function InvoiceStatusNumber({ invoice, Label, Typography }: any) {
    return (
        <Stack spacing={1} sx={{ alignItems: { xs: 'flex-start', md: 'flex-end' } }}>
            <Label
                variant="soft"
                color={
                    (invoice?.paymentStatus === 'success' && 'success') ||
                    (invoice?.paymentStatus === 'pending' && 'warning') ||
                    (invoice?.paymentStatus === 'cancelled' && 'error') ||
                    'default'
                }
            >
                <span style={{ fontSize: 40 }}>{invoice?.paymentStatus?.toUpperCase()}</span>
            </Label>
            <Typography variant="h2" sx={{ fontSize: 40, fontWeight: 100 }}>Invoice Number : {invoice?.invoiceNumber}</Typography>
        </Stack>
    );
}

function InvoiceFrom({ invoice, detailsFont, Typography }: any) {
    return (
        <Stack sx={{ typography: 'body2', fontSize: detailsFont }}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontSize: detailsFont, mt: 3 }}>
                {'Source : ' + `${invoice?.userAgent === 'desktop' ? 'Website' : 'Mobile'}`}
            </Typography>
            <Typography variant="subtitle2" sx={{ mb: 1, fontSize: detailsFont, mt: 3 }}>
                Invoice from
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                {`Life Smile ${invoice?.userAgent === 'desktop' ? 'Website' : 'Mobile'}`}
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                {'48 Al Suq Al Kabeer St'}
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                {'Deira Al Sabkha, Dubai, UAE'}
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                Phone: {'+971 52 157 3960'}
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>

            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>

            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>

            </Typography>
        </Stack>
    );
}

function InvoiceTo({ invoice, detailsFont, Typography }: any) {
    // Set a character limit for a single line
    const ADDRESS_LINE_LIMIT = 30;
    const APPART_LINE_LIMIT = 60;
    const address = invoice?.address?.address || '';
    const apartment = invoice?.address?.apartment || '';
    // Split address into multiple lines if it exceeds the limit
    let addressLines: string[] = [];
    let apartmentLines: string[] = [];

    if (address.length > ADDRESS_LINE_LIMIT) {
        // Try to split by space, otherwise just chunk
        let words = address.split(' ');
        let currentLine = '';
        for (let word of words) {
            if ((currentLine + ' ' + word).trim().length > ADDRESS_LINE_LIMIT) {
                addressLines.push(currentLine.trim());
                currentLine = word;
            } else {
                currentLine += ' ' + word;
            }
        }
        if (currentLine.trim()) addressLines.push(currentLine.trim());
    } else if (address) {
        addressLines = [address];
    }
    if (apartment.length > ADDRESS_LINE_LIMIT) {
        // Try to split by space, otherwise just chunk
        let words = apartment.split(' ');
        let currentLine = '';
        for (let word of words) {
            if ((currentLine + ' ' + word).trim().length > APPART_LINE_LIMIT) {
                apartmentLines.push(currentLine.trim());
                currentLine = word;
            } else {
                currentLine += ' ' + word;
            }
        }
        if (currentLine.trim()) apartmentLines.push(currentLine.trim());
    } else if (apartment) {
        apartmentLines = [apartment];
    }

    return (
        <Stack sx={{ typography: 'body2', fontSize: detailsFont }}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontSize: detailsFont }}>
                Invoice to
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                {invoice?.address?.fullname ?? invoice?.User?.name}
            </Typography>
            {/* <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                {invoice?.address?.apartment}
            </Typography> */}
            {apartmentLines?.map((line, idx) => (
                <Typography
                    key={idx}
                    variant="p"
                    sx={{ mb: 1, fontSize: detailsFont, wordBreak: 'break-word', whiteSpace: 'pre-line' }}
                >
                    {line}
                </Typography>
            ))}
            {/* Address multiline logic */}

            {addressLines?.map((line, idx) => (
                <Typography
                    key={idx}
                    variant="p"
                    sx={{ mb: 1, fontSize: detailsFont, wordBreak: 'break-word', whiteSpace: 'pre-line' }}
                >
                    {
                        line !== 'undefined' ? '' : line
                    }
                </Typography>
            ))}
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                {invoice?.address?.city}
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                {invoice?.address?.country}
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                Phone: {invoice?.address?.phone}
            </Typography>
            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                Email: {invoice?.User?.email}
            </Typography>
        </Stack>
    );
}

function InvoiceDate({ invoice, detailsFont, fDate, Typography }: any) {
    return (
        <Stack sx={{ typography: 'body2', fontSize: detailsFont }}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontSize: detailsFont }}>
                Date created :  {fDate(invoice?.createdAt)}
            </Typography>
        </Stack>
    );
}

export default function InvoiceHeader({ invoice, detailsFont, fDate, Label, Typography, couponData }: any) {
    return (
        <Box
            sx={{
                rowGap: 5,
                display: 'grid',
                alignItems: 'start',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gridTemplateRows: { xs: 'auto', md: 'auto auto' },
                gap: 4,
            }}
        >
            <InvoiceLogo />
            <InvoiceStatusNumber invoice={invoice} Label={Label} Typography={Typography} sx={{ gridColumn: { xs: '1', md: '1 / span 2' } }} />
            {/* First row: From/To */}
            <Box sx={{ gridColumn: { xs: '1', md: '1' }, gridRow: { xs: 'auto', md: '2' } }}>
                <InvoiceFrom invoice={invoice} detailsFont={detailsFont} Typography={Typography} />
            </Box>
            <Box sx={{ gridColumn: { xs: '1', md: '2' }, gridRow: { xs: 'auto', md: '2' } }}>
                <InvoiceTo invoice={invoice} detailsFont={detailsFont} Typography={Typography} />
            </Box>
            {/* Second row: Date/Payment Info */}
            <Box sx={{ gridColumn: { xs: '1', md: '1' }, gridRow: { xs: 'auto', md: '3' } }}>
                <InvoiceDate invoice={invoice} detailsFont={detailsFont} fDate={fDate} Typography={Typography} />
            </Box>
            <Box sx={{ gridColumn: { xs: '1', md: '2' }, gridRow: { xs: 'auto', md: '3' } }}>
                <Stack sx={{ typography: 'body2', fontSize: detailsFont }}>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontSize: detailsFont, mt: 3 }}>
                        Payment Info :
                    </Typography>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontSize: detailsFont, mt: 3 }}>
                        Method : {invoice?.paymentType?.toUpperCase()}
                    </Typography>
                    <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                        {invoice?.paymentType === 'cash' ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <span>To be Paid:</span>
                                {fCurrencyWithLogo(invoice?.totalAmount)}
                            </Box>
                        ) : (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <span>Paid:</span>
                                {fCurrencyWithLogo(invoice?.totalAmount)}
                            </Box>
                        )}
                    </Typography>
                    {
                        <>
                            <Typography variant="p" sx={{ mb: 1, fontSize: detailsFont }}>
                                Coupon  Code: {couponData?.code}
                            </Typography>
                        </>
                    }
                </Stack>
            </Box>
        </Box>
    );
} 