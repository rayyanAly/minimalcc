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
  Grid,
  IconButton,
  Modal,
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
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import axiosInstance from 'src/lib/axios';
import { toast } from 'src/components/snackbar';
import ImageUpload from './view/ImageUpload';
import { ROUTE } from 'src/global-config';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { getProductDetailsById } from 'src/redux/actions/ProductActions';
import ImageUploadGeneral from './ImageUploadGeneral';

const SeoSchema = z.object({
  name: z.string().optional(),
  size: z.string().optional(),
  itemCode: z.string().optional(),
  price: z.number().optional(),
  quantity: z.number().optional(),
  filterSize: z.string().optional(),
  color: z.string().optional(),
});

type SeoValues = z.infer<typeof SeoSchema>;

function ColorVariationForm({ edit, productDetail, type, category }: any) {
  const {
    loading,
    product: updatedProduct,
    error,
  } = useSelector((s: RootState) => s.updateProduct);
  const { product: detailProduct } = useSelector((s: RootState) => s.productDetail);
  const product = edit ? detailProduct : updatedProduct;
  const [open, setOpen] = useState(true);
  const openeSeo = useBoolean(false);
  const userLogin = useSelector((s: RootState) => s.userLogin);
  const { userInfo } = userLogin;
  const [showImageForm, setShowImageForm] = useState(false);
  const [variationId, setVariationId] = useState(0);
  const methods = useForm<SeoValues>({
    mode: 'all',
    resolver: zodResolver(SeoSchema),
    defaultValues: {
      name: '',
      size: '',
      itemCode: '',
      price: 0,
      quantity: 0,
      filterSize: '',
      color: '',
    },
  });
  const dispatch = useDispatch<AppDispatch>();

  const [openModal, setOpenModal] = React.useState(false);
  const [selectedVariationId, setSelectedVariationId] = React.useState<number | null>(null);
  const handleOpen = (variationId: number) => {
    setSelectedVariationId(variationId);
    setOpenModal(true);
  };
  const handleClose = () => {
    setOpenModal(false);
    setSelectedVariationId(null);
  };
  const [actionLoading, setActionLoading] = useState(false);
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);

  const {
    reset,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = methods;

  const existingImages: string[] = React.useMemo(() => {
    if (!product?.mainImage) return [];
    try {
      return JSON.parse(product.mainImage) as string[];
    } catch {
      return [];
    }
  }, [product]);

  //   console.log('product categpory ==>', productDetail.category);
  const values = watch();

  const renderCollapseButton = (value: boolean, onToggle: () => void) => (
    <IconButton onClick={onToggle}>
      <Iconify icon={value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

  const onSubmit = handleSubmit(async (payload) => {
    try {
      console.info('DATA', payload);
      console.log('productis ==>', productDetail);
      if (!productDetail?.id) return;
      const url = `/api/products/${productDetail?.id}/variations`;
      // build payload key dynamically:
      try {
        const { data } = await axiosInstance.post(url, payload, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo?.token}`,
          },
        });
        console.log('Data after posting ==>', data);
        if (data.success) {
          // setShowImageForm(true);
          setVariationId(data.data.id);
          reset();
          toast.success(`Product Variation Info Added`);
          dispatch(getProductDetailsById(productDetail?.id));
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
  const labels = ['Main Image', 'Image 1', 'Image 2', 'Image 3', 'Image 4', 'Image 5', 'Image 6', 'Color Image'];

  const getProductCategoryColorAndImage = async () => {
    try {
      console.log('category id ==>', category);
      const { data } = await axiosInstance.get(`/api/category/${category?.id}/sizes`);
      console.log('sizes data ==>', data);
    } catch (error) {
      console.log('Error getting data');
    }
  };

  const renderDetails = () => {
    return (
      <>
        <Stack spacing={3} sx={{ p: 3 }}>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Variation Name</Typography>
            <Field.Text name="name" placeholder="Ex: Pans ..." />
          </Stack>

          <Stack spacing={1}>
            <Typography variant="subtitle2">Variation Itemcode</Typography>
            <Field.Text name="itemCode" placeholder="Ex: Pans ..." />
          </Stack>

          <Stack spacing={1.5}>
            <Stack spacing={1}>
              <Typography variant="subtitle2">Price</Typography>
              <Field.NumberInput name="price" />
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2">Quantity</Typography>
              <Field.NumberInput name="quantity" />
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle2">Color</Typography>
              <Field.Text name="color" placeholder="Ex: Red , Black Grey ..." />
            </Stack>



            {/* {variationType === 'variationbymulti' || variationType === 'variationbysize' ? (
          <select
            name="filterSize"
            value={formik.values.filterSize}
            onChange={formik.handleChange}
            className="form-input flex-1"
          >
            <option value="">Select Size</option>
            {selectedParentCategroy?.Size.map((value) => (
              <option key={value.id} value={value.name}>
                {value.name}
              </option>
            ))}
          </select>
        ) : null} */}

            {(type === 'variationbysize' || type === 'variationbymulti') && (
              <>
                <Stack spacing={1}>
                  <Typography variant="subtitle2">Size</Typography>
                  <Field.Text name="size" placeholder="Ex: 16cm ,18cm ..." />
                </Stack>
              </>
            )}
          </Stack>
          {false && (
            <Stack spacing={1}>
              <Typography variant="subtitle2">Images</Typography>
              <Stack
                direction="row"
                flexWrap="wrap"
                justifyContent="center"
                alignItems="flex-start"
                sx={{ p: 3, gap: 2 }}
              >
                {labels.map((label, idx) => {
                  const existingName = existingImages[idx];
                  const existingUrl = existingName
                    ? `${ROUTE.IMAGE_CDN}/product/${existingName}`
                    : '';
                  return (
                    <ImageUploadGeneral
                      key={idx}
                      productId={Number(productDetail?.id)}
                      oldImage={existingUrl}
                      idx={idx}
                      existingImages={existingImages}
                      variationId={variationId}
                    />
                  );
                })}
              </Stack>
            </Stack>
          )}
          { }
          {!showImageForm && (
            <Box
              sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', paddingBottom: 5 }}
            >
              <Button
                disabled={!detailProduct?.id}
                type="submit"
                variant="contained"
                size="large"
                loading={isSubmitting}
                sx={{ ml: 2 }}
              >
                {'Save changes'}
              </Button>
            </Box>
          )}

          {detailProduct && detailProduct?.variations?.length > 0 ? (
            <>{renderVariations()}</>
          ) : (
            <>No Variations</>
          )}
        </Stack>
      </>
    );
  };
  const handleDeleteVariation = async (variationId: number) => {
    if (!confirm('Are you sure you want to delete this variation?')) {
      return;
    }

    if (!productDetail?.id) {
      toast.error('Product ID not found');
      return;
    }

    setActionLoading(true);
    try {
      await axiosInstance.delete(`/api/products/${productDetail.id}/variations/${variationId}`);

      toast.success('Variation deleted successfully');

      // Refresh the product details to update the variations list
      dispatch(getProductDetailsById(productDetail.id));
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete variation');
    } finally {
      setActionLoading(false);
    }
  };
  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Variation Name',
      flex: 1,
      minWidth: 100,
      hideable: false,
      editable: true,
      renderCell: (params) => params.row.name,
    },
    {
      field: 'itemCode',
      headerName: 'Variation Item Code',
      flex: 1,
      minWidth: 100,
      hideable: false,
      editable: true,
      renderCell: (params) => params.row.itemCode,
    },
    {
      field: 'price',
      headerName: 'Price',
      flex: 1,
      minWidth: 100,
      hideable: false,
      editable: true,
      renderCell: (params) => params.row.price,
    },
    {
      field: 'quantity',
      headerName: 'Quantity',
      flex: 1,
      minWidth: 100,
      hideable: false,
      editable: true,
      renderCell: (params) => params.row.quantity, // fixed
    },
    {
      field: 'color',
      headerName: 'Color',
      flex: 1,
      minWidth: 100,
      hideable: false,
      editable: true,
      renderCell: (params) => params.row.color,
    },

    {
      field: 'size',
      headerName: 'Size',
      flex: 1,
      minWidth: 100,
      hideable: false,
      editable: true,
      renderCell: (params) => (type !== 'variationbycolor' ? params.row.size : 'No Size Available'),
    } as GridColDef,

    {
      field: 'image',
      headerName: 'Images',
      flex: 1,
      minWidth: 100,
      hideable: false,
      renderCell: (params) => renderImageModal(params.row),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <IconButton
          color="error"
          size="small"
          onClick={() => handleDeleteVariation(params.row.id)}
          disabled={actionLoading}
          title="Delete variation"
        >
          <Iconify icon="solar:trash-bin-trash-bold" />
        </IconButton>
      ),
    },
  ];

  const renderImageModal = (params: any) => {
    // console.log("Variation color image ==>", `${ROUTE.IMAGE_CDN}/product/thumbnail/${params?.colorImage}`,)
    return (
      <>
        <Button onClick={() => handleOpen(params.id)}>View Images</Button>

        <Modal
          open={openModal && selectedVariationId === params.id}
          onClose={handleClose}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          {/* Centering container */}
          <Box
            sx={{
              position: 'absolute' as const,
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: { xs: '90%', sm: 600, md: 800 },
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 2, // modal padding
              maxHeight: '80vh', // limit height to viewport
              overflowY: 'auto', // make scrollable
              borderRadius: 1,
            }}
          >
            <Stack spacing={3}>
              <Typography variant="h6" id="modal-modal-title">
                Images for {params.name}
              </Typography>

              <Stack
                direction="row"
                flexWrap="wrap"
                justifyContent="center"
                alignItems="flex-start"
                sx={{ gap: 2 }}
              >
                {labels.map((label, idx) => {
                  let existingName;

                  if (label === 'Color Image') {
                    existingName = params?.colorImage
                  } else {
                    existingName = JSON.parse(params.images)?.[idx];
                  }

                  let existingUrl = existingName
                    ? `${ROUTE.IMAGE_CDN}/product/thumbnail/${existingName}`
                    : '';

                  return (
                    <Stack key={idx} spacing={1} alignItems="center">
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {label}
                      </Typography>
                      <ImageUploadGeneral
                        label={label}
                        productId={Number(params?.productId)}
                        oldImage={existingUrl}
                        idx={idx}
                        existingImages={existingImages}
                        variationId={params.id}
                      />
                    </Stack>
                  );
                })}
              </Stack>
            </Stack>
          </Box>
        </Modal>
      </>
    );
  };
  const processRowUpdate = async (newRow: any, oldRow: any) => {
    const changedFields: Record<string, any> = {};
    Object.keys(newRow).forEach((key) => {
      const newValue = newRow[key];
      const oldValue = oldRow[key];

      if (newValue !== oldValue) {
        // if we're updating price, coerce to number
        if (key === 'price' || key === 'priority' || key === 'quantity') {
          changedFields[key] = Number(newValue);
        } else {
          changedFields[key] = newValue;
        }
      }
    });

    await handleCellEditCommit(changedFields, oldRow);
    return newRow;
  };

  const handleCellEditCommit = async (changedFields: any, oldRow: any) => {
    try {
      setActionLoading(true);

      console.log('changed field', changedFields);

      await axiosInstance.put(`/api/products/${oldRow?.productId}/variations/${oldRow.id}`, {
        changedFields,
      });

      setActionLoading(false);
      toast.success(`Updated successfully`);
    } catch (err) {
      console.error(err);
      toast.error('Update failed');
      setActionLoading(false);
    }
  };
  const columnsSize: GridColDef[] = [
    {
      field: 'size',
      headerName: 'Size',
      flex: 1,
      minWidth: 100,
      hideable: false,
      renderCell: (params) => params.row.size,
    },
  ];
  const renderVariations = () => {
    return (
      <>
        <Card sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Existing Variations
          </Typography>
          <Divider />
          <DataGrid
            rows={productDetail?.variations || []}
            columns={columns}
            editMode="cell"
            processRowUpdate={processRowUpdate}
            onCellEditStart={(params) => {
              // GridCellEditStartParams has no `value` field
              console.log('Started Editing ==>', {
                id: params.id,
                field: params.field,
              });
            }}
            onCellEditStop={(params) => {
              // GridCellEditStopParams also has no `value`
              console.log('Stopped Editing ==>', {
                id: params.id,
                field: params.field,
              });
            }}
          />
        </Card>
      </>
    );
  };

  return (
    <>
      {type === 'single' ? (
        <></>
      ) : (
        <>
          <Form methods={methods} onSubmit={onSubmit}>
            <Stack spacing={{ xs: 3, md: 5 }} sx={{ mx: 'auto', maxWidth: { xs: 720, xl: 880 } }}>
              {renderDetails()}
              {/* {renderActions()} */}
            </Stack>
          </Form>
        </>
      )}
    </>
  );
}

export default ColorVariationForm;
