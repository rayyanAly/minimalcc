// src/sections/blog/form/post-new-edit-form.tsx
'use client';

import type { IPostItem } from 'src/types/blog';

import { useCallback, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { z as zod } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDispatch, useSelector } from 'react-redux';
import { createPost, updatePost } from 'src/redux/actions/postActions';
import type { AppDispatch, RootState } from 'src/redux/store';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field, schemaHelper } from 'src/components/hook-form';
import { PostDetailsPreview } from './post-details-preview';
import TagsCreateForm from './tags-create-form';
import AccessDenied from 'src/components/AccessDenied';

type TagObject = {
  id: number;
  name: string;
  nameAr?: string;
};

export const NewPostSchema = zod.object({
  title: zod.string().min(1, { message: 'Title is required!' }),
  titleAr: zod.string().min(1, { message: 'Arabic Title is required!' }),
  author: zod.string().optional(),
  // description: zod.string().min(1, { message: 'Description is required!' }),
  // descriptionAr: zod.string().min(1, { message: 'Arabic Description is required!' }),
  content: schemaHelper.editor().min(100, { message: 'Content must be at least 100 characters' }),
  contentAr: schemaHelper
    .editor()
    .min(100, { message: 'Arabic Content must be at least 100 characters' }),
  coverUrl: schemaHelper.file().nullable(),
  mainImageAlt: zod.string().min(1, { message: 'Image alt text is required!' }),
  tags: zod
    .array(
      zod.object({
        id: zod.number(),
        name: zod.string(),
        nameAr: zod.string().optional(),
      })
    )
    .min(1, { message: 'At least one tag is required!' }),
  metaKeywords: zod.string().array().min(1, { message: 'At least one meta keyword is required!' }),
  metaKeywordsAr: zod
    .string()
    .array()
    .min(1, { message: 'At least one Arabic meta keyword is required!' }),
  metaTitle: zod.string().optional(),
  metaTitleAr: zod.string().optional(),
  metaDescription: zod.string().optional(),
  metaDescriptionAr: zod.string().optional(),
  badge: zod.string().optional(),
  productId: zod.number().optional(),
  dataStructure: zod.string().optional(),
  dataStructureAr: zod.string().optional(),
  isPublished: zod.boolean().default(false),
  slug: zod.string().min(1, { message: 'Slug is required!' }),
});

export type NewPostSchemaType = zod.infer<typeof NewPostSchema>;

type Props = {
  currentPost?: any;
};

// Utility to convert a string to a slug
function convertToSlug(str: string) {
  return str
    .toLowerCase()
    .replace(/[^\w\u0600-\u06FF ]+/g, '') // allow Arabic
    .replace(/ +/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function PostNewEditForm({ }: Props) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const postDetailData = useSelector((state: any) => state.postDetail);

  const { post: currentPost, loading, error } = postDetailData;

  const showPreview = useBoolean();
  const openDetails = useBoolean(true);
  const openProperties = useBoolean(true);
  const openTags = useBoolean(false);
  const userLogin = useSelector((state: any) => state.userLogin);

  const { userInfo } = userLogin;
  const defaultValues: NewPostSchemaType = {
    title: '',
    titleAr: '',
    author: '',
    // description: '',
    // descriptionAr: '',
    content: '',
    contentAr: '',
    coverUrl: null,
    mainImageAlt: '',
    tags: [],
    metaKeywords: [],
    metaKeywordsAr: [],
    metaTitle: '',
    metaTitleAr: '',
    metaDescription: '',
    metaDescriptionAr: '',
    badge: '',
    productId: undefined,
    dataStructure: '',
    dataStructureAr: '',
    isPublished: false,
    slug: '',
  };

  const methods = useForm<NewPostSchemaType>({
    mode: 'all',
    resolver: zodResolver(NewPostSchema),
    defaultValues,
    values: currentPost
      ? {
        title: currentPost.title,
        titleAr: currentPost.titleAr || '',
        author: currentPost.author || '',
        // description: currentPost.description,
        // descriptionAr: currentPost.descriptionAr || '',
        content: currentPost.content,
        contentAr: currentPost.contentAr || '',
        coverUrl: currentPost.mainImageUrl || null,
        mainImageAlt: currentPost.mainImageAlt || '',
        tags:
          (currentPost.tags as TagObject[])?.map((t) => ({
            id: t.id,
            name: t.name,
            nameAr: t.nameAr,
          })) || [],
        metaKeywords: (currentPost.metaKeywords as string[]) || [],
        metaKeywordsAr: (currentPost.metaKeywordsAr as string[]) || [],
        metaTitle: currentPost.metaTitle || '',
        metaTitleAr: currentPost.metaTitleAr || '',
        metaDescription: currentPost.metaDescription || '',
        metaDescriptionAr: currentPost.metaDescriptionAr || '',
        badge: currentPost.badge || '',
        productId: currentPost.productId || undefined,
        dataStructure: currentPost.dataStructure || '',
        dataStructureAr: currentPost.dataStructureAr || '',
        isPublished: currentPost.isPublished,
        slug: currentPost.slug || '',
      }
      : undefined,
  });

  const {
    tags: reduxTags = [],
    metaData,
    loading: tagsLoading,
    error: tagsError,
  } = useSelector((state: RootState) => state.tagsList);

  const {
    reset,
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = methods;

  const values = watch();

  const handleRemoveFile = useCallback(() => {
    setValue('coverUrl', null);
  }, [setValue]);

  const renderCollapseButton = (value: boolean, onToggle: () => void) => (
    <IconButton onClick={onToggle}>
      <Iconify icon={value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

  const onSubmit = handleSubmit(async (data) => {
    try {
      console.log('In handle submit data ==>', data.slug);

      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('titleAr', data.titleAr);
      formData.append('author', data.author || '');
      // formData.append('description', data.description);
      // formData.append('descriptionAr', data.descriptionAr);
      if (data.content !== undefined) {
        formData.append('content', data.content);
      }
      if (data.contentAr !== undefined) {
        formData.append('contentAr', data.contentAr);
      }
      formData.append('slug', data.slug || convertToSlug(data.title));


      // ❗ The backend expects the file field named "image"
      if (data.coverUrl instanceof File) {
        formData.append('image', data.coverUrl);
      }

      formData.append('mainImageAlt', data.mainImageAlt);

      // Turn tags into an array of IDs (strings) before JSON-stringifying
      const tagIds = Array.isArray(data.tags) ? data.tags.map((t) => String(t.id)) : [];
      formData.append('tags', JSON.stringify(tagIds));

      formData.append('metaKeywords', JSON.stringify(Array.isArray(data.metaKeywords) ? data.metaKeywords : []));
      formData.append('metaKeywordsAr', JSON.stringify(Array.isArray(data.metaKeywordsAr) ? data.metaKeywordsAr : []));

      formData.append('metaTitle', data.metaTitle || '');
      formData.append('metaTitleAr', data.metaTitleAr || '');
      formData.append('metaDescription', data.metaDescription || '');
      formData.append('metaDescriptionAr', data.metaDescriptionAr || '');

      formData.append('badge', data.badge || '');
      if (data.productId !== undefined) {
        formData.append('productId', String(data.productId));
      }

      formData.append('dataStructure', String(data.dataStructure) || '');
      formData.append('dataStructureAr', String(data.dataStructureAr) || '');
      formData.append('isPublished', String(data.isPublished));

      if (currentPost) {
        // If editing, you could call
        await dispatch(updatePost(currentPost.id, formData))
        toast.success('Post updated successfully!');
      } else {
        await dispatch(createPost(formData));
        toast.success('Post created successfully!');
        reset();
      }

      showPreview.onFalse();
      // router.push('/dashboard/post/');
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong');
    }
  });

  // Auto-generate slug from title (only on create)
  useEffect(() => {
    if (!currentPost) {
      const subscription = methods.watch((value, { name: changedField }) => {
        if (changedField === 'title' && value.title) {
          methods.setValue('slug', convertToSlug(value.title));
        }
      });
      return () => subscription.unsubscribe();
    }
  }, [currentPost, methods]);

  const renderTagsCreateForm = () => (
    <Card sx={{ mb: 3, p: { xs: 2, md: 3 } }}>
      <CardHeader
        title="Tags"
        subheader="Post Tags"
        action={renderCollapseButton(openTags.value, openTags.onToggle)}
        sx={{ mb: 3 }}
      />
      <Collapse in={openTags.value}>
        <Divider />
        <Stack spacing={3} sx={{ p: 2 }}>
          <TagsCreateForm />
        </Stack>
      </Collapse>
    </Card>
  );

  const renderDetails = () => (
    <Card sx={{ mb: 3, p: { xs: 2, md: 3 } }}>
      <CardHeader
        title="Details"
        subheader="Title, description, content, and cover image"
        action={renderCollapseButton(openDetails.value, openDetails.onToggle)}
        sx={{ mb: 3 }}
      />
      <Collapse in={openDetails.value}>
        <Divider />
        <Stack spacing={3} sx={{ p: 2 }}>
          <Field.Text name="title" label="Title (English)" />
          <Field.Text name="titleAr" label="Title (Arabic)" />
          <Field.Text name="author" label="Author (Optional)" />
          <Field.Text name="slug" label="Slug" helperText="Auto-generated from title, but you can edit it." />

          {/* <Field.Text name="description" label="Description (English)" multiline rows={2} />
          <Field.Text name="descriptionAr" label="Description (Arabic)" multiline rows={2} /> */}

          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Content (English)</Typography>
            <Field.Editor name="content" sx={{ maxHeight: 480 }} />
          </Stack>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Content (Arabic)</Typography>
            <Field.Editor name="contentAr" sx={{ maxHeight: 480 }} />
          </Stack>

          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Cover Image</Typography>
            <Field.Upload name="coverUrl" maxSize={3145728} onDelete={handleRemoveFile} />
          </Stack>

          <Field.Text name="mainImageAlt" label="Image Alt Text" />
        </Stack>
      </Collapse>
    </Card>
  );

  const renderProperties = () => (
    <Card sx={{ mb: 3, p: { xs: 2, md: 3 } }}>
      <CardHeader
        title="Properties"
        subheader="Tags, metadata, badge, data structure, publish status"
        action={renderCollapseButton(openProperties.value, openProperties.onToggle)}
        sx={{ mb: 3 }}
      />
      <Collapse in={openProperties.value}>
        <Divider />
        <Stack spacing={3} sx={{ p: 2 }}>
          {/* ▼ Tags: array of TagObject */}
          <Controller
            name="tags"
            control={methods.control}
            render={({ field }) => (
              <Autocomplete
                multiple
                options={reduxTags as TagObject[]}
                getOptionLabel={(option) => option.name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                value={field.value || []}
                onChange={(_, newValue) => field.onChange(newValue)}
                renderTags={(selected, getTagProps) =>
                  (Array.isArray(selected) ? selected : []).map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option.id}
                      label={option.name}
                      size="small"
                      color="info"
                      variant="soft"
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Tags"
                    placeholder="Select tags"
                    helperText={tagsError}
                  />
                )}
                loading={tagsLoading}
              />
            )}
          />

          {/* Meta Keywords */}
          <Field.Autocomplete
            name="metaKeywords"
            label="Meta Keywords (English)"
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
              (Array.isArray(selected) ? selected : []).map((option, index) => (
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
          />
          <Field.Autocomplete
            name="metaKeywordsAr"
            label="Meta Keywords (Arabic)"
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
              (Array.isArray(selected) ? selected : []).map((option, index) => (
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
          />

          {/* Meta Title & Description */}
          <Field.Text name="metaTitle" label="Meta Title (English)" />
          <Field.Text name="metaTitleAr" label="Meta Title (Arabic)" />

          <Field.Text
            name="metaDescription"
            label="Meta Description (English)"
            multiline
            rows={2}
          />
          <Field.Text
            name="metaDescriptionAr"
            label="Meta Description (Arabic)"
            multiline
            rows={2}
          />

          {/* Badge */}
          <Field.Text name="badge" label="Badge (Optional)" />

          {/* Data Structure (JSON) */}
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Data Structure (English JSON)</Typography>
            <Field.Text name="dataStructure" sx={{ maxHeight: 240 }} />
          </Stack>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Data Structure (Arabic JSON)</Typography>
            <Field.Text name="dataStructureAr" sx={{ maxHeight: 240 }} />
          </Stack>

          {/* Publish switch */}
          <Controller
            name="isPublished"
            control={methods.control}
            render={({ field }) => (
              <FormControlLabel
                label="Publish"
                control={<Switch {...field} checked={field.value} />}
              />
            )}
          />
        </Stack>
      </Collapse>
    </Card>
  );

  const renderActions = () => (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      <Button color="inherit" variant="outlined" size="large" onClick={showPreview.onTrue}>
        Preview
      </Button>

      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={isSubmitting || loading}
        sx={{ ml: 2 }}
      >
        {currentPost ? 'Save Changes' : 'Create Post'}
      </Button>
    </Box>
  );

  return (
    <>
      {!userInfo?.permissions?.posts?.create ? <AccessDenied /> : <>
        <Stack spacing={5} sx={{ mx: 'auto', maxWidth: { xs: 720, xl: 880 } }}>
          {renderTagsCreateForm()}
          <Form methods={methods} onSubmit={onSubmit}>
            {renderDetails()}
            {renderProperties()}
            {renderActions()}

            <PostDetailsPreview
              isValid={isValid}
              onSubmit={onSubmit}
              title={values.title}
              open={showPreview.value}
              content={values.content}
              onClose={showPreview.onFalse}
              coverUrl={values.coverUrl}
              isSubmitting={isSubmitting || loading}
              description={values.titleAr}
            />
          </Form>
        </Stack>
      </>}

    </>
  );
}
