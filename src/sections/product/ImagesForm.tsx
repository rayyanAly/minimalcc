import React, { useCallback, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import {
  Box,
  Button,
  Card,
  CardHeader,
  Collapse,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { useBoolean } from 'minimal-shared/hooks';
import { Field, Form, schemaHelper } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { useSelector } from 'react-redux';
import { RootState } from 'src/redux/store';
import { ROUTE } from 'src/global-config';
import axiosInstance from 'src/lib/axios';
import { toast } from 'src/components/snackbar';
import ImageUpload from './view/ImageUpload';

const ImageSchema = z.object({
  images: schemaHelper.files({ message: 'Images is required!' }),
});
type ImageValues = z.infer<typeof ImageSchema>;

export default function ImagesForm({ edit }: { edit?: boolean }) {
  const openImages = useBoolean(false);
  const { product: createdProduct } = useSelector((s: RootState) => s.createProduct);
  const { product: detailedProduct } = useSelector((s: RootState) => s.productDetail);
  const product = edit ? detailedProduct : createdProduct;
  const userInfo = useSelector((s: RootState) => s.userLogin.userInfo);

  // parse existing mainImage JSON
  const existingImages: string[] = React.useMemo(() => {
    if (!product?.mainImage) return [];
    try {
      return JSON.parse(product.mainImage) as string[];
    } catch {
      return [];
    }
  }, [product]);

  const methods = useForm<ImageValues>({
    mode: 'all',
    resolver: zodResolver(ImageSchema),
    defaultValues: {
      images: existingImages.map((name) => name),
    },
  });
  const {
    control,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = methods;

  const labels = ['Main Image', 'Image 1', 'Image 2', 'Image 3', 'Image 4', 'Image 5', 'Image 6'];

  // only upload new File instances
  const onSubmitData = async (data: ImageValues) => {
    if (!product?.id) {
      toast.error('Missing product ID');
      return;
    }
    const uploadCalls: Promise<any>[] = [];
    data.images.forEach((img, idx) => {
      if (img instanceof File) {
        const fd = new FormData();
        fd.append('fileIndex', idx.toString());
        fd.append('image', img);
        uploadCalls.push(
          axiosInstance.patch(`/api/products/${product.id}/image`, fd, {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${userInfo?.token}`,
            },
          })
        );
      }
    });
    if (uploadCalls.length === 0) {
      toast.info('No new images to upload');
      return;
    }
    try {
      await Promise.all(uploadCalls);
      toast.success('Updated only the new images');
    } catch {
      toast.error('Failed to upload some images');
    }
  };

  // wrap handleSubmit in zero-arg function
  const wrappedSubmit = () => {
    handleSubmit(onSubmitData)();
  };

  const renderCollapseButton = (open: boolean, toggle: () => void) => (
    <IconButton size="small" onClick={toggle}>
      <Iconify icon={open ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

  return (
    <Form methods={methods} onSubmit={wrappedSubmit}>
      <Stack spacing={{ xs: 3, md: 5 }}>
        <Card>
          <CardHeader
            title="Add Images For Ecommerce"
            subheader="Upload up to 7 images"
            action={renderCollapseButton(openImages.value, openImages.onToggle)}
            sx={{ mb: 2 }}
          />
          <Collapse in={openImages.value}>
            <Divider />
            <Stack
              direction="row"
              flexWrap="wrap"
              justifyContent="center"
              alignItems="flex-start"
              sx={{ p: 3, gap: 2 }}
            >
              {labels.map((label, idx) => {
                const existingName = existingImages[idx];
                console.log({ existingName });
                const existingUrl = existingName
                  ? `${ROUTE.IMAGE_CDN}/product/${existingName}`
                  : '';
                return (
                  <ImageUpload
                    key={idx}
                    productId={Number(product?.id)}
                    oldImage={existingUrl}
                    idx={idx}
                    existingImages={existingImages}
                  />
                  // <Box
                  //   key={idx}
                  //   sx={{
                  //     width: {
                  //       xs: '100%',
                  //       sm: '50%',
                  //       md: '33.33%',
                  //     },
                  //   }}
                  // >
                  //   <Stack spacing={1.5}>
                  //     <Typography variant="subtitle2">{label}</Typography>
                  //     <Controller
                  //       name={`images.${idx}` as const}
                  //       control={control}
                  //       defaultValue={existingName ?? ''}
                  //       render={({ field }) => {
                  //         const val = field.value;
                  //         const isFile = val instanceof File;
                  //         return (
                  //           <Field.Upload
                  //             thumbnail
                  //             value={isFile ? val : existingUrl}
                  //             name={field.name}
                  //             maxSize={3_145_728}
                  //             // onUpload={(files: File[]) => {
                  //             //   field.onChange(files[0]);
                  //             // }}
                  //             onRemove={() => {
                  //               field.onChange('');
                  //             }}
                  //             onRemoveAll={() => {
                  //               field.onChange([]);
                  //             }}
                  //             onDelete={() => {
                  //               console.log('delete pressed');
                  //               field.onChange('');
                  //             }}
                  //           />
                  //         );
                  //       }}
                  //     />
                  //   </Stack>
                  // </Box>
                );
              })}
            </Stack>
            {errors.images && (
              <Typography color="error" sx={{ px: 3, mt: 1 }}>
                {errors.images.message}
              </Typography>
            )}
            {/* <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 3 }}>
              <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                Save changes
              </Button>
            </Box> */}
          </Collapse>
        </Card>
      </Stack>
    </Form>
  );
}
