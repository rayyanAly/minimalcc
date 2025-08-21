import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Card,
  CardHeader,
  Chip,
  Collapse,
  Divider,
  FormControlLabel,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { CollapseButton } from '../chat/styles';
import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'minimal-shared/hooks';
import { useSelector } from 'react-redux';
import { RootState } from 'src/redux/store';
import axiosInstance from 'src/lib/axios';
import { toast } from 'src/components/snackbar';

const SeoSchema = z.object({
  metaTitle: z.string().optional(),
  metaTitleAr: z.string().optional(),
  metaDescription: z.string().optional(),
  metaDescriptionAr: z.string().optional(),
  metaKeywords: z.array(z.string()).default([]),
  metaKeywordsAr: z.array(z.string()).default([]),
  dataStructure: z.string().optional(),
  dataStructureAr: z.string().optional(),
});

type SeoValues = z.infer<typeof SeoSchema>;

function SeoForm({ edit }: any) {
  const {
    loading,
    product: createdProduct,
    error,
  } = useSelector((s: RootState) => s.createProduct);
  const { product: detailProduct } = useSelector((s: RootState) => s.productDetail);
  const product = edit ? detailProduct : createdProduct;
  const [open, setOpen] = useState(true);
  const openeSeo = useBoolean(false);
  const userLogin = useSelector((s: RootState) => s.userLogin);
  const { userInfo } = userLogin;
  const methods = useForm<SeoValues>({
    mode: 'all',
    resolver: zodResolver(SeoSchema),
    defaultValues: {
      metaTitle: '',
      metaTitleAr: '',
      metaDescription: '',
      metaDescriptionAr: '',
      metaKeywords: [],
      metaKeywordsAr: [],
      dataStructure: '',
      dataStructureAr: '',
    },
  });

  const {
    reset,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (edit && product) {
      reset({
        metaTitle: product.metaTitle ?? '',
        metaTitleAr: product.metaTitleAr ?? '',
        metaDescription: product.metaDescription,
        metaDescriptionAr: product.metaDescriptionAr ?? '',
        metaKeywords: product.metaKeywords ?? [],
        metaKeywordsAr: product.metaKeywordsAr ?? [],
        dataStructure: product.dataStructure ?? '',
        dataStructureAr: product.dataStructureAr ?? '',
      });
    }
  }, [edit, product, reset]);

  const values = watch();

  const renderCollapseButton = (value: boolean, onToggle: () => void) => (
    <IconButton onClick={onToggle}>
      <Iconify icon={value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

  const onSubmit = handleSubmit(async (data) => {
    try {
      console.info('DATA', data);
      if (!product?.id) return;
      const url = `/api/products/${product.id}/en/seo`;
      // build payload key dynamically:
      let payload = data;
      try {
        const { data } = await axiosInstance.patch(url, JSON.stringify(payload), {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo?.token}`,
          },
        });
        console.log('Data after pdating ==>', data);
        if (data.success) {
          toast.success(`Seo Info Updated`);
        } else {
          toast.error(data.messages.join(', '));
        }
      } catch (err: any) {
        console.error(err);

        toast.error('Update failed');
      }
    } catch (error) {
      console.error(error);
    }
  });

  const renderDetails = () => (
    <Card>
      <CardHeader
        title="Seo Details"
        subheader="Additional Details for SEO"
        action={renderCollapseButton(openeSeo.value, openeSeo.onToggle)}
        sx={{ mb: 3 }}
      />
      <Collapse in={openeSeo.value}>
        <Divider />
        <Stack spacing={3} sx={{ p: 3 }}>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Meta Title</Typography>
            <Field.Text name="metaTitle" placeholder="Ex: Pans ..." />
          </Stack>

          <Stack spacing={1}>
            <Typography variant="subtitle2">Arabic Meta Title</Typography>
            <Field.Text name="metaTitleAr" placeholder="Ex: Pans ..." />
          </Stack>

          <Stack spacing={1.5}>
            <Stack spacing={1}>
              <Typography variant="subtitle2">Description</Typography>
              <Field.Text multiline name="metaDescription" placeholder="Ex: Pans ..." />
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2">Arabic Meta Description</Typography>
              <Field.Text multiline name="metaDescriptionAr" placeholder="Ex: Pans ..." />
            </Stack>
          </Stack>

          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Meta Keywords</Typography>
            <Field.Autocomplete
              freeSolo
              name="metaKeywords"
              placeholder="+ Meta Keywords"
              multiple
              disableCloseOnSelect
              options={['cooking'].map((option) => option)}
              getOptionLabel={(option) => option}
              renderOption={(props, option) => (
                <li {...props} key={option}>
                  {option}
                </li>
              )}
              renderTags={(selected, getTagProps) =>
                selected.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option}
                    label={option}
                    size="small"
                    color="info"
                    variant="soft"
                  />
                ))
              }
            />
          </Stack>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Arabic Meta Keywords</Typography>
            <Field.Autocomplete
              freeSolo
              name="metaKeywordsAr"
              placeholder="+ Arabic Meta Keywords"
              multiple
              disableCloseOnSelect
              options={['cooking'].map((option) => option)}
              getOptionLabel={(option) => option}
              renderOption={(props, option) => (
                <li {...props} key={option}>
                  {option}
                </li>
              )}
              renderTags={(selected, getTagProps) =>
                selected.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option}
                    label={option}
                    size="small"
                    color="info"
                    variant="soft"
                  />
                ))
              }
            />
          </Stack>
          <Stack spacing={1.5}>
            <Stack spacing={1}>
              <Typography variant="subtitle2">Data Structures</Typography>
              <Field.Text multiline name="dataStructure" placeholder="Ex: Pans ..." />
            </Stack>
            <Stack spacing={1}>
              <Typography variant="subtitle2">Arabic Data Structure</Typography>
              <Field.Text multiline name="dataStructureAr" placeholder="Ex: Pans ..." />
            </Stack>
          </Stack>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', paddingBottom: 5 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              loading={isSubmitting}
              sx={{ ml: 2 }}
              disabled={!product?.id}
            >
              {'Save changes'}
            </Button>
          </Box>
        </Stack>
      </Collapse>
    </Card>
  );

  const renderActions = () => (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
      {/* <FormControlLabel
        label="Add Details"
        control={<Switch defaultChecked slotProps={{ input: { id: 'publish-switch' } }} />}
        sx={{ flexGrow: 1, pl: 3 }}
      /> */}

      <Button type="submit" variant="contained" size="large" loading={isSubmitting} sx={{ ml: 2 }}>
        {'Save changes'}
      </Button>
    </Box>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Stack spacing={{ xs: 3, md: 5 }}>
        {renderDetails()}
        {/* {renderActions()} */}
      </Stack>
    </Form>
  );
}

export default SeoForm;
