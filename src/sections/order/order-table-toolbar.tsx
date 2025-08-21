import type { IOrderTableFilters } from 'src/types/order';
import type { IDatePickerControl } from 'src/types/common';
import type { UseSetStateReturn } from 'minimal-shared/hooks';

import { useCallback, useState, useEffect } from 'react';
import { usePopover } from 'minimal-shared/hooks';
import { useDispatch } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { listOrders } from 'src/redux/actions/OrderActions';
import { useDebounce } from 'src/hooks/use-debounce';

import Box from '@mui/material/Box';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { formHelperTextClasses } from '@mui/material/FormHelperText';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'; // ⬅️ add this

// ----------------------------------------------------------------------

type Props = {
  dateError?: boolean;
  onResetPage?: () => void;
  filters: UseSetStateReturn<IOrderTableFilters>;
};

export function OrderTableToolbar({ filters, onResetPage = () => { }, dateError }: Props) {
  const menuActions = usePopover();
  const dispatch = useDispatch<AppDispatch>();

  const { state: currentFilters, setState: updateFilters } = filters;
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>();
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>();

  // Debounced search value
  const debouncedSearch = useDebounce(currentFilters.name, 500);

  useEffect(() => {
    if (debouncedSearch !== undefined) {
      dispatch(listOrders({ search: debouncedSearch }));
    }
  }, [debouncedSearch, dispatch]);

  const handleFilterName = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onResetPage();
      updateFilters({ name: event.target.value });
    },
    [onResetPage, updateFilters]
  );

  dayjs.extend(utc);

  const handleFilterStartDate = useCallback(
    (value: IDatePickerControl) => {
      onResetPage();
      const local = value ? value.startOf('day') : null;
      setStartDate(local);
      updateFilters({ startDate: local }); // store local Dayjs
    },
    [onResetPage, updateFilters]
  );

  const handleFilterEndDate = useCallback(
    (value: IDatePickerControl) => {
      onResetPage();
      const local = value ? value.endOf('day') : null;
      setEndDate(local);
      updateFilters({ endDate: local }); // store local Dayjs
    },
    [onResetPage, updateFilters]
  );

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <MenuItem onClick={() => menuActions.onClose()}>
          <Iconify icon="solar:printer-minimalistic-bold" />
          Print
        </MenuItem>

        <MenuItem onClick={() => menuActions.onClose()}>
          <Iconify icon="solar:import-bold" />
          Import
        </MenuItem>

        <MenuItem onClick={() => menuActions.onClose()}>
          <Iconify icon="solar:export-bold" />
          Export
        </MenuItem>
      </MenuList>
    </CustomPopover>
  );

  return (
    <>
      <Box
        sx={{
          p: 2.5,
          gap: 2,
          display: 'flex',
          pr: { xs: 2.5, md: 1 },
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'flex-end', md: 'center' },
        }}
      >
        <DatePicker
          label="Start date"
          value={currentFilters.startDate}
          onChange={handleFilterStartDate}
          slotProps={{ textField: { fullWidth: true } }}
          sx={{ maxWidth: { md: 200 } }}
        />

        <DatePicker
          label="End date"
          value={currentFilters.endDate}
          onChange={handleFilterEndDate}
          slotProps={{
            textField: {
              fullWidth: true,
              error: dateError,
              helperText: dateError ? 'End date must be later than start date' : null,
            },
          }}
          sx={{
            maxWidth: { md: 200 },
            [`& .${formHelperTextClasses.root}`]: {
              position: { md: 'absolute' },
              bottom: { md: -40 },
            },
          }}
        />

        <Box
          sx={{
            gap: 2,
            width: 1,
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <TextField
            fullWidth
            value={currentFilters.name}
            onChange={handleFilterName}
            placeholder="Search customer or order number..."
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          <IconButton onClick={menuActions.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </Box>
      </Box>

      {renderMenuActions()}
    </>
  );
}
