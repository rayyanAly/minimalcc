import React, { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import {
  Box,
  Button,
  Card,
  CardHeader,
  Collapse,
  Divider,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  Typography,
  Switch,
} from '@mui/material';
import { z } from 'zod';
import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'minimal-shared/hooks';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { createProduct, updateProduct } from 'src/redux/actions/ProductActions';
import { toast } from 'src/components/snackbar';
import { ICategory } from 'src/types/category';

const GeneralInfoSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  nameAr: z.string().optional(),
  longDesc: z.string().min(1, 'Long description is required'),
  longDescAr: z.string().optional(),
  shortDesc: z.string().min(1, 'Short description is required'),
  shortDescAr: z.string().optional(),
  categoryId: z.preprocess((val) => (val === '' || val === undefined ? undefined : Number(val)), z.number().min(1, 'Category is required')),
  price: z.number().min(1, 'Price is required'),
  discount: z.number().optional(),
  published: z.boolean().default(false),
  formType: z.string().default('generalForm'),
  slug: z.string().optional(),
});
type GeneralInfoValues = z.infer<typeof GeneralInfoSchema>;

interface GeneralInfoFormProps {
  edit?: boolean;
}

export default function GeneralInfoForm({ edit }: GeneralInfoFormProps) {
  const dispatch = useDispatch<AppDispatch>();
  const {
    loading,
    product: createdProduct,
    error,
    success,
  } = useSelector((s: RootState) => s.createProduct);
  const { product: detailProduct } = useSelector((s: RootState) => s.productDetail);
  const product = edit ? detailProduct : createdProduct;

  const { categoryListData } = useSelector((s: RootState) => s.categoryList);
  const categories: ICategory[] = categoryListData?.categories ?? [];

  const openDetails = useBoolean(false);
  function convertToSlug(productName: string) {

    return productName
      .toLowerCase()
      .replace(/[^\w ]+/g, "")
      .replace(/ +/g, "-");
  }
  // console.log('product in general info form ==>', product?.shortDesc);
  const methods = useForm<GeneralInfoValues>({
    mode: 'all',
    resolver: zodResolver(GeneralInfoSchema),
    defaultValues: {
      name: '',
      nameAr: '',
      longDesc: '',
      longDescAr: '',
      shortDesc: '',
      shortDescAr: '',
      categoryId: undefined,
      price: 0,
      published: false,
      formType: 'generalForm',
      discount: 0,
      slug: product?.slug ?? ''
    },
  });

  const {
    reset,
    control,
    handleSubmit,
    formState: { isSubmitting },
    watch,
    setValue,
  } = methods;

  // Populate form when editing
  useEffect(() => {
    if (edit && product) {
      reset({
        name: product.name,
        nameAr: product.nameAr ?? '',
        longDesc: product.longDesc,
        longDescAr: product.longDescAr ?? '',
        shortDesc: product.shortDesc,
        shortDescAr: product.shortDescAr ?? '',
        categoryId: product.categoryId || undefined,
        price: product.price,
        published: product.published,
        formType: 'generalForm',
        discount: product.discountPrice ?? 0,
        slug: product?.slug ?? convertToSlug(product?.name ?? '')
      });
    }
  }, [edit, product, reset]);

  // Automatically update slug when name changes (only when not editing)
  useEffect(() => {
    if (!edit) {
      const subscription = watch((value, { name: changedField }) => {
        if (changedField === 'name' && value.name) {
          setValue('slug', convertToSlug(value.name));
        }
      });
      return () => subscription.unsubscribe();
    }
  }, [edit, watch, setValue]);

  const renderCollapseButton = (open: boolean, toggle: () => void) => (
    <IconButton onClick={toggle}>
      <Iconify icon={open ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );
  useEffect(() => {
    if (error) {
      toast.error(error);
    } else if (success) {
      toast.success(edit ? 'Details updated' : 'Details added');
    }
  }, [error, success]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      console.log('data in onSubmit ==>', data);
      if (edit) {
        console.log('updating product ==>', data);
        dispatch(updateProduct(Number(product?.id), data));
      } else {
        console.log('creating product ==>', data);
        dispatch(createProduct(data));
      }
      if (error) throw new Error(error);
    } catch {
      reset({
        name: '',
        categoryId: undefined,
      });
      // toast.error(error);
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Card>
        <CardHeader
          title="Details"
          subheader="Title, short description, image..."
          action={renderCollapseButton(openDetails.value, openDetails.onToggle)}
          sx={{ mb: 3 }}
        />
        <Collapse in={openDetails.value}>
          <Divider />
          <Stack spacing={3} sx={{ p: 3 }}>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Name</Typography>
              <Field.Text name="name" label="Product name" />
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Slug</Typography>
              {/* <Typography variant="caption" color='error'>Slug Cannot be changed Later</Typography> */}

              <Field.Text name="slug" label="Product Slug" />
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Product Arabic name</Typography>
              <Field.Text name="nameAr" label="Product Arabic name" dir="rtl" />
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Category</Typography>
              <Field.Select name="categoryId" label="Select Category">
                <MenuItem value={undefined}>Select a category</MenuItem>
                {categories.flatMap((cat) => [
                  <MenuItem key={cat.id} value={cat.id} style={{ fontWeight: 'bold' }}>
                    {cat.name}
                  </MenuItem>,
                  ...(Array.isArray(cat.subcategories)
                    ? cat.subcategories.map((sub) => (
                      <MenuItem key={sub.id} value={sub.id} sx={{ pl: 4 }}>
                        {sub.name}
                      </MenuItem>
                    ))
                    : []),
                ])}
              </Field.Select>
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Price</Typography>
              <Field.NumberInput name="price" />
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Discount</Typography>
              <Field.NumberInput name="discount" />
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Short Description (Features)</Typography>
              <Field.Editor name="shortDesc" sx={{ maxHeight: 480 }} />
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Short Description Arabic (Features Arabic)</Typography>
              <Field.Editor name="shortDescAr" sx={{ maxHeight: 480 }} dir="rtl" />
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Long Description (More about This)</Typography>
              <Field.Editor name="longDesc" sx={{ maxHeight: 480 }} />
            </Stack>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Long Description Arabic (More about This Arabic)</Typography>
              <Field.Editor name="longDescAr" sx={{ maxHeight: 480 }} dir="rtl" />
            </Stack>
            <FormControlLabel
              control={
                <Controller
                  name="published"
                  control={control}
                  render={({ field }) => <Switch {...field} checked={field.value} />}
                />
              }
              label="Published"
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting || loading}
              >
                Save changes
              </Button>
            </Box>
          </Stack>
        </Collapse>
      </Card>
    </Form>
  );
}
