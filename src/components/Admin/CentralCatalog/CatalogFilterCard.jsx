import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  FilterAltOutlined,
  RestartAltOutlined,
} from '@mui/icons-material';

const DEFAULT_CATALOG_FILTERS = {
  category: 'ALL',
  stockStatus: 'ALL',
  status: 'ALL',
  sortBy: 'NEWEST',
};

const STOCK_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Stock Levels' },
  { value: 'IN_STOCK', label: 'In Stock (> Threshold)' },
  { value: 'LOW_STOCK', label: 'Low Stock' },
  { value: 'OUT_OF_STOCK', label: 'Out of Stock' },
];

const CATALOG_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active (Published)' },
  { value: 'DRAFT', label: 'Draft' },
];

const SORT_OPTIONS = [
  { value: 'NEWEST', label: 'Newest' },
  { value: 'PRICE_ASC', label: 'Price: Low' },
  { value: 'PRICE_DESC', label: 'Price: High' },
  { value: 'STOCK_DESC', label: 'Highest Stock' },
  { value: 'MOST_ADOPTED', label: 'Most Popular' },
];

const fieldLabelSx = {
  fontSize: '0.78rem',
  fontWeight: 600,
  color: '#334155',
  mb: 0.75,
  lineHeight: 1.25,
};

const getFieldOutlineSx = (theme) => ({
  borderRadius: 1,
  bgcolor: '#FFFFFF',
  fontSize: '0.84rem',
  color: '#0F172A',
  height: 40,
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#CBD5E1',
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: '#94A3B8',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
    borderWidth: '1.5px',
  },
  '&.Mui-focused': {
    boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.14)}`,
  },
});

function CatalogFilterSelect({
  id,
  label,
  value,
  defaultValue,
  placeholder,
  options,
  onChange,
  showPlaceholderWhenDefault = true,
}) {
  const theme = useTheme();
  const hasValue = value !== defaultValue && value !== '' && value !== null && value !== undefined;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <Typography component="label" htmlFor={id} sx={fieldLabelSx}>
        {label}
      </Typography>
      <FormControl fullWidth size="small">
        <Select
          id={id}
          value={value}
          IconComponent={ExpandMoreIcon}
          displayEmpty
          onChange={(event) => onChange(event.target.value)}
          sx={{
            ...getFieldOutlineSx(theme),
            '& .MuiSelect-select': {
              py: 0,
              display: 'flex',
              alignItems: 'center',
              height: '40px',
              boxSizing: 'border-box',
            },
            '& .MuiSelect-icon': {
              color: '#64748B',
              right: '10px',
              ...(hasValue && { display: 'none' }),
            },
          }}
          renderValue={(selected) => {
            if (showPlaceholderWhenDefault && (selected === defaultValue || selected === '' || selected === null)) {
              return (
                <Box component="span" sx={{ color: '#94A3B8' }}>
                  {placeholder}
                </Box>
              );
            }
            const option = options.find((opt) => opt.value === selected);
            return option?.label ?? placeholder;
          }}
          endAdornment={
            hasValue ? (
              <InputAdornment position="end" sx={{ position: 'absolute', right: 6 }}>
                <IconButton
                  size="small"
                  aria-label={`Clear ${label}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onChange(defaultValue);
                  }}
                  sx={{ p: 0.4, color: '#64748B', '&:hover': { color: '#0F172A' } }}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ) : null
          }
        >
          {options.map((option) => (
            <MenuItem
              key={option.value}
              value={option.value}
              sx={{ fontSize: '0.84rem', color: '#0F172A', py: 0.9 }}
            >
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

CatalogFilterSelect.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  defaultValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  placeholder: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onChange: PropTypes.func.isRequired,
  showPlaceholderWhenDefault: PropTypes.bool,
};

/**
 * Filter card for the Central Master Product Catalog page, aligned with FilterOrder.
 */
function CatalogFilterCard({ categories, filters, onApplyFilters, onResetFilters }) {
  const theme = useTheme();
  const [draftFilters, setDraftFilters] = useState(filters);

  useEffect(() => {
    setDraftFilters(filters);
  }, [filters]);

  const categoryOptions = [
    { value: 'ALL', label: 'All Categories' },
    ...categories.map(({ id, name }) => ({ value: id, label: name })),
  ];

  const handleFieldChange = (field) => (nextValue) => {
    setDraftFilters((prev) => ({ ...prev, [field]: nextValue }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onApplyFilters(draftFilters);
  };

  const handleReset = () => {
    setDraftFilters(DEFAULT_CATALOG_FILTERS);
    onResetFilters();
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 2.5,
        border: '1px solid #E2E8F0',
        bgcolor: '#FFFFFF',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 700, color: '#0F172A', lineHeight: 1.2, mb: 1.75 }}
      >
        Filter Catalog
      </Typography>

      <Divider sx={{ borderColor: '#F1F5F9', mb: 2.25 }} />

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <CatalogFilterSelect
              id="catalog-filter-category"
              label="Category"
              value={draftFilters.category}
              defaultValue="ALL"
              placeholder="All Categories"
              options={categoryOptions}
              onChange={handleFieldChange('category')}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <CatalogFilterSelect
              id="catalog-filter-stock"
              label="Central Stock"
              value={draftFilters.stockStatus}
              defaultValue="ALL"
              placeholder="All Stock Levels"
              options={STOCK_STATUS_OPTIONS}
              onChange={handleFieldChange('stockStatus')}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <CatalogFilterSelect
              id="catalog-filter-status"
              label="Catalog Status"
              value={draftFilters.status}
              defaultValue="ALL"
              placeholder="All Statuses"
              options={CATALOG_STATUS_OPTIONS}
              onChange={handleFieldChange('status')}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <CatalogFilterSelect
              id="catalog-filter-sort"
              label="Sort By"
              value={draftFilters.sortBy}
              defaultValue="NEWEST"
              placeholder="Newest"
              options={SORT_OPTIONS}
              onChange={handleFieldChange('sortBy')}
              showPlaceholderWhenDefault={false}
            />
          </Grid>
        </Grid>

        <Stack
          direction={{ xs: 'column-reverse', sm: 'row' }}
          spacing={1.25}
          justifyContent="flex-end"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          sx={{
            mt: 2.5,
            pt: 2,
            borderTop: '1px solid #F1F5F9',
          }}
        >
          <Button
            variant="outlined"
            startIcon={<RestartAltOutlined sx={{ fontSize: 17 }} />}
            onClick={handleReset}
            sx={{
              height: 38,
              px: 2,
              borderRadius: 1,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.84rem',
              borderColor: '#CBD5E1',
              color: '#475569',
              bgcolor: '#FFFFFF',
              '&:hover': {
                borderColor: '#94A3B8',
                bgcolor: '#F8FAFC',
                color: '#0F172A',
              },
              '&:focus': { outline: 'none' },
            }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            type="submit"
            startIcon={<FilterAltOutlined sx={{ fontSize: 17 }} />}
            sx={{
              height: 38,
              px: 2.5,
              borderRadius: 1,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.84rem',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              boxShadow: `0 2px 6px ${alpha(theme.palette.primary.main, 0.25)}`,
              '&:hover': {
                bgcolor: 'primary.dark',
                boxShadow: `0 4px 10px ${alpha(theme.palette.primary.main, 0.3)}`,
              },
              '&:focus': { outline: 'none' },
            }}
          >
            Apply Filters
          </Button>
        </Stack>
      </form>
    </Paper>
  );
}

CatalogFilterCard.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
    }),
  ).isRequired,
  filters: PropTypes.shape({
    category: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    stockStatus: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    sortBy: PropTypes.string.isRequired,
  }).isRequired,
  onApplyFilters: PropTypes.func.isRequired,
  onResetFilters: PropTypes.func.isRequired,
};

export default CatalogFilterCard;
