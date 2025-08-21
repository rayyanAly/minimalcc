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
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { CollapseButton } from '../chat/styles';
import { Field, Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { useBoolean, useTabs } from 'minimal-shared/hooks';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import axiosInstance from 'src/lib/axios';
import { toast } from 'src/components/snackbar';
import ColorVariationForm from './ColorVariationForm';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { getProductDetailsById } from 'src/redux/actions/ProductActions';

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

function VariationForm({ edit }: any) {
  const confirmDialog = useBoolean();
  const [deleteLoading, setLoading] = useState<boolean>(false);
  const [deleteError, setError] = useState<string>('');
  // ** NEW ** hold the user’s requested new tab, but don’t apply it yet
  const [pendingTab, setPendingTab] = useState<string | null>(null);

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
  const tabs = useTabs(product?.variationType ?? 'single');
  const dispatch = useDispatch<AppDispatch>();

  const renderCollapseButton = (value: boolean, onToggle: () => void) => (
    <IconButton onClick={onToggle}>
      <Iconify icon={value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

  useEffect(() => {
    tabs.setValue(product?.variationType ?? 'single');
  }, [product]);

  const renderDetails = () => (
    <Card>
      <CardHeader
        title="Variation Details"
        subheader="Add Product Variations"
        action={renderCollapseButton(openeSeo.value, openeSeo.onToggle)}
        sx={{ mb: 3 }}
      />
      <Collapse in={openeSeo.value}>
        <Divider />
        {renderTabs()}
        <Divider />
        <Stack spacing={{ xs: 3, md: 5 }} sx={{ mx: 'auto', maxWidth: { xs: 720, xl: 880 } }}>
          {tabs.value === 'single' && (
            <Stack spacing={{ xs: 3, md: 5 }} padding={6}>
              <Typography variant="h4" component="h2">
                No Variations for this product
              </Typography>
            </Stack>
          )}
          <ColorVariationForm
            productDetail={product}
            type={tabs.value}
            category={product?.category}
          />
        </Stack>
      </Collapse>
    </Card>
  );
  const handleChangeVariationType = async (type: string) => {
    console.log('variation type ==>', type);
    setLoading(true);
    const { data } = await axiosInstance.patch(
      `/api/products/${product?.id}/variation-type`,
      { variationType: type },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      }
    );

    if (data.success) {
      toast.success(`Product Variation Changed`);
    }

    // deleteing variations
    const deleteRes = await axiosInstance.delete(`/api/products/${product?.id}/variations`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo?.token}`,
      },
    });
    toast.success(`Previous Product Variation Deleted`);

    dispatch(getProductDetailsById(product?.id));
    return;
  };

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title="Switch"
      content={<>Switching variation tabs can delete previous variations</>}
      action={
        <Button
          variant="contained"
          color="error"
          onClick={() => {
            // ** APPLY ** the pending tab
            if (pendingTab) {
              tabs.onChange(new Event('change') as any, pendingTab);
              handleChangeVariationType(pendingTab);
              setPendingTab(null);
            }
            confirmDialog.onFalse();
            console.log('tab change function called');
          }}
        >
          Switch
        </Button>
      }
    />
  );

  const VARIATION_TABS = [
    { label: 'Product Variations', value: 'single' },
    { label: 'Color Variation', value: 'variationbycolor' },
    { label: 'Size Variation', value: 'variationbysize' },
    { label: 'Multiple Variation', value: 'variationbymulti' },
  ];

  const renderTabs = () => (
    <Tabs
      value={tabs.value}
      onChange={(_e, newValue) => {
        // ** INTERCEPT **: store but don’t apply
        setPendingTab(newValue);
        confirmDialog.onTrue();
      }}
      sx={{ mb: { xs: 3, md: 5 }, p: 1 }}
    >
      {VARIATION_TABS.map((tab) => (
        <Tab key={tab.value} value={tab.value} label={tab.label} />
      ))}
    </Tabs>
  );

  return (
    <Stack spacing={{ xs: 3, md: 5 }}>
      {renderDetails()}
      {renderConfirmDialog()}
    </Stack>
  );
}

export default VariationForm;
