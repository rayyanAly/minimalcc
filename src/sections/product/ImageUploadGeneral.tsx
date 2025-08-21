// src/components/CategoryImageInput.tsx
'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import LinearProgress from '@mui/material/LinearProgress';
import { styled } from '@mui/material/styles';
import { FaTrash } from 'react-icons/fa';
import Image from 'next/image';
import { ROUTE } from 'src/global-config';
import axiosInstance from 'src/lib/axios';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { useBoolean } from 'minimal-shared/hooks';
import { Button } from '@mui/material';
import { getProductDetailsById } from 'src/redux/actions/ProductActions';

const DropZone = styled(Paper)(({ theme }) => ({
  border: `2px dashed ${theme.palette.grey[400]}`,
  borderRadius: theme.shape.borderRadius,
  height: 300,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  overflow: 'hidden',
  cursor: 'pointer',
  '&:hover': {
    borderColor: theme.palette.primary.main,
  },
}));

type Props = {
  productId?: number;
  file?: File | null;
  oldImage?: string;
  idx: number;
  existingImages: string[];
  variationId?: any;
  label?: string;
};
export default function ImageUploadGeneral({
  productId,
  variationId,
  idx,
  existingImages,
  oldImage,
  label,
}: Props) {
  const theme = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [currentOld, setCurrentOld] = useState(oldImage || '');
  const [file, setFile] = useState<File | null>(null);
  const handleChangeFile = (file: File | null) => {
    if (file) {
      setFile(file);
    }
  };
  const dispatch = useDispatch<AppDispatch>();

  const [deleted, setDeleted] = useState(false);
  const confirmDialog = useBoolean();
  let imageUrl = oldImage;
  const userInfo = useSelector((s: RootState) => s.userLogin.userInfo);
  const onSelect = () => inputRef.current?.click();
  const { product: detailProduct } = useSelector((s: RootState) => s.productDetail);

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      if (loading) {
        toast.info('Please wait for the current upload to finish.');
        return;
      }
      handleChangeFile(e.target.files[0]);
      console.log('in handle file change ==>', e.target.files[0].name);
      await onImageUpload(e.target.files[0]);
    }
  };
  const handleDelete = async () => {
    if (!productId) {
      toast.error('Missing product ID');
      return;
    }
    try {
      // Call the DELETE endpoint we created
      let url = `/api/products/${productId}/variations/${variationId}/images/${idx}`;
      await axiosInstance.delete(url, {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`,
        },
      });
      setCurrentOld('');
      setDeleted(true);
      toast.success('Image deleted successfully');
      dispatch(getProductDetailsById(productId));
    } catch (err) {
      console.error(err);
      setDeleted(true);
      toast.error('Failed to delete image');
    }
  };

  const confirmDelete = async () => {
    console.log('delete icon pressed');

    return (
      <ConfirmDialog
        open={confirmDialog.value}
        onClose={confirmDialog.onFalse}
        title="Delete"
        content={<>Are you sure want to delete this image ?</>}
        action={
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              handleDelete();
              confirmDialog.onFalse();
            }}
          >
            Delete
          </Button>
        }
      />
    );
  };

  const onImageUpload = async (img: any) => {
    try {
      if (img instanceof File) {
        setLoading(true);
        const fd = new FormData();
        fd.append('fileIndex', idx.toString());
        fd.append('image', img);

        // Determine the endpoint based on the label
        const endpoint = label === 'Color Image'
          ? `/api/products/${productId}/variations/${variationId}/color-image`
          : `/api/products/${productId}/variations/${variationId}/image`;

        // console.log("Uploading image to ==>", endpoint)

        const { data } = await axiosInstance.patch(
          endpoint,
          fd,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${userInfo?.token}`,
            },
          }
        );
        toast.success('Image Updated !');
        dispatch(getProductDetailsById(productId));
      }
    } catch (error) {
      console.log('Error uploading image ==>', error);
      toast.error('Failed to upload some images');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <DropZone onClick={onSelect} elevation={0}>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          style={{ display: 'none' }}
          onChange={onFileChange}
        />

        {loading && <LinearProgress style={{ width: '100%', position: 'absolute', top: 0 }} />}

        {file ? (
          <Box sx={{ position: 'relative' }}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleChangeFile(null);
              }}
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper' }}
            >
              <FaTrash color={theme.palette.error.main} />
            </IconButton>
            <Image
              src={URL.createObjectURL(file)}
              alt="Preview"
              width={280}
              height={280}
              style={{ objectFit: 'cover', borderRadius: theme.shape.borderRadius }}
            />
          </Box>
        ) : imageUrl && !deleted ? (
          <Box sx={{ position: 'relative' }}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper' }}
            >
              <FaTrash color={theme.palette.error.main} />
            </IconButton>
            <Image
              src={imageUrl || ''}
              alt="Existing"
              width={280}
              height={280}
              style={{ objectFit: 'contain', borderRadius: theme.shape.borderRadius }}
            />
          </Box>
        ) : (
          <Box sx={{ textAlign: 'center' }}>
            <Image src="/Upload-pana.png" alt="Drop file" width={120} height={120} />
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Drop or select file
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Drop files here or click to browse through your machine.
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Allowed *.jpeg, *.jpg, *.png, max size of 3 Mb
            </Typography>
          </Box>
        )}
      </DropZone>
    </>
  );
}
