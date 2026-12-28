import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Skeleton,
  Stack,
  TableCell,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  AccessTime as AccessTimeIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  DownloadOutlined,
  EditOutlined as EditIcon,
  ImageOutlined as ImageOutlinedIcon,
  InfoOutlined as InfoOutlinedIcon,
  PauseCircleOutline as PauseCircleOutlineIcon,
  Search as SearchIcon,
  SmartDisplayOutlined as VideoOutlinedIcon,
  TrendingUp as TrendingUpIcon,
  VisibilityOutlined as ViewIcon,
} from '@mui/icons-material';
import NoData from '../../../assets/images/nodata.png';
import CategorySetupTable from '../../CategorySetup/CategorySetupTable';
import { formatPortalUnitsSold } from '../../../utils/catalogSales';
import {
  formatCatalogDate,
  formatUpdatedFullTimestamp,
  getCatalogItemUpdatedAt,
} from '../../../utils/catalogDateSections';

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getMediaCounts(item) {
  const hasRealPrimary = Boolean(
    item.primaryImage && !String(item.primaryImage).includes('placehold.co'),
  );
  const rawImagesCount = Array.isArray(item.images)
    ? item.images.filter(Boolean).length
    : (hasRealPrimary ? 1 : 0) +
      (Array.isArray(item.galleryImages) ? item.galleryImages.filter(Boolean).length : 0);

  const imageCount =
    typeof item.imageCount === 'number' ? item.imageCount : rawImagesCount;

  const rawVideosCount = Array.isArray(item.videos)
    ? item.videos.filter(Boolean).length
    : Array.isArray(item.videoUrls)
    ? item.videoUrls.filter(Boolean).length
    : String(item.videoUrl || item.video_url || item.youtube_link || '').trim()
    ? 1
    : 0;

  const videoCount =
    typeof item.videoCount === 'number' ? item.videoCount : rawVideosCount;

  return { imageCount, videoCount };
}

function getStatusConfig(status) {
  const normalized = String(status || 'ACTIVE').toUpperCase();
  if (normalized === 'ACTIVE' || normalized === 'PUBLISHED') {
    return {
      label: 'Published',
      bgcolor: '#e9faf3',
      color: '#078d6d',
      icon: <CheckCircleOutlineIcon sx={{ fontSize: 13 }} />,
    };
  }
  if (normalized === 'DRAFT') {
    return {
      label: 'Draft',
      bgcolor: '#eef2ff',
      color: '#3730a3',
      icon: <AccessTimeIcon sx={{ fontSize: 13 }} />,
    };
  }
  if (normalized === 'ARCHIVED') {
    return {
      label: 'Archived',
      bgcolor: '#f0f2f5',
      color: '#6b7580',
      icon: <PauseCircleOutlineIcon sx={{ fontSize: 13 }} />,
    };
  }
  return {
    label: 'Inactive',
    bgcolor: '#fef2f2',
    color: '#b91c1c',
    icon: <PauseCircleOutlineIcon sx={{ fontSize: 13 }} />,
  };
}

const CATALOG_COLUMNS = [
  {
    id: 'product',
    label: 'Product',
    align: 'left',
    sx: { pl: { xs: 1.5, lg: 1.75, xl: 2 } },
    cellSx: { pl: { xs: 1.5, lg: 1.75, xl: 2 } },
    renderSkeleton: () => (
      <Stack direction="row" spacing={1} alignItems="center">
        <Skeleton variant="rounded" width={34} height={34} sx={{ borderRadius: 1.5, flexShrink: 0 }} />
        <Box>
          <Skeleton width={104} height={14} />
          <Skeleton width={82} height={12} />
        </Box>
      </Stack>
    ),
  },
  {
    id: 'sku',
    label: 'SKU',
    align: 'left',
    renderSkeleton: () => <Skeleton width={64} />,
  },
  {
    id: 'category',
    label: 'Category',
    align: 'left',
    renderSkeleton: () => <Skeleton variant="rounded" width={68} height={22} sx={{ borderRadius: 1 }} />,
  },
  {
    id: 'stock',
    label: 'Stock',
    align: 'center',
    renderSkeleton: () => <Skeleton width={28} sx={{ mx: 'auto' }} />,
  },
  {
    id: 'portalUnitsSold',
    label: (
      <Tooltip title="Total units sold across all A2Z shops">
        <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="center">
          <span>Units sold</span>
          <InfoOutlinedIcon sx={{ fontSize: 13, color: '#94A3B8', cursor: 'help' }} />
        </Stack>
      </Tooltip>
    ),
    align: 'center',
    renderSkeleton: () => <Skeleton width={36} sx={{ mx: 'auto' }} />,
  },
  {
    id: 'wholesalePrice',
    label: (
      <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="flex-end">
        <span>Drop Shipping Price</span>
        <Tooltip title="Price charged to resellers for dropshipping">
          <InfoOutlinedIcon sx={{ fontSize: 13, color: '#94A3B8', cursor: 'help', flexShrink: 0 }} />
        </Tooltip>
      </Stack>
    ),
    align: 'right',
    sx: {
      whiteSpace: { xs: 'nowrap', lg: 'normal', xl: 'nowrap' },
      lineHeight: 1.25,
      maxWidth: { lg: 92, xl: 'none' },
    },
    renderSkeleton: () => <Skeleton width={70} sx={{ ml: 'auto' }} />,
  },
  {
    id: 'retailPrice',
    label: (
      <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="flex-end">
        <span>Recommended Price</span>
        <Tooltip title="Recommended Selling Price (market price)">
          <InfoOutlinedIcon sx={{ fontSize: 13, color: '#94A3B8', cursor: 'help', flexShrink: 0 }} />
        </Tooltip>
      </Stack>
    ),
    align: 'right',
    sx: {
      whiteSpace: { xs: 'nowrap', lg: 'normal', xl: 'nowrap' },
      lineHeight: 1.25,
      maxWidth: { lg: 92, xl: 'none' },
    },
    renderSkeleton: () => <Skeleton width={70} sx={{ ml: 'auto' }} />,
  },
  {
    id: 'margin',
    label: (
      <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="flex-end">
        <span>Margin</span>
        <Tooltip title="Estimated profit margin (Recommended Selling Price − Drop Shipping Price)">
          <InfoOutlinedIcon sx={{ fontSize: 13, color: '#94A3B8', cursor: 'help', flexShrink: 0 }} />
        </Tooltip>
      </Stack>
    ),
    align: 'right',
    renderSkeleton: () => (
      <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <Skeleton variant="rounded" width={50} height={20} sx={{ borderRadius: 4 }} />
        <Skeleton width={60} height={11} sx={{ mt: 0.25 }} />
      </Box>
    ),
  },
  {
    id: 'updatedAt',
    label: 'Updated Date',
    align: 'center',
    sx: {
      whiteSpace: { xs: 'nowrap', lg: 'normal', xl: 'nowrap' },
      lineHeight: 1.25,
      maxWidth: { lg: 68, xl: 'none' },
    },
    renderSkeleton: () => <Skeleton width={62} sx={{ mx: 'auto' }} />,
  },
  {
    id: 'status',
    label: 'Status',
    align: 'center',
    renderSkeleton: () => (
      <Skeleton variant="rounded" width={68} height={22} sx={{ mx: 'auto', borderRadius: 4 }} />
    ),
  },
  {
    id: 'actions',
    label: 'Actions',
    align: 'center',
    sx: { pr: { xs: 1.5, lg: 1.75, xl: 2 } },
    cellSx: { pr: { xs: 1.5, lg: 1.75, xl: 2 } },
    renderSkeleton: () => (
      <Stack direction="row" spacing={0.35} justifyContent="center">
        <Skeleton variant="rounded" width={22} height={22} sx={{ borderRadius: 1 }} />
        <Skeleton variant="rounded" width={22} height={22} sx={{ borderRadius: 1 }} />
        <Skeleton variant="rounded" width={22} height={22} sx={{ borderRadius: 1 }} />
      </Stack>
    ),
  },
];

/**
 * Compact table card for Central Master Product Catalog, reusing CategorySetupTable
 * and aligned with OrderList on Orders -> All Orders.
 */
function CatalogProductTable({
  products,
  categories,
  loading,
  page,
  totalPages,
  totalCount,
  limit,
  searchTerm,
  onSearchChange,
  onPageChange,
  onLimitChange,
  onExport,
  onViewProduct,
  onEditProduct,
  onToggleStatus,
  onDeleteProduct,
}) {
  const theme = useTheme();

  const toolbar = (
    <Stack
      direction="row"
      spacing={1.25}
      useFlexGap
      alignItems="center"
      justifyContent="flex-end"
      sx={{
        flexShrink: 0,
        '@container (max-width: 680px)': {
          width: '100%',
          flexWrap: 'wrap',
          justifyContent: 'stretch',
        },
      }}
    >
      <Button
        variant="outlined"
        onClick={onExport}
        startIcon={<DownloadOutlined sx={{ fontSize: 17 }} />}
        sx={{
          height: 38,
          px: 1.75,
          borderRadius: '11px',
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '12px',
          whiteSpace: 'nowrap',
          borderColor: '#d9dfe5',
          color: '#43505d',
          bgcolor: '#FFFFFF',
          '&:hover': {
            borderColor: '#cbd5e1',
            bgcolor: '#f8fafc',
            color: '#17212e',
          },
          '&:focus': { outline: 'none' },
          '@container (max-width: 680px)': {
            order: 2,
            width: '100%',
          },
        }}
      >
        Export
      </Button>

      <TextField
        size="small"
        value={searchTerm}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search by title, SKU, barcode, tags..."
        inputProps={{ 'aria-label': 'Search catalog products' }}
        sx={{
          width: 305,
          '@container (max-width: 680px)': {
            order: 1,
            width: '100%',
          },
          '& .MuiOutlinedInput-root': {
            height: 38,
            borderRadius: '24px',
            bgcolor: '#FFFFFF',
            fontSize: '12px',
            color: '#17212e',
            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: '#dce1e6',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#9ba6b2',
            },
            '&.Mui-focused': {
              bgcolor: '#FFFFFF',
              boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}`,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: 'primary.main',
              borderWidth: '1.5px',
            },
          },
          '& .MuiInputBase-input': {
            py: 0,
          },
          '& .MuiInputBase-input::placeholder': {
            color: '#9ba6b2',
            opacity: 1,
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start" sx={{ mr: 0.75 }}>
              <SearchIcon sx={{ fontSize: 17, color: '#9ba6b2' }} />
            </InputAdornment>
          ),
          endAdornment: searchTerm ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                sx={{ p: 0.35, color: '#76818c', '&:hover': { color: '#17212e' } }}
              >
                <CloseIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </InputAdornment>
          ) : null,
        }}
      />
    </Stack>
  );

  const safeTotalPages = Math.max(totalPages, 1);
  const countLabel = !loading
    ? `${totalCount} ${totalCount === 1 ? 'product' : 'products'}`
    : '';

  return (
    <CategorySetupTable
      title="Master Product Catalog"
      countLabel={countLabel}
      toolbar={toolbar}
      columns={CATALOG_COLUMNS}
      loading={loading}
      skeletonRows={5}
      page={page}
      totalPages={safeTotalPages}
      onPageChange={onPageChange}
      tableMinWidth={900}
      cellPx={{ xs: 1, lg: 0.625, xl: 1.5 }}
      rowsPerPage={limit}
      rowsPerPageOptions={[10, 25, 50, 100]}
      onRowsPerPageChange={onLimitChange}
      rowsPerPageId="catalog-rows-per-page"
      roundedPagination
      footerText={`Showing ${products.length} of ${totalCount} ${totalCount === 1 ? 'product' : 'products'} · Page ${page} of ${safeTotalPages}`}
    >
      {products.length > 0 ? (
        products.map((item) => {
          const wholesale = Number(item.wholesalePrice) || 0;
          const msrp = Number(item.suggestedRetailPrice) || 0;
          const profit = msrp - wholesale;
          const marginPct = msrp > 0 ? ((profit / msrp) * 100).toFixed(1) : '0.0';
          const stock = Number(item.centralStockQty ?? 0);
          const threshold = item.lowStockThreshold || 20;
          const { imageCount, videoCount } = getMediaCounts(item);
          const statusConfig = getStatusConfig(item.status);
          const skuText = item.sku || `AZ-CAT-${item.id}`;
          const categoryText =
            item.category ||
            categories.find(({ id }) => id === item.categoryId)?.name ||
            'General';
          const updatedAt = getCatalogItemUpdatedAt(item);
          const updatedDateLabel = formatCatalogDate(updatedAt, '—');
          const updatedFullLabel = formatUpdatedFullTimestamp(updatedAt);

          return (
            <TableRow
              key={item.id}
              hover
              sx={{
                transition: 'background-color 0.15s ease',
                '&:hover': { bgcolor: '#f7fbfc' },
              }}
            >
              {/* Product */}
              <TableCell align="left" sx={{ pl: { xs: 1.5, lg: 1.75, xl: 2 } }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box
                    component="img"
                    src={item.primaryImage || '/no-image.png'}
                    alt={item.title}
                    sx={{
                      width: { xs: 38, lg: 34, xl: 40 },
                      height: { xs: 38, lg: 34, xl: 40 },
                      flexShrink: 0,
                      borderRadius: 1.5,
                      objectFit: 'cover',
                      border: '1px solid #e4e8ed',
                      bgcolor: '#F8FAFC',
                      display: 'block',
                    }}
                  />
                  <Box sx={{ minWidth: 0, maxWidth: { xs: 145, lg: 114, xl: 200 } }}>
                    <Tooltip title={item.title || ''}>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{
                          fontSize: 'inherit',
                          fontWeight: 600,
                          color: '#253444',
                          lineHeight: '15px',
                        }}
                      >
                        {item.title}
                      </Typography>
                    </Tooltip>
                    <Stack direction="row" spacing={0.625} alignItems="center" sx={{ mt: 0.35 }}>
                      <Stack direction="row" spacing={0.25} alignItems="center">
                        <ImageOutlinedIcon sx={{ fontSize: 12, color: '#76818c', flexShrink: 0 }} />
                        <Typography
                          variant="caption"
                          sx={{
                            color: '#76818c',
                            fontWeight: 500,
                            fontSize: { xs: '10.5px', xl: '11px' },
                            lineHeight: '14px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {imageCount === 1 ? '1 Image' : `${imageCount} Images`}
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={0.25} alignItems="center">
                        <VideoOutlinedIcon sx={{ fontSize: 12, color: '#76818c', flexShrink: 0 }} />
                        <Typography
                          variant="caption"
                          sx={{
                            color: '#76818c',
                            fontWeight: 500,
                            fontSize: { xs: '10.5px', xl: '11px' },
                            lineHeight: '14px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {videoCount === 1 ? '1 Video' : `${videoCount} Videos`}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Box>
                </Stack>
              </TableCell>

              {/* SKU */}
              <TableCell align="left">
                <Tooltip title={skuText}>
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{
                      maxWidth: { xs: 96, lg: 68, xl: 110 },
                      fontFamily: 'Consolas, monospace',
                      fontWeight: 700,
                      letterSpacing: '0.3px',
                      color: '#28528e',
                      fontSize: 'inherit',
                    }}
                  >
                    {skuText}
                  </Typography>
                </Tooltip>
              </TableCell>

              {/* Category */}
              <TableCell align="left">
                <Tooltip title={categoryText}>
                  <Chip
                    label={categoryText}
                    size="small"
                    sx={{
                      maxWidth: { xs: 110, lg: 76, xl: 130 },
                      height: 22,
                      fontWeight: 600,
                      fontSize: '11px',
                      borderRadius: '6px',
                      bgcolor: alpha(theme.palette.primary.main, 0.12),
                      color: 'primary.dark',
                      '& .MuiChip-label': {
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        px: 0.75,
                      },
                    }}
                  />
                </Tooltip>
              </TableCell>

              {/* Stock */}
              <TableCell align="center">
                <Tooltip
                  title={
                    stock <= 0
                      ? 'Out of Stock'
                      : stock <= threshold
                      ? `Low Stock (threshold: ${threshold})`
                      : `In Stock (${stock} units)`
                  }
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: 'inherit',
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      color:
                        stock <= 0
                          ? '#DC2626'
                          : stock <= threshold
                          ? '#D97706'
                          : '#059669',
                    }}
                  >
                    {stock}
                  </Typography>
                </Tooltip>
              </TableCell>

              <TableCell align="center" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {formatPortalUnitsSold(item)}
              </TableCell>

              {/* Drop Shipping Price */}
              <TableCell
                align="right"
                sx={{
                  fontWeight: 700,
                  color: '#17212e',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatLKR(wholesale)}
              </TableCell>

              {/* Recommended Price */}
              <TableCell
                align="right"
                sx={{
                  fontWeight: 600,
                  color: '#526171',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatLKR(msrp)}
              </TableCell>

              {/* Margin */}
              <TableCell align="right">
                <Tooltip title={`Profit per unit: +${formatLKR(profit)}`}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                    }}
                  >
                    <Chip
                      icon={<TrendingUpIcon style={{ fontSize: 12 }} />}
                      label={`${marginPct}%`}
                      size="small"
                      sx={{
                        height: 20,
                        fontWeight: 700,
                        fontSize: '10.5px',
                        borderRadius: '20px',
                        bgcolor:
                          Number(marginPct) >= 35
                            ? '#e9faf3'
                            : alpha(theme.palette.primary.main, 0.12),
                        color: Number(marginPct) >= 35 ? '#078d6d' : 'primary.dark',
                        '& .MuiChip-icon': {
                          color: Number(marginPct) >= 35 ? '#078d6d' : 'primary.dark',
                        },
                      }}
                    />
                    <Typography
                      variant="caption"
                      noWrap
                      sx={{
                        color: '#76818c',
                        fontSize: '11px',
                        lineHeight: '14px',
                        mt: 0.25,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      +{formatLKR(profit)}
                    </Typography>
                  </Box>
                </Tooltip>
              </TableCell>

              {/* Updated Date */}
              <TableCell align="center">
                <Tooltip
                  title={
                    updatedDateLabel !== '—'
                      ? `Updated ${updatedFullLabel}`
                      : updatedFullLabel
                  }
                >
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{
                      fontSize: 'inherit',
                      color: '#526171',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {updatedDateLabel}
                  </Typography>
                </Tooltip>
              </TableCell>

              {/* Status */}
              <TableCell align="center">
                <Tooltip
                  title={
                    item.status === 'ACTIVE'
                      ? 'Published — click to set Draft / Inactive'
                      : `${statusConfig.label} — click to Publish`
                  }
                >
                  <Chip
                    clickable
                    icon={statusConfig.icon}
                    label={statusConfig.label}
                    size="small"
                    onClick={() => onToggleStatus(item)}
                    sx={{
                      height: 'auto',
                      minHeight: 22,
                      fontSize: '11px',
                      lineHeight: '14px',
                      fontWeight: 600,
                      borderRadius: '20px',
                      bgcolor: statusConfig.bgcolor,
                      color: statusConfig.color,
                      '& .MuiChip-icon': { color: statusConfig.color, ml: 0.75 },
                      '& .MuiChip-label': { px: 1, py: 0.25 },
                      '&:hover': { filter: 'brightness(0.95)' },
                    }}
                  />
                </Tooltip>
              </TableCell>

              {/* Actions */}
              <TableCell align="center" sx={{ pr: { xs: 1.5, lg: 1.75, xl: 2 } }}>
                <Stack direction="row" spacing={0} justifyContent="center" alignItems="center">
                  <Tooltip title="View product details">
                    <IconButton
                      size="small"
                      aria-label={`View ${item.title || 'product'}`}
                      onClick={() => onViewProduct(item)}
                      sx={{
                        p: { xs: 0.5, lg: 0.35, xl: 0.5 },
                        color: '#64748B',
                        '&:hover': {
                          color: 'primary.dark',
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                        },
                      }}
                    >
                      <ViewIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Edit Master Product">
                    <IconButton
                      size="small"
                      aria-label={`Edit ${item.title || 'product'}`}
                      onClick={() => onEditProduct(item)}
                      sx={{
                        p: { xs: 0.5, lg: 0.35, xl: 0.5 },
                        color: '#64748B',
                        '&:hover': {
                          color: 'primary.dark',
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                        },
                      }}
                    >
                      <EditIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Delete / Remove Product">
                    <IconButton
                      size="small"
                      aria-label={`Delete ${item.title || 'product'}`}
                      onClick={() => onDeleteProduct(item)}
                      sx={{
                        p: { xs: 0.5, lg: 0.35, xl: 0.5 },
                        color: '#64748B',
                        '&:hover': {
                          color: '#DC2626',
                          bgcolor: alpha('#DC2626', 0.08),
                        },
                      }}
                    >
                      <DeleteIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </TableCell>
            </TableRow>
          );
        })
      ) : (
        <TableRow>
          <TableCell
            colSpan={CATALOG_COLUMNS.length}
            align="center"
            sx={{ py: 6, px: 2, color: '#85919d' }}
          >
            <Stack spacing={1} alignItems="center">
              <Box
                component="img"
                src={NoData}
                alt="No products found"
                sx={{ width: 120, opacity: 0.85, mb: 0.5 }}
              />
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 600, fontSize: '14px', color: '#17212e' }}
              >
                No products found
              </Typography>
              <Typography variant="body2" sx={{ color: '#85919d', fontSize: '12px' }}>
                Try adjusting your filters or search criteria, or add a new master product to the catalog.
              </Typography>
            </Stack>
          </TableCell>
        </TableRow>
      )}
    </CategorySetupTable>
  );
}

CatalogProductTable.propTypes = {
  products: PropTypes.array.isRequired,
  categories: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  totalCount: PropTypes.number.isRequired,
  limit: PropTypes.number.isRequired,
  searchTerm: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onLimitChange: PropTypes.func.isRequired,
  onExport: PropTypes.func.isRequired,
  onViewProduct: PropTypes.func.isRequired,
  onEditProduct: PropTypes.func.isRequired,
  onToggleStatus: PropTypes.func.isRequired,
  onDeleteProduct: PropTypes.func.isRequired,
};

export default CatalogProductTable;
