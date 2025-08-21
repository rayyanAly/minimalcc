import type { GridCellParams } from '@mui/x-data-grid';
import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Button from '@mui/material/Button';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Avatar from '@mui/material/Avatar';
import ListItemText from '@mui/material/ListItemText';
import LinearProgress from '@mui/material/LinearProgress';

import { RouterLink } from 'src/routes/components';

import { fCurrency } from 'src/utils/format-number';
import { fTime, fDate } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { ROUTE } from 'src/global-config';
import { paths } from 'src/routes/paths';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import axiosInstance from 'src/lib/axios';
import { toast } from 'src/components/snackbar';
import { Switch } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type ParamsProps = {
  params: GridCellParams;
};

export function RenderCellPrice({ params }: ParamsProps) {
  return fCurrency(params.row.price);
}
export function RenderCellSubtotal({ params }: ParamsProps) {
  return fCurrency(params.row.subtotal);
}
export function RenderCellProiority({ params }: ParamsProps) {
  return params.row.priority;
}
export function RenderCellQuantity({ params }: ParamsProps) {
  return params.row.quantity;
}

export function RenderCellVariations({ params }: ParamsProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [variations, setVariations] = useState(params.row.variations || []);

  // Track local edits for each variation
  const [editBuffer, setEditBuffer] = useState(() =>
    (params.row.variations || []).map((v: any) => ({ ...v }))
  );

  async function handleCellEditCommit(idx: number, key: string, value: string | boolean) {
    const oldVariation = variations[idx];
    let sendValue: any = value;

    if (key === 'quantity' || key === 'price') {
      sendValue = Number(value);
    }

    // For 'active', value is boolean so compare directly
    if (oldVariation[key] === sendValue) return; // No change

    const changedFields = { [key]: sendValue };
    setLoading(true);
    console.log({ changedFields })
    try {
      await axiosInstance.put(`/api/products/${params.row.id}/variations/${oldVariation.id}`, {
        changedFields,
      });
      // Update local state
      const updated = variations.map((v: any, i: number) =>
        i === idx ? { ...v, [key]: sendValue } : v
      );
      setVariations(updated);
      setEditBuffer(updated.map((v: any) => ({ ...v })));
      toast.success('Updated successfully');
    } catch (err) {
      console.error(err);
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteVariation(variationId: number, idx: number) {
    if (!confirm('Are you sure you want to delete this variation?')) {
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.delete(`/api/products/${params.row.id}/variations/${variationId}`);

      // Remove variation from local state
      const updatedVariations = variations.filter((_: any, i: number) => i !== idx);
      setVariations(updatedVariations);
      setEditBuffer(updatedVariations.map((v: any) => ({ ...v })));

      toast.success('Variation deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete variation');
    } finally {
      setLoading(false);
    }
  }

  function handleEditBufferChange(idx: number, key: string, value: string) {
    setEditBuffer((prev: any[]) =>
      prev.map((v: any, i: number) => (i === idx ? { ...v, [key]: value } : v))
    );
  }

  return (
    <>
      <Button variant="text" onClick={() => setOpen(true)} sx={{ minWidth: 0, p: 0 }}>
        {variations.length}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth={false} fullWidth>
        <DialogTitle>
          Product Variations for{' '}
          <Typography component="span" color="error" fontWeight="bold">
            {params.row.itemCode}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3, m: 1, width: '90vw', maxWidth: '1600px' }}>
          {loading && <Typography color="primary">Updating...</Typography>}
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 700 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ minWidth: 40 }}>#</TableCell>
                  {variations[0]?.color && <TableCell sx={{ minWidth: 120 }}>Color</TableCell>}
                  {variations[0]?.size && <TableCell sx={{ minWidth: 120 }}>Size</TableCell>}
                  {Object.keys(variations[0] || {})
                    .filter((key) => key !== 'color' && key !== 'size' && key !== 'active')
                    .map((key) => (
                      <TableCell key={key} sx={{ minWidth: 120 }}>
                        {key}
                      </TableCell>
                    ))}
                  {/* New Active column */}
                  <TableCell sx={{ minWidth: 100 }}>Active</TableCell>
                  {/* Delete column */}
                  <TableCell sx={{ minWidth: 100 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {variations.map((variation: any, idx: number) => (
                  <TableRow key={idx}>
                    <TableCell>{idx + 1}</TableCell>
                    {variation.color && (
                      <TableCell sx={{ minWidth: 120 }}>
                        <TextField
                          value={editBuffer[idx]?.color ?? ''}
                          size="small"
                          fullWidth
                          onChange={e => handleEditBufferChange(idx, 'color', e.target.value)}
                          onBlur={e => handleCellEditCommit(idx, 'color', e.target.value)}
                          disabled={loading}
                          inputProps={{ style: { minWidth: 100 } }}
                        />
                      </TableCell>
                    )}
                    {variation.size && (
                      <TableCell sx={{ minWidth: 120 }}>
                        <TextField
                          value={editBuffer[idx]?.size ?? ''}
                          size="small"
                          fullWidth
                          onChange={e => handleEditBufferChange(idx, 'size', e.target.value)}
                          onBlur={e => handleCellEditCommit(idx, 'size', e.target.value)}
                          disabled={loading}
                          inputProps={{ style: { minWidth: 100 } }}
                        />
                      </TableCell>
                    )}
                    {Object.keys(variation)
                      .filter((key) => key !== 'color' && key !== 'size' && key !== 'active')
                      .map((key) => (
                        <TableCell key={key} sx={{ minWidth: 120 }}>
                          {key === 'id' ? (
                            variation[key]
                          ) : (
                            <TextField
                              value={editBuffer[idx]?.[key] ?? ''}
                              size="small"
                              fullWidth
                              onChange={e => handleEditBufferChange(idx, key, e.target.value)}
                              onBlur={e => handleCellEditCommit(idx, key, e.target.value)}
                              disabled={loading}
                              inputProps={{ style: { minWidth: 100 } }}
                            />
                          )}
                        </TableCell>
                      ))}
                    {/* Active toggle switch */}
                    <TableCell sx={{ minWidth: 100 }}>
                      <Switch
                        checked={!!variation.active}
                        onChange={e => handleCellEditCommit(idx, 'active', e.target.checked)}
                        disabled={loading}
                        inputProps={{ 'aria-label': 'active-switch' }}
                      />
                    </TableCell>
                    {/* Delete button */}
                    <TableCell sx={{ minWidth: 100 }}>
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => handleDeleteVariation(variation.id, idx)}
                        disabled={loading}
                        title="Delete variation"
                      >
                        <Iconify icon="solar:trash-bin-trash-bold" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function RenderCellVariationsType({ params }: ParamsProps) {
  if (params.row.variationType === 'variationbycolor') {
    return 'Color';
  }
  if (params.row.variationType === 'variationbysize') {
    return 'Size';
  }
  if (params.row.variationType === 'variationbymulti') {
    return 'Multiple';
  }
}
export function RenderCellBadge({ params }: ParamsProps) {
  return params.row.badge;
}
export function RenderCellDesc({ desc }: any) {
  return (
    <Box sx={{ typography: 'body2' }}>
      <div dangerouslySetInnerHTML={{ __html: `${desc?.substring(0, 100)}...` }} />
    </Box>
  );
}
export function RenderCellItemCode({ params }: ParamsProps) {
  return params.row.itemCode;
}

export function RenderCellPublish({ params }: ParamsProps) {
  return (
    <Label variant="soft" color={params.row.published ? 'success' : 'default'}>
      {params.row.published}
    </Label>
  );
}

export function RenderCellCreatedAt({ params }: ParamsProps) {
  // console.log('pramas ==>', params);
  return (
    <Box sx={{ gap: 0.5, display: 'flex', flexDirection: 'column' }}>
      <span>{fDate(params.row.createdAt)}</span>
      <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
        {fTime(params.row.createdAt)}
      </Box>
    </Box>
  );
}
export function RenderCellUserInfo({ params, type }: ParamsProps & { type: string }) {
  // console.log('pramas ==>', params);
  return type === 'email' ? params?.row?.User?.email : params?.row?.User?.name;
}

export function RenderCellStock({ params }: ParamsProps) {
  return (
    <Box sx={{ width: 1, typography: 'caption', color: 'text.secondary' }}>
      <LinearProgress
        value={(params.row.available * 100) / params.row.quantity}
        variant="determinate"
        color={
          (params.row.inventoryType === 'out of stock' && 'error') ||
          (params.row.inventoryType === 'low stock' && 'warning') ||
          'success'
        }
        sx={{ mb: 1, height: 6, width: 80 }}
      />
      {!!params.row.available && params.row.available} {params.row.inventoryType}
    </Box>
  );
}

export function RenderCellStatus({ params }: ParamsProps) {
  return (
    <>
      <Label
        variant="soft"
        color={
          (params?.row?.paymentStatus === 'completed' && 'success') ||
          (params?.row?.paymentStatus === 'pending' && 'warning') ||
          (params?.row?.paymentStatus === 'cancelled' && 'error') ||
          'default'
        }
      >
        {params?.row?.paymentStatus}
      </Label>
    </>
  );
}
export function RenderCellProduct({ params, href }: ParamsProps & { href: string }) {
  // console.log('params ==>', params);
  return (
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
        alt={params.row.name}
        src={`${ROUTE.IMAGE_CDN}/product/${JSON.parse(params.row.mainImage)[0]}`}
        variant="rounded"
        sx={{ width: 64, height: 64 }}
      />

      <ListItemText
        aria-multiline
        primary={
          <Link component={RouterLink} href={href} color="inherit" target='_blank' sx={{ whiteSpace: 'normal', wordBreak: 'break-word', fontWeight: 500 }}>
            {params.row.name}
          </Link>
        }
        // secondary={params.row.category?.name}
        slotProps={{
          primary: { noWrap: false },
          secondary: { sx: { color: 'text.disabled' } },
        }}
        sx={{ maxWidth: 170 }}
      />
    </Box>
  );
}

export function RenderCellInvoice({ params }: ParamsProps) {
  return (
    <Link
      component={RouterLink}
      href={paths.dashboard.order.details(params?.row.id)}
      color="inherit"
      underline="always"
    >
      {params?.row?.invoiceNumber}
    </Link>
  );
}
