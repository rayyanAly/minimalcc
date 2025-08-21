'use client';
import type { IUserItem } from 'src/types/user';

import { z as zod } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { isValidPhoneNumber } from 'react-phone-number-input/input';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fData } from 'src/utils/format-number';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Form, Field, schemaHelper } from 'src/components/hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { MenuItem } from '@mui/material';
import { AppDispatch } from 'src/redux/store';
import { register } from 'src/auth/context/jwt/reduxActions/authAction';
import {
  getUserDetails,
  listUsers,
  updateUser,
  updateUserProfile,
  addUser,
  updateUserPermissions,
} from 'src/redux/actions/AccountActions';
import { useEffect, useState } from 'react';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import Snackbar from '@mui/material/Snackbar';
import AccessDenied from 'src/components/AccessDenied';

// ----------------------------------------------------------------------

export type NewUserSchemaType = zod.infer<typeof NewUserSchema>;

export const NewUserSchema = zod.object({
  name: zod.string().min(1, { message: 'Name is required!' }),
  email: zod
    .string()
    .min(1, { message: 'Email is required!' })
    .email({ message: 'Email must be a valid email address!' }),
  role: zod.string(),
  password: zod.string().optional(), // Only required for add
});

// ----------------------------------------------------------------------

export function UserNewEditForm({ id = '' }) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const userLogin = useSelector((state: any) => state.userLogin);
  const { userInfo } = userLogin;
  const user = useSelector((state: any) => state.userDetailState);
  const { userDetails } = user;
  const isSuAdmin = userInfo?.role === 'suadmin';
  const isEdit = Boolean(id);
  const roleOptions = [
    { value: 'suadmin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    // { value: 'user', label: 'User' },
  ];
  let currentUser;
  if (userInfo && (userInfo.id === (id || userDetails?.id))) {
    currentUser = userInfo;
  }
  const defaultValues: NewUserSchemaType = {
    name: isEdit ? userDetails?.name : '',
    email: isEdit ? userDetails?.email : '',
    role: isEdit ? userDetails?.role : '',
    password: '',
  };
  const methods = useForm<NewUserSchemaType>({
    mode: 'onSubmit',
    resolver: zodResolver(NewUserSchema),
    defaultValues,
    values: currentUser,
  });
  const {
    reset,
    watch,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;
  const userPermissionsState = useSelector((state: any) => state.userPermissions);
  const { success: permissionsSuccess } = userPermissionsState;
  // Maintain local permissions state for editing
  const [permissions, setPermissions] = useState<any>(userDetails?.permissions || {});
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  // For dropdown menu state
  const [chipMenu, setChipMenu] = useState<{ anchorEl: null | HTMLElement; group: string; action: string } | null>(null);
  useEffect(() => {
    if (isEdit && userDetails) {
      reset({
        name: userDetails?.name || '',
        email: userDetails?.email || '',
        role: userDetails?.role || '',
        password: '',
      });
      setPermissions(userDetails?.permissions || {});
    } else if (isEdit) {
      dispatch(getUserDetails(id));
    }
  }, [userDetails, reset]);
  // Watch for permission update success
  useEffect(() => {
    if (permissionsSuccess) {
      setSnackbarOpen(true);
      dispatch(getUserDetails(id));
    }
  }, []);
  const values = watch();


  const onSubmit = handleSubmit(async (data) => {
    try {
      if (isEdit && userDetails.id) {
        const payload = {
          ...data,
          id: userDetails.id, // use 'id' instead of '_id'
        };
        dispatch(updateUser(payload));
        toast.success('Update success!');
      } else if (isSuAdmin) {
        // Add user as suadmin
        await dispatch(addUser({
          name: data.name,
          email: data.email,
          password: data.password || '',
          role: data.role as 'admin' | 'suadmin' | 'user',
        }));
        reset();
        toast.success('User created successfully!');
      }
      await dispatch(listUsers());
      router.push(paths.dashboard.user.list);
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
  const handleSavePermissions = async () => {
    if (!userDetails?.id) return;
    await dispatch(updateUserPermissions(userDetails.id, permissions));
    toast.success('User permission Updated successfully!');
  };
  return (
    <>
      {userInfo.role === 'suadmin' ? (
        <>
          <Form methods={methods} onSubmit={onSubmit}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 4 }}>
                {/* <Card sx={{ pt: 10, pb: 5, px: 3 }}> */}
                {/* {currentUser && (
                      <Label color={'warning'} sx={{ position: 'absolute', top: 24, right: 24 }}>
                        {userInfo.role}
                      </Label>
                    )} */}

                {/* <Box sx={{ mb: 5 }}>
                      <Field.UploadAvatar
                        name="avatarUrl"
                        maxSize={3145728}
                        helperText={
                          <Typography
                            variant="caption"
                            sx={{
                              mt: 3,
                              mx: 'auto',
                              display: 'block',
                              textAlign: 'center',
                              color: 'text.disabled',
                            }}
                          >
                            Allowed *.jpeg, *.jpg, *.png, *.gif
                            <br /> max size of {fData(3145728)}
                          </Typography>
                        }
                      />
                    </Box> */}

                {/* {currentUser && (
                    <FormControlLabel
                      labelPlacement="start"
                      control={
                        <Controller
                          name="name"
                          control={control}
                          render={({ field }) => (
                            <Switch
                              {...field}
                              checked={field.value !== 'active'}
                              onChange={(event) =>
                                field.onChange(event.target.checked ? 'banned' : 'active')
                              }
                            />
                          )}
                        />
                      }
                      label={
                        <>
                          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                            Banned
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            Apply disable account
                          </Typography>
                        </>
                      }
                      sx={{
                        mx: 0,
                        mb: 3,
                        width: 1,
                        justifyContent: 'space-between',
                      }}
                    />
                  )} */}

                {/* <Field.Switch
                    name="isVerified"
                    labelPlacement="start"
                    label={
                      <>
                        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                          Email verified
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Disabling this will automatically send the user a verification email
                        </Typography>
                      </>
                    }
                    sx={{ mx: 0, width: 1, justifyContent: 'space-between' }}
                  /> */}

                {/* {currentUser && (
                      <Stack sx={{ mt: 3, alignItems: 'center', justifyContent: 'center' }}>
                        <Button variant="soft" color="error">
                          Delete user
                        </Button>
                      </Stack>
                    )} */}
                {/* </Card> */}
              </Grid>

              <Grid size={{ xs: 12, md: 12 }}>
                <Card sx={{ p: 3 }}>
                  <Box
                    sx={{
                      rowGap: 3,
                      columnGap: 2,
                      display: 'grid',
                      gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)' },
                    }}
                  >
                    <Field.Text name="name" placeholder="Name" />
                    <Field.Text name="email" placeholder="Email" />
                    <Field.Select
                      name="role"
                      placeholder="Role"
                      defaultValue={userInfo?.role}
                      disabled={userInfo?.role === 'admin'}
                    >
                      {roleOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Field.Select>
                    {!isEdit && isSuAdmin && (
                      <Field.Text name="password" label="Password" type="password" />
                    )}
                  </Box>
                  <Stack sx={{ mt: 3, alignItems: 'flex-end' }}>
                    <Button type="submit" variant="contained" loading={isSubmitting}>
                      {isEdit ? 'Update User' : isSuAdmin ? 'Create user' : 'Submit'}
                    </Button>
                  </Stack>
                </Card>
              </Grid>
            </Grid>
          </Form>
          {/* Permissions Table for suadmin and edit mode */}
          {isSuAdmin && isEdit && (
            <Card sx={{ mb: 3, p: 3, mt: 5 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>{`User Permissions for ${userDetails?.name}`}</Typography>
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
                                onClick={e => setChipMenu({ anchorEl: e.currentTarget, group, action })}
                                sx={{ cursor: 'pointer', fontWeight: 600 }}
                              />
                              {chipMenu && chipMenu.group === group && chipMenu.action === action && (
                                <Menu
                                  anchorEl={chipMenu.anchorEl}
                                  open={Boolean(chipMenu.anchorEl)}
                                  onClose={() => setChipMenu(null)}
                                >
                                  <MenuItem
                                    selected={value === true}
                                    onClick={() => { handlePermissionChange(group, action, true); setChipMenu(null); }}
                                    sx={{ color: 'success.main', fontWeight: value === true ? 700 : 400 }}
                                  >
                                    Allow
                                  </MenuItem>
                                  <MenuItem
                                    selected={value === false}
                                    onClick={() => { handlePermissionChange(group, action, false); setChipMenu(null); }}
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
              <Button sx={{ mt: 2 }} variant="contained" onClick={handleSavePermissions}>Save Permissions</Button>
            </Card>
          )}
          <Snackbar
            open={snackbarOpen}
            autoHideDuration={3000}
            onClose={() => setSnackbarOpen(false)}
            message="Permissions updated!"
          />
        </>
      ) : (
        <AccessDenied />
      )}
    </>
  );
}
