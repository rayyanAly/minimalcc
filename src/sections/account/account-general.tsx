import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isValidPhoneNumber } from 'react-phone-number-input/input';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { fData } from 'src/utils/format-number';

import { toast } from 'src/components/snackbar';
import { Form, Field, schemaHelper } from 'src/components/hook-form';

import { useMockedUser } from 'src/auth/hooks';
import { useDispatch, useSelector } from 'react-redux';
import { Divider, LinearProgress, MenuItem } from '@mui/material';
import { AppDispatch } from 'src/redux/store';
import { updateUserProfile, addUser, updateUser, updateUserPermissions } from 'src/redux/actions/AccountActions';
import { useState } from 'react';
import React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';

// ----------------------------------------------------------------------

export type UpdateUserSchemaType = zod.infer<typeof UpdateUserSchema>;

export const UpdateUserSchema = zod.object({
  name: zod.string().min(1, { message: 'Name is required!' }),
  email: zod
    .string()
    .min(1, { message: 'Email is required!' })
    .email({ message: 'Email must be a valid email address!' }),
  role: zod.string(),
  password: zod.string().optional(), // Only required for add
});

// ----------------------------------------------------------------------

export function AccountGeneral() {
  const dispatch = useDispatch<AppDispatch>();
  const userLogin = useSelector((state: any) => state.userLogin);
  const { userInfo } = userLogin;
  const userDetailState = useSelector((state: any) => state.userDetailState);
  const { userDetails } = userDetailState;
  const [mode, setMode] = useState<'edit' | 'add'>(userInfo?.role === 'suadmin' ? 'edit' : 'edit');
  const [role, setRole] = useState(userInfo?.role || 'user');
  const isSuAdmin = userInfo?.role === 'suadmin';
  // Permissions state for editing
  const [permissions, setPermissions] = useState<any>(userDetails?.permissions || {});
  // Update permissions when userDetails changes
  React.useEffect(() => {
    setPermissions(userDetails?.permissions || {});
  }, [userDetails]);
  const roleOptions = [
    { value: 'suadmin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    // { value: 'user', label: 'User' },
  ];
  const currentUser: UpdateUserSchemaType = {
    name: userInfo?.name,
    email: userInfo?.email,
    role: userInfo?.role,
    password: '',
  };
  const defaultValues: UpdateUserSchemaType = {
    name: '',
    email: '',
    role: 'user',
    password: '',
  };
  const methods = useForm<UpdateUserSchemaType>({
    mode: 'all',
    resolver: zodResolver(UpdateUserSchema),
    defaultValues: mode === 'edit' ? currentUser : defaultValues,
    values: mode === 'edit' ? currentUser : undefined,
  });
  const {
    handleSubmit,
    formState: { isSubmitting },
    reset,
    watch,
  } = methods;
  const onSubmit = handleSubmit(async (data) => {
    try {
      if (mode === 'edit') {
        console.log("Updaintg user ==> ", { ...data, id: userInfo?.id })
        await dispatch(updateUser({ ...data, id: userInfo?.id }));
        toast.success('Update success!');
      } else if (mode === 'add' && isSuAdmin) {
        await dispatch(addUser({
          name: data.name,
          email: data.email,
          password: data.password || '',
          role: data.role as 'admin' | 'suadmin' | 'user',
          permissions,
        }));
        reset();
        toast.success('User created successfully!');
      }
    } catch (error) {
      console.error(error);
    }
  });
  const handlePermissionChange = (group: string, action: string, value: boolean) => {
    setPermissions((prev: any) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [action]: value,
      },
    }));
  };
  const handleSavePermissions = async () => {

    // return console.log("in handle save permission ==>", permissions)
    if (!userDetails?._id) return;
    await dispatch(updateUserPermissions(userDetails._id, permissions));
    toast.success('Permissions updated!');
  };
  // For dropdown menu state
  const [chipMenu, setChipMenu] = useState<{ anchorEl: null | HTMLElement; group: string; action: string } | null>(null);
  const handleChipClick = (event: React.MouseEvent<HTMLElement>, group: string, action: string) => {
    setChipMenu({ anchorEl: event.currentTarget, group, action });
  };
  const handleMenuClose = () => {
    setChipMenu(null);
  };
  const handleMenuSelect = (value: boolean) => {
    if (chipMenu) {
      handlePermissionChange(chipMenu.group, chipMenu.action, value);
      setChipMenu(null);
    }
  };
  return (
    <>
      {userInfo ? (
        <>

          {isSuAdmin && (
            <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
              <Button
                variant={mode === 'edit' ? 'contained' : 'outlined'}
                onClick={() => {
                  setMode('edit');
                  reset(currentUser);
                }}
              >
                Edit My Profile
              </Button>
              <Button
                variant={mode === 'add' ? 'contained' : 'outlined'}
                onClick={() => {
                  setMode('add');
                  reset(defaultValues);
                }}
              >
                Add New User
              </Button>
            </Stack>
          )}
          <Form methods={methods} onSubmit={onSubmit}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 8 }}>
                <Card sx={{ p: 3 }}>
                  <Box
                    sx={{
                      rowGap: 3,
                      columnGap: 2,
                      display: 'grid',
                      gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)' },
                    }}
                  >
                    <Field.Text name="name" label="Name" />
                    <Field.Text name="email" label="Email address" />
                    <Field.Select
                      name="role"
                      label="Role"
                      defaultValue={mode === 'edit' ? userInfo?.role : 'user'}
                      disabled={mode === 'edit' && userInfo?.role === 'admin'}
                    >
                      {roleOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Field.Select>
                    {/* Show password field only for add user (suadmin) */}
                    {mode === 'add' && isSuAdmin && (
                      <Field.Text name="password" label="Password" type="password" />
                    )}
                  </Box>
                  <Stack spacing={3} sx={{ mt: 3, alignItems: 'flex-end' }}>
                    <Button type="submit" variant="contained" loading={isSubmitting}>
                      {mode === 'edit' ? 'Save changes' : 'Create user'}
                    </Button>
                  </Stack>
                </Card>
              </Grid>
            </Grid>
          </Form>
          {/* Permissions Table for suadmin and add mode */}
          {isSuAdmin && mode === 'add' && (
            <Card sx={{ mb: 3, p: 3, mt: 5 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>User Permissions</Typography>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Resource</TableCell>
                      <TableCell>View</TableCell>
                      <TableCell>Create</TableCell>
                      <TableCell>Edit</TableCell>
                      <TableCell>Delete</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(permissions).map(([group, actions]: [string, any]) => (
                      <TableRow key={group}>
                        <TableCell>{group.charAt(0).toUpperCase() + group.slice(1)}</TableCell>
                        {['view', 'create', 'edit', 'delete'].map((action) => {
                          const value = actions[action];
                          const label = value ? 'Allow' : 'Deny';
                          const color = value ? 'success' : 'error';
                          return (
                            <TableCell key={action}>
                              <Chip
                                label={label}
                                color={color}
                                onClick={e => handleChipClick(e, group, action)}
                                sx={{ cursor: 'pointer', fontWeight: 600 }}
                              />
                              {chipMenu && chipMenu.group === group && chipMenu.action === action && (
                                <Menu
                                  anchorEl={chipMenu.anchorEl}
                                  open={Boolean(chipMenu.anchorEl)}
                                  onClose={handleMenuClose}
                                >
                                  <MenuItem
                                    selected={value === true}
                                    onClick={() => handleMenuSelect(true)}
                                    sx={{ color: 'success.main', fontWeight: value === true ? 700 : 400 }}
                                  >
                                    Allow
                                  </MenuItem>
                                  <MenuItem
                                    selected={value === false}
                                    onClick={() => handleMenuSelect(false)}
                                    sx={{ color: 'error.main', fontWeight: value === false ? 700 : 400 }}
                                  >
                                    Deny
                                  </MenuItem>
                                </Menu>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          )}
        </>
      ) : (
        <Typography>You are not authorized to view this page.</Typography>
      )}
    </>
  );
}
