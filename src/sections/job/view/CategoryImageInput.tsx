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
import { toast } from 'src/components/snackbar';
import { Button } from '@mui/material';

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
  categoryId?: number;
  initialImage?: string;
  onImageChange?: (imageName: string | null) => void;
};

export default function CategoryImageInput({
  categoryId,
  initialImage,
  onImageChange,
}: Props) {
  const theme = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [oldImage, setOldImage] = useState(initialImage || '');
  const [deleted, setDeleted] = useState(false);

  const onSelect = () => inputRef.current?.click();

  useEffect(() => {
    setOldImage(initialImage || '');
    setDeleted(false);
    setFile(null);
  }, [initialImage]);

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setDeleted(false);
      await onImageUpload(e.target.files[0]);
    }
  };

  const onImageUpload = async (img: File) => {
    if (!categoryId) {
      toast.error('Missing category ID');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('image', img);
      const { data } = await axiosInstance.patch(`/api/category/${categoryId}/image`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Image uploaded!');
      setOldImage(data.data.image || '');
      setFile(null);
      setDeleted(false);
      onImageChange?.(data.data.image || '');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!categoryId) {
      toast.error('Missing category ID');
      return;
    }
    setLoading(true);
    try {
      await axiosInstance.delete(`/api/category/${categoryId}/image`);
      setOldImage('');
      setFile(null);
      setDeleted(true);
      toast.success('Image deleted successfully');
      onImageChange?.(null);
    } catch (error) {
      toast.error('Failed to delete image');
    } finally {
      setLoading(false);
    }
  };

  return (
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
              setFile(null);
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
      ) : oldImage && !deleted ? (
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
            src={`${ROUTE.IMAGE_CDN}/category/${oldImage}`}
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
  );
}
