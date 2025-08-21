import { useState, useRef } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Stack,
    FormControlLabel,
    Switch,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    Typography,
    IconButton,
    Avatar,
    Paper,
    LinearProgress,
    Card,
    CardContent,
    CardActions,
} from '@mui/material';
import { PhotoCamera, Delete, CloudUpload } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { createCoupon, listCoupons } from 'src/redux/actions/CouponActions';
import { toast } from 'src/components/snackbar';
import { useSnackbar } from 'notistack';

type Props = {
    open: boolean;
    onClose: () => void;
};

export function CouponFormModal({ open, onClose }: Props) {
    const dispatch = useDispatch<AppDispatch>();
    const { enqueueSnackbar } = useSnackbar();
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        code: '',
        couponUser: '',
        discountPercent: '',
        expiryDate: '',
        device: ['mobile', 'website'],
        status: true,
    });

    const handleChange = (field: string) => (event: any) => {
        setFormData({
            ...formData,
            [field]: event.target.value,
        });
    };

    const handleDeviceChange = (event: any) => {
        setFormData({
            ...formData,
            device: event.target.value,
        });
    };

    const handleImageSelect = () => {
        fileInputRef.current?.click();
    };

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // Validate file type
            const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                enqueueSnackbar('Please select a valid image file (JPEG, PNG, GIF, WebP)', {
                    variant: 'error'
                });
                return;
            }

            // Validate file size (max 5MB)
            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                enqueueSnackbar('Image size should be less than 5MB', { variant: 'error' });
                return;
            }

            setImageFile(file);

            // Create preview
            const reader = new FileReader();
            reader.onload = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageRemove = () => {
        setImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);

            if (!imageFile) {
                toast.error('Image is Required');
                throw Error('Image is required')

            }

            // Prepare data with image file for backend processing
            const submitData = {
                ...formData,
                imageFile: imageFile, // Include the actual file object
            };

            await dispatch(createCoupon(submitData));

            // Reset form
            setFormData({
                code: '',
                couponUser: '',
                discountPercent: '',
                expiryDate: '',
                device: ['mobile', 'website'],
                status: true,
            });

            // Reset image state
            handleImageRemove();

            await dispatch(listCoupons(10, 1));
        } catch (error) {
            enqueueSnackbar('Failed to create coupon', { variant: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Create New Coupon</DialogTitle>
            <DialogContent>
                <Box sx={{ mt: 2 }}>
                    <Stack spacing={3}>
                        <TextField
                            fullWidth
                            label="Coupon Code"
                            value={formData.code}
                            onChange={handleChange('code')}
                        />

                        <TextField
                            fullWidth
                            label="Coupon User"
                            value={formData.couponUser}
                            onChange={handleChange('couponUser')}
                        />

                        <TextField
                            fullWidth
                            label="Discount Percent"
                            type="number"
                            value={formData.discountPercent}
                            onChange={handleChange('discountPercent')}
                        />

                        <TextField
                            fullWidth
                            label="Expiry Date"
                            type="date"
                            value={formData.expiryDate}
                            onChange={handleChange('expiryDate')}
                            InputLabelProps={{ shrink: true }}
                        />

                        {/* Material UI Image Upload Container */}
                        <Card variant="outlined">
                            <CardContent sx={{ textAlign: 'center', py: 3 }}>
                                <Typography variant="subtitle2" gutterBottom>
                                    Coupon Image
                                </Typography>

                                {!imagePreview ? (
                                    <Box>
                                        <Avatar
                                            sx={{
                                                width: 80,
                                                height: 80,
                                                mx: 'auto',
                                                mb: 2,
                                                bgcolor: 'primary.light',
                                            }}
                                        >
                                            <CloudUpload sx={{ fontSize: 40 }} />
                                        </Avatar>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            Upload your coupon image
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            JPEG, PNG, GIF, WebP (Max 5MB)
                                        </Typography>
                                    </Box>
                                ) : (
                                    <Box>
                                        <Avatar
                                            src={imagePreview}
                                            sx={{
                                                width: 120,
                                                height: 120,
                                                mx: 'auto',
                                                mb: 2,
                                            }}
                                            variant="rounded"
                                        />
                                        <Typography variant="body2" color="text.secondary">
                                            {imageFile?.name}
                                        </Typography>
                                    </Box>
                                )}
                            </CardContent>

                            <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
                                {!imagePreview ? (
                                    <Button
                                        variant="outlined"
                                        startIcon={<PhotoCamera />}
                                        onClick={handleImageSelect}
                                        disabled={loading}
                                    >
                                        Choose Image
                                    </Button>
                                ) : (
                                    <Stack direction="row" spacing={1}>
                                        <Button
                                            variant="outlined"
                                            startIcon={<PhotoCamera />}
                                            onClick={handleImageSelect}
                                            disabled={loading}
                                            size="small"
                                        >
                                            Change
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            startIcon={<Delete />}
                                            onClick={handleImageRemove}
                                            disabled={loading}
                                            size="small"
                                        >
                                            Remove
                                        </Button>
                                    </Stack>
                                )}
                            </CardActions>
                        </Card>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            style={{ display: 'none' }}
                        />

                        <FormControl fullWidth>
                            <InputLabel>Device</InputLabel>
                            <Select
                                multiple
                                value={formData.device}
                                onChange={handleDeviceChange}
                                renderValue={(selected) => (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value) => (
                                            <Chip key={value} label={value} />
                                        ))}
                                    </Box>
                                )}
                            >
                                <MenuItem value="mobile">Mobile</MenuItem>
                                <MenuItem value="website">Website</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.checked })}
                                />
                            }
                            label="Active"
                        />
                    </Stack>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {loading ? 'Creating...' : 'Create'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
