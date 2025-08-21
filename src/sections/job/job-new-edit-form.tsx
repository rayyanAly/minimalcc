import type { IJobItem } from 'src/types/job';

import { z as zod } from 'zod';
import { useBoolean } from 'minimal-shared/hooks';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Collapse from '@mui/material/Collapse';
import ButtonBase from '@mui/material/ButtonBase';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import {
  _roles,
  JOB_SKILL_OPTIONS,
  JOB_BENEFIT_OPTIONS,
  JOB_EXPERIENCE_OPTIONS,
  JOB_EMPLOYMENT_TYPE_OPTIONS,
  JOB_WORKING_SCHEDULE_OPTIONS,
} from 'src/_mock';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field, schemaHelper } from 'src/components/hook-form';
import { ICategory } from 'src/types/category';
import { useDispatch, useSelector } from 'react-redux';
import { MenuItem } from '@mui/material';
import { ListSubheader } from '@mui/material';
import { fData } from 'src/utils/format-number';
import { useCallback, useEffect, useState } from 'react';
import { watch } from 'fs';
import CategoryImageInput from './view/CategoryImageInput';
import { AppDispatch, RootState } from 'src/redux/store';
import {
  createCategory,
  updateCategory,
  uploadCategoryImage,
  getCategoryDetails,
  patchCategoryPublished,
  listCategories,
} from 'src/redux/actions/CategoryActions';
import {
  CATEGORY_CREATE_RESET,
  CATEGORY_DETAILS_RESET,
  CATEGORY_IMAGE_UPLOAD_RESET,
  CATEGORY_LIST_RESET,
} from 'src/redux/constants/productCategoryConstants';
import { ROUTE } from 'src/global-config';
import AccessDenied from 'src/components/AccessDenied';

// ----------------------------------------------------------------------

export type NewJobSchemaType = zod.infer<typeof NewJobSchema>;

export const NewJobSchema = zod.object({
  // category schema
  name: zod.string().min(1, { message: 'Name is required!' }),
  nameAr: zod.string(),
  priority: zod.number().default(1),
  parentCategoryId: zod.string().nullable(),
  title: zod.string().min(1, { message: 'Title is required!' }),
  titleAr: zod.string(),
  description: zod.string(),
  descriptionAr: zod.string(),
  image: zod.string().optional(),
  metaTitle: zod.string(),
  metaTitleAr: zod.string(),
  metaDescription: zod.string(),
  metaKeywords: zod.array(zod.string()).default([]),
  metaKeywordsAr: zod.array(zod.string()).default([]),
  dataStructure: zod.any().optional().default({}),
  dataStructureAr: zod.any().optional().default({}),
  sizes: zod.array(zod.any()).default([]),
  colors: zod.array(zod.any()).default([]),
  published: zod.boolean().default(true)
});

// ----------------------------------------------------------------------

type Props = {
  id?: string;
};

export function JobNewEditForm({ id }: Props) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [oldImage, setOldImage] = useState<string | undefined>(undefined);
  const dispatch = useDispatch<AppDispatch>();
  const [imageLoading, setLoading] = useState<boolean>(false);
  const userLogin = useSelector((state: any) => state.userLogin);

  const { userInfo } = userLogin;
  const openDetails = useBoolean(true);
  const openProperties = useBoolean(true);

  const { loading, error, categoryListData } = useSelector(
    (state: RootState) => state.categoryList
  );
  const categories: ICategory[] = categoryListData?.categories ?? [];
  const metaData = categoryListData?.metaData ?? {
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    pageSize: 10,
  };

  const createCategoryData = useSelector((state: any) => state.createCategory);
  const { loading: createLoading, error: createError, category, success } = createCategoryData;
  const uploadCategoryImageData = useSelector((state: any) => state.categoryImage);
  const {
    loading: uploadLoading,
    error: uploadError,
    category: uploadedData,
  } = uploadCategoryImageData;
  const categoryDetailData = useSelector((state: any) => state.categoryDetail);
  const { category: currentCategory, loading: detailLoading } = categoryDetailData;
  const defaultValues: NewJobSchemaType = {
    name: '',
    nameAr: '',
    priority: 1,
    parentCategoryId: null,
    title: '',
    titleAr: '',
    description: '',
    descriptionAr: '',
    image: '',
    metaTitle: '',
    metaTitleAr: '',
    metaDescription: '',
    metaKeywords: [],
    metaKeywordsAr: [],
    dataStructure: '',
    dataStructureAr: '',
    sizes: [],
    colors: [],
    published: true
  };
  const initialValues: NewJobSchemaType = currentCategory
    ? {
      name: currentCategory.name ?? '',
      nameAr: currentCategory.arName ?? '',
      priority: currentCategory.priority ?? 1,
      parentCategoryId: currentCategory.parentCategoryId ?? null,
      title: currentCategory.title ?? '',
      titleAr: currentCategory.titleAr ?? '',
      description: currentCategory.description ?? '',
      descriptionAr: currentCategory.descriptionAr ?? '',
      image: currentCategory.image ?? '',
      metaTitle: currentCategory.metaTitle ?? '',
      metaTitleAr: currentCategory.metaTitleAr ?? '',
      metaDescription: currentCategory.metaDescription ?? '',
      metaKeywords: Array.isArray(currentCategory.metaKeywords) ? currentCategory.metaKeywords : (typeof currentCategory.metaKeywords === 'string' && currentCategory.metaKeywords ? [currentCategory.metaKeywords] : []),
      metaKeywordsAr: Array.isArray(currentCategory.metaKeywordsAr) ? currentCategory.metaKeywordsAr : (typeof currentCategory.metaKeywordsAr === 'string' && currentCategory.metaKeywordsAr ? [currentCategory.metaKeywordsAr] : []),
      dataStructure: typeof currentCategory.dataStructure === 'string' ? currentCategory.dataStructure : (currentCategory.dataStructure ? JSON.stringify(currentCategory.dataStructure) : ''),
      dataStructureAr: typeof currentCategory.dataStructureAr === 'string' ? currentCategory.dataStructureAr : (currentCategory.dataStructureAr ? JSON.stringify(currentCategory.dataStructureAr) : ''),
      colors: Array.isArray(currentCategory.colors) ? currentCategory.colors : [],
      sizes: Array.isArray(currentCategory.sizes) ? currentCategory.sizes : [],
      published: currentCategory?.published ?? true
    }
    : defaultValues;

  const methods = useForm<NewJobSchemaType>({
    mode: 'all',
    // resolver: zodResolver(NewJobSchema),
    defaultValues,
    values: initialValues,
  });

  // Clear previous category detail state on mount
  useEffect(() => {
    dispatch({ type: CATEGORY_DETAILS_RESET });
    dispatch({ type: CATEGORY_LIST_RESET });
    dispatch(listCategories({ parentCategory: true }))

    if (id) {
      dispatch(getCategoryDetails(Number(id)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, id]);

  // When category detail is loaded, populate the form fields (including image)
  useEffect(() => {
    if (id && currentCategory && currentCategory.id === Number(id)) {
      const populatedValues: NewJobSchemaType = {
        name: currentCategory.name ?? '',
        nameAr: currentCategory.arName ?? '',
        priority: currentCategory.priority ?? 1,
        parentCategoryId: currentCategory.parentCategoryId ?? null,
        title: currentCategory.title ?? '',
        titleAr: currentCategory.titleAr ?? '',
        description: currentCategory.description ?? '',
        descriptionAr: currentCategory.descriptionAr ?? '',
        image: currentCategory.image ?? '',
        metaTitle: currentCategory.metaTitle ?? '',
        metaTitleAr: currentCategory.metaTitleAr ?? '',
        metaDescription: currentCategory.metaDescription ?? '',
        metaKeywords: Array.isArray(currentCategory.metaKeywords) ? currentCategory.metaKeywords : (typeof currentCategory.metaKeywords === 'string' && currentCategory.metaKeywords ? [currentCategory.metaKeywords] : []),
        metaKeywordsAr: Array.isArray(currentCategory.metaKeywordsAr) ? currentCategory.metaKeywordsAr : (typeof currentCategory.metaKeywordsAr === 'string' && currentCategory.metaKeywordsAr ? [currentCategory.metaKeywordsAr] : []),
        dataStructure: typeof currentCategory.dataStructure === 'string' ? currentCategory.dataStructure : (currentCategory.dataStructure ? JSON.stringify(currentCategory.dataStructure) : ''),
        dataStructureAr: typeof currentCategory.dataStructureAr === 'string' ? currentCategory.dataStructureAr : (currentCategory.dataStructureAr ? JSON.stringify(currentCategory.dataStructureAr) : ''),
        colors: Array.isArray(currentCategory.colors) ? currentCategory.colors : [],
        sizes: Array.isArray(currentCategory.sizes) ? currentCategory.sizes : [],
        published: currentCategory?.published ?? true
      };
      methods.reset(populatedValues);
      setFile(null); // Reset file input, image will be shown from populatedValues.image
      setOldImage(currentCategory.image ?? undefined); // Set the old image from redux
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, currentCategory, methods.reset]);

  // After we successfully create the category...
  useEffect(() => {
    if (success) {
      if (file && category?.id) {
        // kick off the image‐upload
        dispatch(uploadCategoryImage(category.id, file));
      } else {
        // no file, just finish up
        toast.success(currentCategory?.id ? 'Update success!' : 'Create success!');
        dispatch({ type: CATEGORY_IMAGE_UPLOAD_RESET });
        router.push(paths.dashboard.category.root);
      }
    }
  }, [success, file, dispatch, category, currentCategory, router]);

  // Once the image‐upload finishes (or fails)…
  useEffect(() => {
    if (uploadError) {
      toast.error('Error uploading image');
    } else if (!uploadLoading && uploadedData && file) {
      toast.success('Image uploaded successfully');

      router.push(paths.dashboard.category.root);
    }
  }, [uploadLoading, uploadError, uploadedData, file, router]);

  const {
    reset,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = methods;

  const values = watch();

  const handleChangeFile = (file: File | null) => {
    setFile(file);
    if (!file) {
      // If file is removed, show the old image from redux
      setOldImage(currentCategory?.image ?? undefined);
    } else {
      // If a new file is selected, hide the old image
      setOldImage(undefined);
    }
    methods.setValue('image', file ? file.name : (currentCategory?.image ?? ''));
  };

  const onSubmit = handleSubmit(async (data) => {
    try {
      console.log("On submit is pressed")
      const { sizes, colors, ...rest } = data;

      // 2) Normalize parentCategoryId & image
      const parentCategoryId = data.parentCategoryId ?? null;
      const imageName = file ? file.name : data.image;

      // 3) Build your payload without sizes, colors or Size
      const payload = {
        ...rest,
        parentCategoryId,
        image: imageName,
      };

      if (currentCategory?.id) {
        console.log('Updateing vtegpry ==================>', data.sizes, data.colors);
        const fixedPayload = {
          ...payload,
          parentCategoryId: payload.parentCategoryId !== null ? Number(payload.parentCategoryId) : null,
        };


        dispatch(updateCategory(currentCategory?.id, payload, data.sizes, data.colors));
      } else {
        console.log('creation vtegpry ==================>');

        const fixedPayload = {
          ...payload,
          parentCategoryId: payload.parentCategoryId !== null ? Number(payload.parentCategoryId) : null,
        };

        dispatch(createCategory(fixedPayload));

        // dispatch(updateCategory(currentCategory?.id, object));
      }

      if (createError) {
        toast.error('Error Creating category.');
        router.back();
        return;
      }

      if (category) {
        toast.success(currentCategory?.id ? 'Update success!' : 'Create success!');
      }
      reset();
      // router.push(paths.dashboard.category.root);
      console.info('DATA', { payload });
    } catch (error) {
      console.error(error);
    }
  });

  const renderCollapseButton = (value: boolean, onToggle: () => void) => (
    <IconButton onClick={onToggle}>
      <Iconify icon={value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'} />
    </IconButton>
  );

  const renderDetails = () => (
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
          <Stack spacing={1}>
            <Typography variant="subtitle2">Name</Typography>
            <Field.Text name="name" placeholder="Ex: Pans ..." />
          </Stack>

          <Stack spacing={1}>
            <Typography variant="subtitle2">Arabic Name</Typography>
            <Field.Text name="nameAr" placeholder="Ex: Pans ..." />
          </Stack>
        </Stack>
        <Stack spacing={3} sx={{ p: 3 }}>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Priority</Typography>
            <Field.NumberInput name="priority" />
          </Stack>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Parent Category</Typography>
            <Field.Select name="parentCategoryId">
              {categories.map((option: any) => (
                option.subcategories && option.subcategories.length > 0 ? (
                  [
                    <MenuItem key={option.id} value={option.id.toString()}>
                      {option.name}
                    </MenuItem>,
                    <ListSubheader key={`subheader-${option.id}`}>Subcategories of {option.name}</ListSubheader>,
                    ...option.subcategories.map((sub: any) => (
                      <MenuItem key={sub.id} value={sub.id.toString()} sx={{ pl: 4 }}>
                        {sub.name}
                      </MenuItem>
                    ))
                  ]
                ) : (
                  <MenuItem key={option.id} value={option.id.toString()}>
                    {option.name}
                  </MenuItem>
                )
              ))}
            </Field.Select>
          </Stack>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Image</Typography>
            <CategoryImageInput
              key={'categoryImage'}
              categoryId={currentCategory?.id}
              initialImage={currentCategory?.image}
              onImageChange={(img) => methods.setValue('image', img || '')}
            />
          </Stack>
          {currentCategory?.id && (
            <>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Size</Typography>
                <Field.Autocomplete
                  multiple
                  freeSolo
                  name="sizes"
                  placeholder="+ Size"
                  disableCloseOnSelect
                  options={['16 cm', '20 cm'].map((option) => option)}
                  getOptionLabel={(opt) =>
                    // `opt` can be either a string (freeSolo) or one of your sizeOptions
                    typeof opt === 'string' ? opt : opt.name
                  }
                  isOptionEqualToValue={(option, value) =>
                    typeof value === 'string' ? option.name === value : option.name === value.name
                  }
                  renderOption={(props, opt) => {
                    return (
                      <li {...props} key={typeof opt === 'string' ? opt : opt.name}>
                        {typeof opt === 'string' ? opt : opt.name}
                      </li>
                    );
                  }}
                  renderTags={(tagValues, getTagProps) =>
                    tagValues.map((v, idx) => {
                      const label = typeof v === 'string' ? v : v.name;
                      return (
                        <Chip
                          {...getTagProps({ index: idx })}
                          key={label}
                          label={label}
                          size="small"
                          color="info"
                          variant="soft"
                        />
                      );
                    })
                  }
                />
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Colors</Typography>
                <Field.Autocomplete
                  multiple
                  freeSolo
                  name="colors"
                  placeholder="+ Colors"
                  disableCloseOnSelect
                  options={['Red', 'Green', 'Blue'].map((option) => option)}
                  getOptionLabel={(opt) =>
                    // `opt` can be either a string (freeSolo) or one of your sizeOptions
                    typeof opt === 'string' ? opt : opt.name
                  }
                  isOptionEqualToValue={(option, value) =>
                    typeof value === 'string' ? option.name === value : option.name === value.name
                  }
                  renderOption={(props, opt) => (
                    <li {...props} key={typeof opt === 'string' ? opt : opt.id}>
                      {typeof opt === 'string' ? opt : opt.name}
                    </li>
                  )}
                  renderTags={(tagValues, getTagProps) =>
                    tagValues.map((v, idx) => {
                      const label = typeof v === 'string' ? v : v.name;
                      return (
                        <Chip
                          {...getTagProps({ index: idx })}
                          key={label}
                          label={label}
                          size="small"
                          color="info"
                          variant="soft"
                        />
                      );
                    })
                  }
                />
              </Stack>
            </>
          )}
        </Stack>
        <Stack spacing={3} sx={{ p: 3 }}>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Title</Typography>
            <Field.Text name="title" placeholder="Ex: Pans ..." />
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Arabic Title</Typography>
            <Field.Text name="titleAr" placeholder="Ex: Pans ..." />
          </Stack>
          <Stack spacing={1.5}>
            <Stack spacing={1}>
              <Typography variant="subtitle2"> Description</Typography>
              <Field.Text multiline name="description" placeholder="Ex: Pans ..." />
            </Stack>
            <Stack spacing={1}>
              <Typography variant="subtitle2">Arabic Description</Typography>
              <Field.Text multiline name="descriptionAr" placeholder="Ex: Pans ..." />
            </Stack>
          </Stack>
        </Stack>
      </Collapse>
    </Card>
  );

  const renderProperties = () => (
    <Card>
      <CardHeader
        title="Seo Details"
        subheader="Additional Details for SEO"
        action={renderCollapseButton(openProperties.value, openProperties.onToggle)}
        sx={{ mb: 3 }}
      />

      <Collapse in={openProperties.value}>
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
        </Stack>
      </Collapse>
    </Card>
  );

  const renderActions = () => (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
      <Controller
        name="published"
        control={control}
        render={({ field }) => (
          <FormControlLabel
            label="Publish"
            control={
              <Switch
                checked={field.value}
                onChange={(_, checked) => {
                  field.onChange(checked);
                  if (currentCategory?.id) {
                    dispatch(patchCategoryPublished(currentCategory.id, checked));
                  }
                }}
                slotProps={{ input: { id: 'publish-switch' } }}
              />
            }
            sx={{ flexGrow: 1, pl: 3 }}
          />
        )}
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        loading={createLoading || uploadLoading}
        sx={{ ml: 2 }}
      >
        {!currentCategory?.id ? 'Create Category' : 'Save changes'}
      </Button>
    </Box>
  );

  return (
    <>

      {!userInfo?.permissions?.categories?.create ? <AccessDenied /> : <>

        <Form methods={methods} onSubmit={onSubmit}>
          <Stack spacing={{ xs: 3, md: 5 }} sx={{ mx: 'auto', maxWidth: { xs: 720, xl: 880 } }}>
            {renderDetails()}
            {renderProperties()}
            {renderActions()}
          </Stack>
        </Form>
      </>}
    </>

  );
}
