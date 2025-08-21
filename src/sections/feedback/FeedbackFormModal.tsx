import { useState } from 'react';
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
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { createFeedback, listFeedbacks } from 'src/redux/actions/FeedbackActions';
import { toast } from 'src/components/snackbar';

type Props = {
    open: boolean;
    onClose: () => void;
    page: number;
    pageSize: number;
};

export function FeedbackFormModal({ open, onClose, page, pageSize }: Props) {
    const dispatch = useDispatch<AppDispatch>();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        userName: '',
        userEmail: '',
        content: '',
        rate: '',
        isAccepted: false,
    });

    const handleChange = (field: string) => (event: any) => {
        setFormData({
            ...formData,
            [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value,
        });
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            await dispatch(createFeedback(formData));
            toast.success('Feedback created!');
            setFormData({ userName: '', userEmail: '', content: '', rate: '', isAccepted: false });
            await dispatch(listFeedbacks(page, pageSize));
            onClose();
        } catch (error) {
            toast.error('Failed to create feedback');
        } finally {
            setLoading(false);
        }
    };

    return (

        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Create Feedback</DialogTitle>
            <DialogContent>
                <Box sx={{ mt: 2 }}>
                    <Stack spacing={3}>
                        <TextField
                            fullWidth
                            label="User Name"
                            value={formData.userName}
                            onChange={handleChange('userName')}
                        />
                        <TextField
                            fullWidth
                            label="Email"
                            type="email"
                            value={formData.userEmail}
                            onChange={handleChange('userEmail')}
                        />
                        <TextField
                            fullWidth
                            label="Content"
                            multiline
                            minRows={3}
                            value={formData.content}
                            onChange={handleChange('content')}
                        />
                        <TextField
                            fullWidth
                            label="Rating"
                            type="number"
                            value={formData.rate}
                            onChange={handleChange('rate')}
                        />
                        {/* <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.isAccepted}
                                    onChange={handleChange('isAccepted')}
                                />
                            }
                            label="Accepted"
                        /> */}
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
                    Create
                </Button>
            </DialogActions>
        </Dialog>
    );
} 