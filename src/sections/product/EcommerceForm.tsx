import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Card,
  CardHeader,
  Collapse,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'minimal-shared/hooks';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { updateProduct } from 'src/redux/actions/ProductActions';
import { toast } from 'src/components/snackbar';

const EcommerceSchema = z.object({
  badge: z.string().optional().default('new'),
  // discount: z.number().min(1, 'Discount is required'),
  quantity: z.number().default(1),
  itemCode: z.string().min(1, 'Item Code is required'),
  itemSeries: z.string().min(1, 'Item Series is required'),
  priority: z.number().min(1, 'Priority is required').max(9999999999, 'Priority must be less than 9999999999'),
  formType: z.string().default('ecomForm'),
  limitStockPromo: z.number().default(0)
});
type EcommerceValues = z.infer<typeof EcommerceSchema>;

interface EcommerceFormProps {
  edit?: boolean;
}

export default function EcommerceForm({ edit }: EcommerceFormProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { product: created } = useSelector((s: RootState) => s.createProduct);
  const { product: detailProduct } = useSelector((s: RootState) => s.productDetail);
  const product = edit ? detailProduct : created;
  const updateProductData = useSelector((state: RootState) => state.updateProduct);
  const { error, loading, success } = updateProductData;
  const openEcom = useBoolean(false);
  // const [loading, setLoading] = useState(false);

  const methods = useForm<EcommerceValues>({
    mode: 'all',
    resolver: zodResolver(EcommerceSchema),
    defaultValues: {
      badge: '',
      // discount: 0,
      quantity: 0,
      itemCode: '',
      itemSeries: '',
      formType: 'ecomForm',
      priority: 0,
      limitStockPromo: 0
    },
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (edit && product) {
      reset({
        badge: product.badge || 'new',
        // discount: product.discountPrice ?? 0,
        quantity: product.quantity,
        itemCode: product.itemCode || '',
        itemSeries: product.itemSeries || '',
        formType: 'ecomForm',
        priority: product.priority ?? 0,
        limitStockPromo: product?.limitStockPromo ?? 0
      });
    }
  }, [edit, reset, product]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    } else if (success) {
      toast.success(edit ? 'Details updated' : 'Details added');
    }
  }, [error, success]);

  const onSubmit = handleSubmit(async (data) => {
    if (!product?.id) {
      toast.error('No product selected');
      return;
    }
    try {
      console.log('updateProduct ==>', data);
      dispatch(updateProduct(Number(product.id), data));
      if (error) throw new Error(error);
    } catch { }
  });

  const renderCollapseButton = (open: boolean, toggle: () => void) => (
    <IconButton onClick={toggle}>
      <Iconify icon={open ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Stack spacing={{ xs: 3, md: 5 }}>
        <Card>
          <CardHeader
            title="E-commerce Info"
            subheader="Price, discounts, etc."
            action={renderCollapseButton(openEcom.value, openEcom.onToggle)}
            sx={{ mb: 3 }}
          />
          <Collapse in={openEcom.value}>
            <Divider />
            <Stack spacing={3} sx={{ p: 3 }}>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Badge</Typography>
                <Field.Select name="badge" label="Select Badge">
                  {[
                    { name: 'New Product', id: 'new' },
                    { name: 'Sale', id: 'sale' },
                    { name: 'Best Sellers or Summer Offer', id: 'best-seller' },

                    { name: 'Must Have', id: 'must-have' },
                    { name: 'Summer Offer', id: 'summer-offer' },
                    { name: 'Best Offers', id: 'best-deals' }
                  ].map((opt) => (
                    <MenuItem key={opt.id} value={opt.id}>
                      {opt.name}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Priority</Typography>
                <Field.NumberInput max={1000000000} name="priority" />
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Quantity</Typography>
                <Field.NumberInput name="quantity" />
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Limited Stock Promo</Typography>
                <Field.NumberInput name="limitStockPromo" />
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Item Code</Typography>
                <Field.Text name="itemCode" label="Item Code" />
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Item Series</Typography>
                <Field.Text name="itemSeries" label="Item Series" />
              </Stack>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2 }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={isSubmitting || loading || !product?.id}
                >
                  Save changes
                </Button>
              </Box>
            </Stack>
          </Collapse>
        </Card>
      </Stack>
    </Form>
  );
}
