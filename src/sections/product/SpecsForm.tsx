import React, { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Card,
  CardHeader,
  Collapse,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Iconify } from 'src/components/iconify';
import { useBoolean } from 'minimal-shared/hooks';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { toast } from 'src/components/snackbar';
import axiosInstance from 'src/lib/axios';

const SpecSchema = z.object({
  formType: z.string().default('specsForm'),
});
type Spec = { title: string; description: string };
type SpecsValues = z.infer<typeof SpecSchema>;

interface SpecsFormProps {
  edit?: boolean;
}

const SpecsForm: React.FC<SpecsFormProps> = ({ edit }) => {
  const createProductData = useSelector((s: RootState) => s.createProduct);
  const productData = useSelector((s: RootState) => s.productDetail);
  const { product } = edit ? productData : createProductData;
  const userLogin = useSelector((s: RootState) => s.userLogin);
  const { userInfo } = userLogin;
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);

  const openSpecs = useBoolean(false);
  const openWeights = useBoolean(false);

  const methods = useForm<SpecsValues>({
    mode: 'all',
    resolver: zodResolver(SpecSchema),
    defaultValues: { formType: 'specsForm' },
  });

  const handleSave = async (items: Spec[], lang: 'en' | 'ar', section: 'weights' | 'specs') => {
    if (!product?.id) return;
    setLoading(true);
    const url = `/api/products/${product.id}/${lang}/${section}`;
    const payload = section === 'weights' ? { weights: items } : { specifications: items };

    try {
      const { data } = await axiosInstance.patch(url, JSON.stringify(payload), {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo?.token}`,
        },
      });
      if (data.success) {
        toast.success(
          `${section === 'weights' ? 'Weights' : 'Specs'} (${lang.toUpperCase()}) updated!`
        );
      } else {
        toast.error(data.messages.join(', '));
      }
    } catch {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const renderSection = (
    openCtrl: ReturnType<typeof useBoolean>,
    section: 'weights' | 'specs',
    title: string,
    subheader: string
  ) => (
    <Card>
      <CardHeader
        title={title}
        subheader={subheader}
        action={
          <IconButton onClick={openCtrl.onToggle}>
            <Iconify
              icon={openCtrl.value ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'}
            />
          </IconButton>
        }
        sx={{ mb: 3 }}
      />
      <Collapse in={openCtrl.value}>
        <Divider />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          {/* English */}
          <Box flex={1}>
            <SpecsTable
              label="English"
              placeholderTitle="Title…"
              placeholderDescription="Description…"
              initialItems={
                section === 'weights'
                  ? (product?.weightDimension as Spec[]) || []
                  : (product?.specifications as Spec[]) || []
              }
              onSave={(items) => handleSave(items, 'en', section)}
              disabled={!product?.id}
            />
          </Box>
          {/* Arabic */}
          <Box flex={1}>
            <SpecsTable
              label="Arabic"
              placeholderTitle="عنوان…"
              placeholderDescription="وصف…"
              initialItems={
                section === 'weights'
                  ? (product?.weightDimensionAr as Spec[]) || []
                  : (product?.specificationsAr as Spec[]) || []
              }
              onSave={(items) => handleSave(items, 'ar', section)}
              disabled={!product?.id}
            />
          </Box>
        </Stack>
        <Divider />
      </Collapse>
    </Card>
  );

  return (
    <form>
      <Stack spacing={{ xs: 3, md: 5 }}>
        {renderSection(openSpecs, 'specs', 'Product Specs', 'Write something nice')}
        {renderSection(openWeights, 'weights', 'Weights & Dimensions', 'Enter weight & size')}
      </Stack>
    </form>
  );
};

export default SpecsForm;

interface SpecsTableProps {
  label: string;
  placeholderTitle?: string;
  placeholderDescription?: string;
  initialItems?: Spec[];
  onSave: (items: Spec[]) => void;
  disabled?: boolean;
}

const SpecsTable: React.FC<SpecsTableProps> = ({
  label,
  placeholderTitle = 'Title…',
  placeholderDescription = 'Description…',
  initialItems = [],
  onSave,
  disabled = false,
}) => {
  const [items, setItems] = useState<Spec[]>(initialItems);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  // reset when initialItems change (e.g. on edit load)
  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const handleAdd = () => {
    if (!title.trim() || !desc.trim()) return;
    setItems((cur) => [...cur, { title: title.trim(), description: desc.trim() }]);
    setTitle('');
    setDesc('');
  };

  return (
    <Box p={2}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>
              <strong>Title {label}</strong>
            </TableCell>
            <TableCell>
              <strong>Description {label}</strong>
            </TableCell>
            <TableCell>
              <strong>Actions</strong>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>
              <TextField
                fullWidth
                size="small"
                placeholder={placeholderTitle}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={disabled}
              />
            </TableCell>
            <TableCell>
              <TextField
                fullWidth
                size="small"
                placeholder={placeholderDescription}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                disabled={disabled}
              />
            </TableCell>
            <TableCell>
              <Button variant="contained" size="small" onClick={handleAdd} disabled={disabled}>
                ADD
              </Button>
            </TableCell>
          </TableRow>
          {items.map((it, i) => (
            <TableRow key={i}>
              <TableCell>
                {editingIndex === i ? (
                  <TextField
                    fullWidth
                    size="small"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    disabled={disabled}
                  />
                ) : (
                  it.title
                )}
              </TableCell>
              <TableCell>
                {editingIndex === i ? (
                  <TextField
                    fullWidth
                    size="small"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    disabled={disabled}
                  />
                ) : (
                  it.description
                )}
              </TableCell>
              <TableCell>
                {editingIndex === i ? (
                  <>
                    <Button
                      size="small"
                      color="primary"
                      onClick={() => {
                        const updated = [...items];
                        updated[i] = { title: editTitle, description: editDesc };
                        setItems(updated);
                        setEditingIndex(null);
                      }}
                      disabled={disabled}
                    >
                      Save
                    </Button>
                    <Button
                      size="small"
                      onClick={() => setEditingIndex(null)}
                      disabled={disabled}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      size="small"
                      onClick={() => {
                        setEditingIndex(i);
                        setEditTitle(it.title);
                        setEditDesc(it.description);
                      }}
                      disabled={disabled}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => setItems((cur) => cur.filter((_, idx) => idx !== i))}
                      disabled={disabled}
                    >
                      Delete
                    </Button>
                  </>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Stack direction="row" justifyContent="flex-end" mt={2}>
        <Button variant="contained" onClick={() => onSave(items)} disabled={disabled}>
          SAVE
        </Button>
      </Stack>
    </Box >
  );
};
