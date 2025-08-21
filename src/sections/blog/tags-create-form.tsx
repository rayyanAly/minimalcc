// src/sections/blog/form/tags-create-form.tsx
'use client';

import React, { useEffect, useState } from 'react';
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
  TextField,
  CircularProgress,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useBoolean } from 'minimal-shared/hooks';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from 'src/redux/store';
import { toast } from 'src/components/snackbar';
import { Form, Field, schemaHelper } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { createTag, listTags, updateTag, deleteTag, getTagById } from 'src/redux/actions/tagsActions';
import { ROUTE } from 'src/global-config';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

// ----------------------
// 1) Define Zod schema for Tag creation (matches backend validator exactly)
// ----------------------
const TagSchema = z.object({
  name: z.string().min(1, { message: 'Name is required' }),
  nameAr: z.string().optional(),
  title: z.string().min(1, { message: 'Title is required' }),
  titleAr: z.string().optional(),
  metaTitle: z.string().optional(),
  metaTitleAr: z.string().optional(),
  metaDescription: z.string().optional(),
  metaDescriptionAr: z.string().optional(),
  metaKeywords: z.string().array().min(1, { message: 'At least one keyword required' }),
  metaKeywordsAr: z.string().array().min(1, { message: 'At least one Arabic keyword required' }),
  file: schemaHelper.file({ message: 'Image is required!' }).optional(),
  imageAlt: z.string().min(1, { message: 'Image alt text is required' }),
});
type TagValues = z.infer<typeof TagSchema>;

// ----------------------
// 2) Main component
// ----------------------
export default function TagsCreateForm() {
  const dispatch = useDispatch<AppDispatch>();

  // 2.1) Pull tag list from Redux
  const {
    tags: reduxTags = [],
    metaData,
    loading: tagsLoading,
    error: tagsError,
  } = useSelector((state: RootState) => state.tagsList);

  // 2.2) Pull tag creation state
  const {
    loading: createLoading,
    success: createSuccess,
    tag: createdTag,
    error: createError,
  } = useSelector((state: RootState) => state.createTags);

  // 2.3) Control the “collapse” of the creation form
  const openForm = useBoolean(true);

  // 2.4) Set up React Hook Form for Tag creation
  const methods = useForm<TagValues>({
    mode: 'all',
    resolver: zodResolver(TagSchema),
    defaultValues: {
      name: '',
      nameAr: '',
      title: '',
      titleAr: '',
      metaTitle: '',
      metaTitleAr: '',
      metaDescription: '',
      metaDescriptionAr: '',
      metaKeywords: [],
      metaKeywordsAr: [],
      file: null,
      imageAlt: '',
    },
  });
  const {
    reset,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = methods;

  // 2.5) On mount, fetch tags
  useEffect(() => {
    dispatch(listTags({ page: 1, limit: 100, search: '' }));
  }, [createSuccess]);

  // 2.6) If creation succeeded or failed, show toast & reset form
  useEffect(() => {
    if (createSuccess) {
      toast.success('Tag created successfully');
      reset();
    }
    if (createError) {
      toast.error(createError);
    }
  }, [createSuccess, createError, reset]);

  // 2.7) Submit handler: build FormData and dispatch createTag
  const onSubmit = handleSubmit(async (data) => {
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('nameAr', data.nameAr || '');
      formData.append('title', data.title);
      formData.append('titleAr', data.titleAr || '');
      formData.append('metaTitle', data.metaTitle || '');
      formData.append('metaTitleAr', data.metaTitleAr || '');
      formData.append('metaDescription', data.metaDescription || '');
      formData.append('metaDescriptionAr', data.metaDescriptionAr || '');
      formData.append('metaKeywords', JSON.stringify(data.metaKeywords));
      formData.append('metaKeywordsAr', JSON.stringify(data.metaKeywordsAr));
      // “file” is required
      if (data.file instanceof File) {
        formData.append('image', data.file);
      }
      formData.append('imageAlt', data.imageAlt);

      await dispatch(createTag(formData));
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to create tag');
    }
  });

  // 2.8) Collapse button
  const renderCollapseButton = (value: boolean, onToggle: () => void) => (
    <IconButton onClick={onToggle}>
      <Iconify icon={value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

  // ----------------------
  // 3) Render “Create Tag” form
  // ----------------------
  const renderCreateForm = () => (
    <Box sx={{ p: 3 }}>
      <Form methods={methods} onSubmit={onSubmit}>
        <Stack spacing={3}>
          {/* Name */}
          <Stack spacing={1}>
            <Typography variant="subtitle2">Name (English)</Typography>
            <Field.Text name="name" placeholder="Ex: react" />
          </Stack>

          <Stack spacing={1}>
            <Typography variant="subtitle2">Name (Arabic)</Typography>
            <Field.Text name="nameAr" placeholder="مثال: ريأكت" />
          </Stack>

          {/* Title */}
          <Stack spacing={1}>
            <Typography variant="subtitle2">Title (English)</Typography>
            <Field.Text name="title" placeholder="Ex: React Framework" />
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Title (Arabic)</Typography>
            <Field.Text name="titleAr" placeholder="مثال: إطار ريأكت" />
          </Stack>

          {/* Meta Title / Meta Description */}
          <Stack spacing={1}>
            <Typography variant="subtitle2">Meta Title (English)</Typography>
            <Field.Text name="metaTitle" placeholder="Ex: React - JS library" />
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Meta Title (Arabic)</Typography>
            <Field.Text name="metaTitleAr" placeholder="مثال: ريأكت - مكتبة جافا سكريبت" />
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Meta Description (English)</Typography>
            <Field.Text
              name="metaDescription"
              placeholder="Brief description..."
              multiline
              rows={2}
            />
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Meta Description (Arabic)</Typography>
            <Field.Text name="metaDescriptionAr" placeholder="وصف مختصر..." multiline rows={2} />
          </Stack>

          {/* Meta Keywords */}
          <Stack spacing={1}>
            <Typography variant="subtitle2">Meta Keywords (English)</Typography>
            <Field.Autocomplete
              name="metaKeywords"
              placeholder="+ Keywords"
              multiple
              freeSolo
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
                    color="warning"
                    variant="soft"
                  />
                ))
              }
              loading={tagsLoading}
            />
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Meta Keywords (Arabic)</Typography>
            <Field.Autocomplete
              name="metaKeywordsAr"
              placeholder="+ Keywords"
              multiple
              freeSolo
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
                    color="warning"
                    variant="soft"
                  />
                ))
              }
              loading={tagsLoading}
            />
          </Stack>

          {/* File Upload */}
          <Stack spacing={1}>
            <Typography variant="subtitle2">Tag Image</Typography>
            <Field.Upload name="file" maxSize={3145728} sx={{ width: 240 }} />
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Image Alt Text</Typography>
            <Field.Text name="imageAlt" placeholder="Ex: React logo" />
          </Stack>

          {/* Submit Button */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting || createLoading}
            >
              {createLoading ? <CircularProgress size={18} color="inherit" /> : 'Create Tag'}
            </Button>
          </Box>
        </Stack>
      </Form>
    </Box>
  );

  // Edit dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<string | number | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editValues, setEditValues] = useState<any>(null);
  const [editFile, setEditFile] = useState<File | null>(null);

  // Tag details from Redux
  const { tag: tagDetails, loading: tagDetailsLoading } = useSelector((state: RootState) => state.tagDetails);
  const { loading: updateLoading, success: updateSuccess, error: updateError } = useSelector((state: RootState) => state.updateTag);
  const { loading: deleteLoading, success: deleteSuccess, error: deleteError } = useSelector((state: RootState) => state.deleteTag);

  // Handle Edit button click
  const handleEdit = async (id: string | number) => {
    setEditId(id);
    setEditOpen(true);
    setEditLoading(true);
    await dispatch(getTagById(id));
    setEditLoading(false);
  };

  // When tagDetails changes, set editValues
  useEffect(() => {
    if (tagDetails && editOpen) {
      setEditValues({ ...tagDetails });
    }
  }, [tagDetails, editOpen]);

  // Handle Delete button click
  const handleDelete = async (id: string | number) => {
    if (window.confirm('Are you sure you want to delete this tag?')) {
      await dispatch(deleteTag(id));
      dispatch(listTags({ page: 1, limit: 100, search: '' }));
      toast.success('Tag deleted successfully');
    }
  };

  // Handle edit form change
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, files } = e.target;
    if (type === 'file' && files && files[0]) {
      setEditFile(files[0]);
    } else {
      setEditValues((prev: any) => ({ ...prev, [name]: value }));
    }
  };

  // Handle edit form submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId || !editValues) return;
    let payload: any = editValues;
    // If a new file is selected, use FormData
    if (editFile) {
      const formData = new FormData();
      formData.append('name', editValues.name || '');
      formData.append('nameAr', editValues.nameAr || '');
      formData.append('title', editValues.title || '');
      formData.append('titleAr', editValues.titleAr || '');
      formData.append('metaTitle', editValues.metaTitle || '');
      formData.append('metaTitleAr', editValues.metaTitleAr || '');
      formData.append('metaDescription', editValues.metaDescription || '');
      formData.append('metaDescriptionAr', editValues.metaDescriptionAr || '');
      formData.append('imageAlt', editValues.imageAlt || '');
      // If metaKeywords/metaKeywordsAr are arrays, stringify them
      if (Array.isArray(editValues.metaKeywords)) {
        formData.append('metaKeywords', JSON.stringify(editValues.metaKeywords));
      }
      if (Array.isArray(editValues.metaKeywordsAr)) {
        formData.append('metaKeywordsAr', JSON.stringify(editValues.metaKeywordsAr));
      }
      formData.append('image', editFile);
      payload = formData;
    }
    await dispatch(updateTag(editId, payload));
    setEditOpen(false);
    setEditFile(null);
    dispatch(listTags({ page: 1, limit: 100, search: '' }));
    toast.success('Tag updated successfully');
  };

  // Show toast on update or delete error
  useEffect(() => {
    if (updateError) toast.error(updateError);
    if (deleteError) toast.error(deleteError);
  }, [updateError, deleteError]);

  // ----------------------
  // 4) DataGrid columns for displaying existing tags
  // ----------------------
  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 80 },
    { field: 'name', headerName: 'Name (En)', flex: 1, minWidth: 120 },
    { field: 'nameAr', headerName: 'Name (Ar)', flex: 1, minWidth: 120 },
    { field: 'title', headerName: 'Title (En)', flex: 1, minWidth: 150 },
    { field: 'titleAr', headerName: 'Title (Ar)', flex: 1, minWidth: 150 },
    {
      field: 'imageSrc',
      headerName: 'Image',
      flex: 1,
      minWidth: 150,
      renderCell: (params) =>
        params.value ? (
          <img
            src={`${ROUTE.IMAGE_CDN}/blog/tags/${params.value}`}
            alt={params.row.imageAlt}
            style={{ height: 40, borderRadius: 4 }}
          />
        ) : null,
    },
    { field: 'imageAlt', headerName: 'Image Alt', flex: 1, minWidth: 120 },
    { field: 'metaTitle', headerName: 'Meta Title', flex: 1, minWidth: 150 },
    { field: 'metaTitleAr', headerName: 'Meta Title (Ar)', flex: 1, minWidth: 150 },
    {
      field: 'metaDescription',
      headerName: 'Meta Desc (En)',
      flex: 2,
      minWidth: 200,
      renderCell: (params) =>
        params.value ? (
          <Typography noWrap>{(params.value as string).slice(0, 50) + '…'}</Typography>
        ) : null,
    },
    {
      field: 'metaDescriptionAr',
      headerName: 'Meta Desc (Ar)',
      flex: 2,
      minWidth: 200,
      renderCell: (params) =>
        params.value ? (
          <Typography noWrap>{(params.value as string).slice(0, 50) + '…'}</Typography>
        ) : null,
    },
    {
      field: 'metaKeywords',
      headerName: 'Keywords (En)',
      flex: 1.5,
      minWidth: 180,
      renderCell: (params) =>
        Array.isArray(params.value) ? (
          <Stack direction="row" flexWrap="wrap" spacing={0.5}>
            {(params.value as string[]).map((kw) => (
              <Chip key={kw} label={kw} size="small" variant="soft" />
            ))}
          </Stack>
        ) : null,
    },
    {
      field: 'metaKeywordsAr',
      headerName: 'Keywords (Ar)',
      flex: 1.5,
      minWidth: 180,
      renderCell: (params) =>
        Array.isArray(params.value) ? (
          <Stack direction="row" flexWrap="wrap" spacing={0.5}>
            {(params.value as string[]).map((kw) => (
              <Chip key={kw} label={kw} size="small" variant="soft" />
            ))}
          </Stack>
        ) : null,
    },
    {
      field: 'createdAt',
      headerName: 'Created At',
      flex: 1,
      minWidth: 140,
      renderCell: (params) =>
        params.value ? new Date(params.value as string).toLocaleDateString() : '',
    },
    {
      field: 'actions',
      headerName: 'Actions',
      minWidth: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" variant="outlined" color="primary" onClick={() => handleEdit(params.row.id)}>
            Edit
          </Button>
          <Button size="small" variant="outlined" color="error" onClick={() => handleDelete(params.row.id)}>
            Delete
          </Button>
        </Stack>
      ),
    },
  ];

  // Edit dialog UI
  const renderEditDialog = () => (
    <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Tag</DialogTitle>
      <DialogContent>
        {editLoading || tagDetailsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : editValues ? (
          <form id="edit-tag-form" onSubmit={handleEditSubmit} encType="multipart/form-data">
            <Stack spacing={2} sx={{ mt: 2 }}>
              <TextField
                label="Name (English)"
                name="name"
                value={editValues.name || ''}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Name (Arabic)"
                name="nameAr"
                value={editValues.nameAr || ''}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Title (English)"
                name="title"
                value={editValues.title || ''}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Title (Arabic)"
                name="titleAr"
                value={editValues.titleAr || ''}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Meta Title (English)"
                name="metaTitle"
                value={editValues.metaTitle || ''}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Meta Title (Arabic)"
                name="metaTitleAr"
                value={editValues.metaTitleAr || ''}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Meta Description (English)"
                name="metaDescription"
                value={editValues.metaDescription || ''}
                onChange={handleEditChange}
                fullWidth
                multiline
                rows={2}
              />
              <TextField
                label="Meta Description (Arabic)"
                name="metaDescriptionAr"
                value={editValues.metaDescriptionAr || ''}
                onChange={handleEditChange}
                fullWidth
                multiline
                rows={2}
              />
              <TextField
                label="Image Alt Text"
                name="imageAlt"
                value={editValues.imageAlt || ''}
                onChange={handleEditChange}
                fullWidth
              />
              {/* Show current image */}
              {editValues.imageSrc && (
                <Box>
                  <Typography variant="caption">Current Image:</Typography>
                  <img
                    src={`${ROUTE.IMAGE_CDN}/blog/tags/${editValues.imageSrc}`}
                    alt={editValues.imageAlt}
                    style={{ height: 40, borderRadius: 4, marginTop: 4 }}
                  />
                </Box>
              )}
              {/* File upload for new image */}
              <Button variant="outlined" component="label">
                Upload New Image
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  name="file"
                  onChange={handleEditChange}
                />
              </Button>
              {editFile && (
                <Typography variant="caption" color="primary">
                  Selected: {editFile.name}
                </Typography>
              )}
            </Stack>
          </form>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setEditOpen(false)} color="inherit">
          Cancel
        </Button>
        <Button
          type="submit"
          form="edit-tag-form"
          variant="contained"
          color="primary"
          disabled={updateLoading}
        >
          {updateLoading ? <CircularProgress size={18} color="inherit" /> : 'Update'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  // ----------------------
  // 5) Render component
  // ----------------------
  return (
    <>
      {renderCreateForm()}
      {renderEditDialog()}

      <Card sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Existing Tags
        </Typography>
        <Divider sx={{ mb: 2 }} />
        {tagsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <DataGrid
            rows={reduxTags || []}
            columns={columns}
            editMode="cell"
            // processRowUpdate={processRowUpdate}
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
          //   <DataGrid
          //     autoHeight
          //     rows={reduxTags}
          //     columns={columns}
          //     getRowId={(row) => (row as any).id}
          //     // pageSize={metaData?.count || reduxTags.length}
          //     // rowsPerPageOptions={[10, 20, 50]}
          //     disableSelectionOnClick
          //     sx={{ bgcolor: 'background.paper' }}
          //   />
        )}
        {tagsError && (
          <Typography color="error" sx={{ mt: 2 }}>
            {tagsError}
          </Typography>
        )}
      </Card>
    </>
  );
}
