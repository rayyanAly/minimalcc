// src/components/CategorySearch.tsx

'use client';

import type { Theme, SxProps } from '@mui/material/styles';
import type { ICategory } from 'src/types/category';

import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useDebounce } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback, useMemo } from 'react';

import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Link, { linkClasses } from '@mui/material/Link';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import Autocomplete, { autocompleteClasses } from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';

import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';
import { SearchNotFound } from 'src/components/search-not-found';

import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from 'src/redux/store';
import { listCategories } from 'src/redux/actions/CategoryActions';

type Props = {
  sx?: SxProps<Theme>;
  redirectPath: (id: string) => string;
};

export function CategorySearch({ redirectPath, sx }: Props) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { loading, error, categoryListData } = useSelector((state: RootState) => state.categoryList);
  const categories = categoryListData?.categories ?? [];

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    // Fetch categories with search
    dispatch(listCategories({ pageSize: 10, page: 1, search: debouncedQuery })); // Refresh the list
  }, [dispatch, debouncedQuery]);

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setShowResults(true);
  }, []);

  const handleSelect = useCallback((category: ICategory) => {
    setShowResults(false);
    setSearchQuery(category.name);
    router.push(redirectPath(category.id.toString()));
  }, [redirectPath, router]);

  return (
    <Box sx={[{ width: { xs: 1, sm: 260 }, position: 'relative' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <TextField
        fullWidth
        placeholder="Search categories..."
        value={searchQuery}
        onChange={handleInputChange}
        onFocus={() => setShowResults(true)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Iconify icon="eva:search-fill" sx={{ ml: 1, color: 'text.disabled' }} />
            </InputAdornment>
          ),
          endAdornment: loading ? <CircularProgress size={18} color="inherit" sx={{ mr: 1 }} /> : null,
        }}
      />
      {/* {showResults && searchQuery && (
        <Box sx={{ position: 'absolute', zIndex: 10, width: 1, bgcolor: 'background.paper', boxShadow: 3, borderRadius: 1, mt: 1, maxHeight: 300, overflowY: 'auto' }}>
          {loading ? (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          ) : categories.length === 0 ? (
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                <SearchNotFound query={debouncedQuery} />
              </Typography>
            </Box>
          ) : (
            <List>
              {categories.map((category) => (
                <ListItem key={category.id} disablePadding>
                  <ListItemButton onClick={() => handleSelect(category)}>
                    <Typography variant="body2">{category.name}</Typography>
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      )} */}
    </Box>
  );
}

// ----------------------------------------------------------------------

function useSearchData(searchQuery: string, categories: ICategory[]) {
  const [searchResults, setSearchResults] = useState<ICategory[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const fetchSearchResults = useCallback(async () => {
    setSearchLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      const q = searchQuery.toLowerCase();
      const results = categories.filter(
        (cat) => cat.name.toLowerCase().includes(q) || (cat.title ?? '').toLowerCase().includes(q)
      );
      setSearchResults(results);
    } catch (error) {
      console.error(error);
    } finally {
      setSearchLoading(false);
    }
  }, [searchQuery, categories]);

  useEffect(() => {
    if (searchQuery) {
      fetchSearchResults();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, fetchSearchResults]);

  return { searchResults, searchLoading };
}
