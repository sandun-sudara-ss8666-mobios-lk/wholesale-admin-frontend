import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Skeleton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  Delete as DeleteIcon,
  DownloadOutlined as DownloadIcon,
  Edit as EditIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import NoData from '../../assets/images/nodata.png';
import { useForm } from 'react-hook-form';
import BrandListModal from './BrandListModal';
import { apiPost } from '../../api/apiManager';
import { confirmDialog, showAlterToast } from '../../utils/swalHelper.js';
import { useUserId, useUserRole, useUserType } from '../../hooks/useUserData.js';

const TABLE_COLUMNS = [
  { id: 'sl', label: 'SL', align: 'left', sx: { width: 56 } },
  { id: 'logo', label: 'Brand Logo', align: 'left' },
  { id: 'name', label: 'Name', align: 'left' },
  { id: 'totalProducts', label: 'Total Product', align: 'right' },
  { id: 'totalOrders', label: 'Total Order', align: 'right' },
  { id: 'status', label: 'Status', align: 'center' },
  { id: 'action', label: 'Action', align: 'center' },
];

function BrandListTable({
  brands = [],
  searchTerm = '',
  setSearchTerm,
  page = 1,
  setPage,
  totalPages = 1,
  limit = 10,
  setLimit,
  deleteBrand,
  fetchBrands,
  loading = false,
}) {
  // State for search term
  const userRole = useUserRole();
  const userType = useUserType();
  const userId = useUserId();
  const [isLoading, setIsLoading] = useState(false)
  const [openModal, setOpenModal] = useState(false); // Modal state
  const [brandName, setBrandName] = useState('');
  const [imageAltText, setImageAltText] = useState('');
  const [logoPreview, setLogoPreview] = useState(''); // State to store the logo preview
  const theme = useTheme();
  const { control, formState: { errors } } = useForm();
  const [formData, setFormData] = useState({
    brandName: '',
    imageAltText: '',
    image: '',
    imageStorageType: '',
    status: '',
  });
  const [selectedBrand, setSelectedBrand] = useState(null); // To store the selected brand's data

  // Handle search input change
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value); // Set the search term
  };

  const handleExport = async () => {
    try {
      setIsLoading(true);
      const response = await apiPost({
        path: "/brands/export",
        requestBody: {
          name: searchTerm || "", // debounced term from parent
          vendor_id: userRole === "Admin" ? "" : userId,
          sub_admin_id: userType === "Sub Admin" ? userId : "",
        },
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "exported_report.xlsx";
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle status toggle change
  const handleStatusChange = (brandId) => async (event) => {
    const newStatus = event.target.checked; // Capture the new status
    console.log(`Status change requested for brand ID: ${brandId} to: ${newStatus}`);

    confirmDialog({
      title: 'Do you want to change the status?',
      text: 'This action will update the brand status.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, change it!',
      cancelButtonText: 'No, cancel!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const requestBody = {
            id: brandId,
            status: newStatus,
          };

          const response = await apiPost({
            path: "/brands/update",
            requestBody,
          });

          if (response.data.status === 200) {
            showAlterToast({ icon: "success", title: "Brand status updated successfully!" });
            console.log(`Brand status updated for ID: ${brandId} to: ${newStatus}`);
            fetchBrands(page); // Refresh the brands list
          } else {
            throw new Error("Failed to update brand status.");
          }
        } catch (error) {
          showAlterToast({ icon: "error", title: error.message || "An error occurred." });
        }
      } else {
        // Revert the checkbox state if the user cancels the action
        event.target.checked = !event.target.checked;
      }
    });
  };

  const handleEditBrand = (brand) => {
    setSelectedBrand(brand);
    setOpenModal(true); // Open the modal
  };


  // Close modal
  const handleCloseModal = () => {
    setOpenModal(false);
    setBrandName('');
    setImageAltText('');
    setLogoPreview(''); // Reset logo preview
  };

  // Handle Save button click (save the updated brand)
  const handleSave = () => {
    console.log('Saving brand:', { brandName, imageAltText, logoPreview });
    console.log('data check', formData.brandName, formData.image, formData.imageAltText, formData.imageStorageType, formData.status)
    // Implement the logic for saving the brand (e.g., API call)
    handleCloseModal();
  };


  // Handle file input change (change the logo image)
  const handleLogoChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result); // Preview the new logo
      };
      reader.readAsDataURL(file); // Convert the image to a data URL
    }
  };

  const bodyCellSx = {
    py: '7px',
    px: '16px',
    fontSize: '11px',
    lineHeight: '16px',
    color: '#526171',
    borderBottom: '1px solid #e8ecf0',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    '@container (min-width: 961px)': {
      fontSize: '12.5px',
    },
  };

  return (
    <Paper
      elevation={0}
      sx={{
        containerType: 'inline-size',
        borderRadius: '21px',
        border: '1px solid #e4e8ed',
        bgcolor: '#FFFFFF',
        boxShadow: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          px: '20px',
          py: '14px',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          '@container (max-width: 680px)': {
            flexDirection: 'column',
            alignItems: 'stretch',
            gap: '12px',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <Typography
            component="h2"
            sx={{
              fontSize: '19px',
              fontWeight: 700,
              color: '#17212e',
              m: 0,
              lineHeight: 1.3,
            }}
          >
            Brand List
          </Typography>
          {!loading && (
            <Box
              component="span"
              sx={{
                display: 'inline-block',
                borderRadius: '20px',
                fontSize: '10px',
                px: '8px',
                py: '4px',
                lineHeight: '15px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                bgcolor: '#fff7e9',
                color: '#b7720d',
              }}
            >
              {brands.length} {brands.length === 1 ? 'brand' : 'brands'}
            </Box>
          )}
        </Box>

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
            onClick={handleExport}
            disabled={isLoading}
            startIcon={
              isLoading ? (
                <CircularProgress size={15} color="inherit" />
              ) : (
                <DownloadIcon sx={{ fontSize: 17 }} />
              )
            }
            sx={{
              height: 38,
              px: '14px',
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
            {isLoading ? 'Exporting...' : 'Export'}
          </Button>

          <TextField
            size="small"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search brands..."
            inputProps={{ 'aria-label': 'Search brands' }}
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
                    onClick={() => setSearchTerm('')}
                    sx={{ p: 0.35, color: '#76818c', '&:hover': { color: '#17212e' } }}
                  >
                    <CloseIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        </Stack>
      </Box>

      {/* Table Section */}
      <TableContainer
        sx={{
          overflowX: 'auto',
          scrollbarColor: '#bfc6cd #f4f5f7',
          scrollbarWidth: 'thin',
        }}
      >
        <Table sx={{ minWidth: 720, tableLayout: 'auto' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              {TABLE_COLUMNS.map((col) => (
                <TableCell
                  key={col.id}
                  align={col.align}
                  sx={{
                    py: '10px',
                    px: '16px',
                    fontWeight: 600,
                    fontSize: '11px',
                    letterSpacing: '0.15px',
                    lineHeight: '16px',
                    color: '#596575',
                    bgcolor: '#f8fafc',
                    whiteSpace: 'nowrap',
                    borderTop: '1px solid #f0f2f5',
                    borderBottom: '1px solid #e1e6ec',
                    '@container (min-width: 961px)': {
                      fontSize: '12px',
                    },
                    ...col.sx,
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, rowIdx) => (
                <TableRow key={rowIdx}>
                  <TableCell sx={bodyCellSx}><Skeleton width={20} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton variant="circular" width={30} height={30} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={140} /></TableCell>
                  <TableCell align="right" sx={bodyCellSx}><Skeleton width={45} sx={{ ml: 'auto' }} /></TableCell>
                  <TableCell align="right" sx={bodyCellSx}><Skeleton width={45} sx={{ ml: 'auto' }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={38} height={22} sx={{ mx: 'auto', borderRadius: 4 }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={64} height={26} sx={{ mx: 'auto', borderRadius: 2 }} /></TableCell>
                </TableRow>
              ))
            ) : brands.length > 0 ? (
              brands.map((brand, index) => (
                <TableRow
                  key={brand.id}
                  hover
                  sx={{
                    transition: 'background-color 0.15s ease',
                    '&:hover': { bgcolor: '#f7fbfc' },
                  }}
                >
                  <TableCell
                    align="left"
                    sx={{
                      ...bodyCellSx,
                      color: '#526171',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {(page - 1) * limit + index + 1}
                  </TableCell>

                  <TableCell align="left" sx={bodyCellSx}>
                    <Box
                      component="img"
                      src={brand.logoUrl}
                      alt={brand.imageAltText || brand.name || 'Brand Logo'}
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '1px solid #e4e8ed',
                        display: 'block',
                      }}
                    />
                  </TableCell>

                  <TableCell
                    align="left"
                    sx={{
                      ...bodyCellSx,
                      fontWeight: 600,
                      color: '#253444',
                    }}
                  >
                    {brand.name}
                  </TableCell>

                  <TableCell
                    align="right"
                    sx={{
                      ...bodyCellSx,
                      fontWeight: 600,
                      color: '#17212e',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {brand.totalProducts}
                  </TableCell>

                  <TableCell
                    align="right"
                    sx={{
                      ...bodyCellSx,
                      fontWeight: 600,
                      color: '#17212e',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {brand.totalOrders}
                  </TableCell>

                  <TableCell align="center" sx={bodyCellSx}>
                    <Switch
                      size="small"
                      checked={brand.status}
                      onChange={handleStatusChange(brand.id)}
                      color="primary"
                    />
                  </TableCell>

                  <TableCell align="center" sx={bodyCellSx}>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, whiteSpace: 'nowrap' }}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEditBrand(brand)}
                        sx={{ '&:focus': { outline: 'none' } }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deleteBrand(brand.id)}
                        sx={{ '&:focus': { outline: 'none' } }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={TABLE_COLUMNS.length}
                  align="center"
                  sx={{ py: '50px', px: 2, borderBottom: '1px solid #e8ecf0', color: '#85919d' }}
                >
                  <Stack spacing={1} alignItems="center">
                    <Box
                      component="img"
                      src={NoData}
                      alt="No brands found"
                      sx={{ width: 120, opacity: 0.85, mb: 0.5 }}
                    />
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '14px', color: '#17212e' }}>
                      No brands found
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#85919d', fontSize: '12px' }}>
                      Try adjusting your search criteria to find matching brands.
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Footer */}
      <Box
        sx={{
          px: '20px',
          py: '11px',
          bgcolor: '#fbfcfe',
          color: '#8993a0',
          fontSize: '11px',
          display: 'flex',
          flexWrap: 'wrap',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            justifyContent: { xs: 'center', sm: 'flex-start' },
          }}
        >
          {setLimit && (
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography
                component="label"
                htmlFor="brands-rows-per-page"
                sx={{ color: '#8993a0', fontSize: '11px', fontWeight: 500, whiteSpace: 'nowrap' }}
              >
                Rows per page:
              </Typography>
              <Select
                id="brands-rows-per-page"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                size="small"
                sx={{
                  height: 30,
                  minWidth: 64,
                  borderRadius: '14px',
                  bgcolor: '#FFFFFF',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#536172',
                  '& .MuiSelect-select': {
                    py: '5px',
                    pl: '12px',
                    pr: '28px !important',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#dce1e6',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#9ba6b2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                    borderWidth: '1.5px',
                  },
                }}
              >
                {[10, 25, 50, 100].map((n) => (
                  <MenuItem key={n} value={n} sx={{ fontSize: '12px' }}>
                    {n}
                  </MenuItem>
                ))}
              </Select>
            </Stack>
          )}

          <Typography
            component="span"
            sx={{ color: '#8993a0', fontSize: '11px', textAlign: { xs: 'center', sm: 'left' } }}
          >
            Showing {brands.length} {brands.length === 1 ? 'brand' : 'brands'} · Page {page} of {totalPages}
          </Typography>
        </Box>

        <Pagination
          count={totalPages}
          page={page}
          color="primary"
          shape="rounded"
          size="small"
          onChange={(_, newPage) => setPage(newPage)}
          sx={{
            '& .MuiPagination-ul': {
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '4px',
            },
            '& .MuiPaginationItem-root': {
              fontSize: '11px',
              fontWeight: 600,
              minWidth: 28,
              height: 28,
              borderRadius: '8px',
              color: '#536172',
              '&:hover': {
                bgcolor: '#eff8fa',
                color: '#17212e',
              },
              '&.Mui-selected': {
                color: 'primary.contrastText',
              },
            },
            '& .MuiPaginationItem-previousNext': {
              bgcolor: '#eff8fa',
              color: '#2592a3',
              '&:hover': {
                bgcolor: '#e1f2f5',
              },
              '&.Mui-disabled': {
                opacity: 0.45,
                bgcolor: '#eff8fa',
              },
            },
          }}
        />
      </Box>

      <BrandListModal
        openModal={openModal}
        handleCloseModal={handleCloseModal}
        fetchBrands={fetchBrands}
        page={page}
        control={control}
        formData={formData}
        setFormData={setFormData}
        errors={errors}
        logoPreview={selectedBrand?.logoUrl || ''} // Display existing logo if available
        handleLogoChange={handleLogoChange}
        handleSave={handleSave}
        brand={selectedBrand} // Pass the selected brand to the modal
      />
      {/* Modal for editing brand */}
      <BrandListModal
        openModal={openModal}
        handleCloseModal={handleCloseModal}
        fetchBrands={fetchBrands}
        page={page}
        control={control}
        formData={formData}
        setFormData={setFormData}
        errors={errors}
        logoPreview={selectedBrand?.logoUrl || ''} // Display existing logo if available
        handleLogoChange={handleLogoChange}
        handleSave={handleSave}
        brand={selectedBrand} // Pass the selected brand to the modal
      />
    </Paper>
  );
}

BrandListTable.propTypes = {
  searchTerm: PropTypes.string,
  setSearchTerm: PropTypes.func.isRequired,
  deleteBrand: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  page: PropTypes.number.isRequired,
  limit: PropTypes.number,
  setLimit: PropTypes.func,
  fetchBrands: PropTypes.func.isRequired,
  brands: PropTypes.array.isRequired,
  loading: PropTypes.bool,
};

export default BrandListTable;

