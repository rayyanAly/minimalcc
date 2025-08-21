import React from 'react';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Box from '@mui/material/Box';
import Image from 'next/image';
import { fCurrency, fCurrencyWithLogo } from 'src/utils/format-number';
import { ROUTE } from 'src/global-config';

interface InvoiceProductTableProps {
    items: any[];
    baseFont: number;
}

const InvoiceProductTable: React.FC<InvoiceProductTableProps> = ({ items, baseFont }) => (
    <Table sx={{ minWidth: 960, fontSize: baseFont }}>
        <TableHead>
            <TableRow>
                <TableCell width={40} sx={{ fontSize: baseFont }}>#</TableCell>
                <TableCell sx={{ typography: 'subtitle2', fontSize: baseFont }}>Item Code</TableCell>
                <TableCell sx={{ typography: 'subtitle2', fontSize: baseFont }}>Description</TableCell>
                <TableCell sx={{ fontSize: baseFont }}>Qty</TableCell>
                <TableCell align="right" sx={{ fontSize: baseFont }}>Unit price</TableCell>
                <TableCell align="right" sx={{ fontSize: baseFont }}>Total</TableCell>
            </TableRow>
        </TableHead>
        <TableBody>
            {items?.map((row, index) => (
                <TableRow key={index}>
                    <TableCell sx={{ fontSize: baseFont }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontSize: baseFont }}>
                        <Box
                            sx={{
                                py: 2,
                                gap: 2,
                                width: 1,
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <Box
                                sx={{
                                    width: 160,
                                    height: 160,
                                    minWidth: 160,
                                    minHeight: 160,
                                    background: '#fff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: '1px solid #eee',
                                    borderRadius: 2,
                                    marginRight: 2,
                                    overflow: 'hidden',
                                    flexShrink: 0,
                                    position: 'relative',
                                }}
                            >
                                <Image
                                    src={row.productImageBase64 || `${ROUTE.IMAGE_CDN}/product/${row?.productImage}`}
                                    alt={row.name}
                                    fill
                                    style={{ objectFit: 'contain' }}
                                    sizes="160px"
                                />
                            </Box>
                            {row.productCode}
                        </Box>
                    </TableCell>
                    <TableCell sx={{ fontSize: baseFont }}> <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'center',
                            flex: 1,
                            minWidth: 0,
                        }}
                    >
                        <span style={{
                            fontWeight: 600,
                            fontSize: baseFont,
                            wordBreak: 'break-word',
                            whiteSpace: 'normal',
                            lineHeight: 1.4,
                            display: 'block',
                            maxWidth: 400,
                        }}>
                            {row.name}
                        </span>
                        <span style={{
                            color: '#888',
                            fontSize: baseFont,
                            marginTop: 4,
                            display: 'block',
                        }}>
                            {row.category}
                        </span>
                    </Box></TableCell>
                    <TableCell sx={{ fontSize: baseFont }}>{row.productQuantity}</TableCell>
                    <TableCell align="right" sx={{ fontSize: baseFont }}>{fCurrencyWithLogo(row.discountedPrice)}</TableCell>
                    <TableCell align="right" sx={{ fontSize: baseFont }}>
                        {fCurrencyWithLogo(row.discountedPrice * row.productQuantity)}
                    </TableCell>
                </TableRow>
            ))}
        </TableBody>
    </Table>
);

export default InvoiceProductTable; 