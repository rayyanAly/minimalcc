import type { BoxProps } from '@mui/material/Box';
import type { IJobCandidate } from 'src/types/job';

import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Pagination from '@mui/material/Pagination';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';

import { Iconify } from 'src/components/iconify';
import { ICategory, ICategoryColor, ICategorySize } from 'src/types/category';
import { ROUTE } from 'src/global-config';
import { RouterLink } from 'src/routes/components';
import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

type Props = BoxProps & {
  colors?: ICategoryColor[];
  type?: string;
  sizes?: ICategorySize[];
  subCategory?: ICategory[];

};

export function JobDetailsCandidates({
  colors,
  sx,
  sizes,
  subCategory,
  type = 'colors',
  ...other
}: Props) {
  return (
    <>
      <Box
        sx={[
          {
            gap: 3,
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(3, 1fr)' },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...other}
      >
        {type === 'subcategory' && (
          <>
            {subCategory?.map((item) => (
              <Card
                key={item.id}
                sx={{
                  p: 3,
                  gap: 2,
                  display: 'flex',
                }}
              >
                <IconButton
                  sx={{ position: 'absolute', top: 8, right: 8 }}
                  component={RouterLink}
                  href={paths.dashboard.category.edit(`${item?.id}`)}
                >
                  <Iconify icon="solar:pen-bold" />
                </IconButton>

                <Avatar
                  alt={item.name}
                  src={`${ROUTE.IMAGE_CDN}/${item.image}`}
                  sx={{ width: 48, height: 48 }}
                />

                <Stack spacing={2}>
                  <Box style={{ backgroundColor: 'white' }}>
                    <ListItemText
                      primary={item.name}
                      // secondary={color.role}

                      slotProps={{
                        secondary: {
                          sx: { mt: 0.5, typography: 'caption', color: 'text.disabled' },
                        },
                      }}
                    />
                  </Box>
                </Stack>
              </Card>
            ))}
          </>
        )}
        {type === 'colors' && (
          <>
            {colors?.map((color, idx) => (
              <Card
                key={idx}
                sx={{
                  p: 3,
                  gap: 2,
                  display: 'flex',
                  backgroundColor: `${color.name?.toLowerCase()}`,
                }}
              >
                {/* <IconButton sx={{ position: 'absolute', top: 8, right: 8 }}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton> */}

                {/* <Avatar alt={color.name} src={color.avatarUrl} sx={{ width: 48, height: 48 }} /> */}

                <Stack spacing={2}>
                  <Box style={{ backgroundColor: 'white' }}>
                    <ListItemText
                      primary={color.name}
                      // secondary={color.role}

                      slotProps={{
                        secondary: {
                          sx: { mt: 0.5, typography: 'caption', color: 'text.disabled' },
                        },
                      }}
                    />
                  </Box>

                  {/* <Box sx={{ gap: 1, display: 'flex' }}>
                <IconButton
                  size="small"
                  color="error"
                  sx={[
                    (theme) => ({
                      borderRadius: 1,
                      bgcolor: varAlpha(theme.vars.palette.error.mainChannel, 0.08),
                      '&:hover': { bgcolor: varAlpha(theme.vars.palette.error.mainChannel, 0.16) },
                    }),
                  ]}
                >
                  <Iconify width={18} icon="solar:phone-bold" />
                </IconButton>

                <IconButton
                  size="small"
                  color="info"
                  sx={[
                    (theme) => ({
                      borderRadius: 1,
                      bgcolor: varAlpha(theme.vars.palette.info.mainChannel, 0.08),
                      '&:hover': { bgcolor: varAlpha(theme.vars.palette.info.mainChannel, 0.16) },
                    }),
                  ]}
                >
                  <Iconify width={18} icon="solar:chat-round-dots-bold" />
                </IconButton>

                <IconButton
                  size="small"
                  color="primary"
                  sx={[
                    (theme) => ({
                      borderRadius: 1,
                      bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
                      '&:hover': {
                        bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
                      },
                    }),
                  ]}
                >
                  <Iconify width={18} icon="solar:letter-bold" />
                </IconButton>

                <Tooltip title="Download CV">
                  <IconButton
                    size="small"
                    color="secondary"
                    sx={[
                      (theme) => ({
                        borderRadius: 1,
                        bgcolor: varAlpha(theme.vars.palette.secondary.mainChannel, 0.08),
                        '&:hover': {
                          bgcolor: varAlpha(theme.vars.palette.secondary.mainChannel, 0.16),
                        },
                      }),
                    ]}
                  >
                    <Iconify width={18} icon="eva:cloud-download-fill" />
                  </IconButton>
                </Tooltip>
              </Box> */}
                </Stack>
              </Card>
            ))}
          </>
        )}
        {type === 'size' && (
          <>
            {sizes?.map((item, idx) => (
              <Card
                key={idx}
                sx={{
                  p: 3,
                  gap: 2,
                  display: 'flex',
                }}
              >
                <Stack spacing={2}>
                  <Box style={{ backgroundColor: 'white' }}>
                    <ListItemText
                      primary={item.name}
                      // secondary={color.role}

                      slotProps={{
                        secondary: {
                          sx: { mt: 0.5, typography: 'caption', color: 'text.disabled' },
                        },
                      }}
                    />
                  </Box>
                </Stack>
              </Card>
            ))}
          </>
        )}
      </Box>

      {/* <Pagination count={10} sx={{ mt: { xs: 5, md: 8 }, mx: 'auto' }} /> */}
    </>
  );
}
