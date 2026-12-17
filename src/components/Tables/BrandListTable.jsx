import {useState} from 'react';
import PropTypes from 'prop-types';
import {Box, CircularProgress, Grid, IconButton, Pagination, Switch, Typography, useTheme} from '@mui/material';
import {Delete as DeleteIcon, Download as DownloadIcon, Edit as EditIcon} from '@mui/icons-material';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import {useForm} from 'react-hook-form';
import BrandListModal from './BrandListModal';
import {apiPost} from "../../api/apiManager";
import {confirmDialog, showAlterToast} from "../../utils/swalHelper.js";
import LoadingButton from "../Button/LoadingButton.jsx";
import {useUserId, useUserRole, useUserType} from "../../hooks/useUserData.js";


function BrandListTable({ brands,searchTerm, setSearchTerm,page, setPage, totalPages,deleteBrand,fetchBrands ,loading}) {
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
    status:'',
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
            showAlterToast({icon: "success", title: "Brand status updated successfully!"});
          console.log(`Brand status updated for ID: ${brandId} to: ${newStatus}`);
          fetchBrands(page); // Refresh the brands list
        } else {
          throw new Error("Failed to update brand status.");
        }
      } catch (error) {
          showAlterToast({icon: "error", title: error.message || "An error occurred."});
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
    console.log('data check',formData.brandName,formData.image,formData.imageAltText,formData.imageStorageType,formData.status)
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

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
<Grid container alignItems="center" justifyContent="flex-end" sx={{ marginBottom: 2 }}>
  {/* Search Field and Export Button */}
  <Grid
    item
    xs={12}
    sm="auto"
    sx={{
      display: 'flex',
      flexDirection: { xs: 'column', sm: 'row' },
      alignItems: { xs: 'stretch', sm: 'center' },
      gap: { xs: 1.5, sm: 2 },
    }}
  >
    {/* MSearchField */}
    <MSearchField
      value={searchTerm}
      onChange={handleSearchChange}
      placeholder="Search"
      fullWidth
    />

      <LoadingButton
          variant="outlined"
          isLoading={isLoading}
          text={"Export"}
          prefixIcon={DownloadIcon}
          onClick={handleExport}
          sx={{
              marginLeft: 0,
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '130px' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
          }}
      />
    {/* Export Button */}
  </Grid>
</Grid>


      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '720px', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Brand Logo</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Name</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Total Product</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Total Order</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Status</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Action</th>
              </tr>
            </thead>
            <tbody>
            {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    <CircularProgress />
                  </td>
                </tr>
            ) : brands.length === 0  ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                brands.map((brand, index) => (
                  <tr key={brand.id} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{index + 1}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0' }}>
                      <img src={brand.logoUrl} alt="Brand Logo" style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{brand.name}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{brand.totalProducts}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{brand.totalOrders}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0' }}>
                      <Switch
                        checked={brand.status}
                        onChange={handleStatusChange(brand.id)}
                        color="primary"
                      />
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0'}}>
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, whiteSpace: 'nowrap' }}>
                        <IconButton color="primary" onClick={() => handleEditBrand(brand)} sx={{ '&:focus': { outline: 'none'} }}>
                          <EditIcon />
                          {/*This is the edit button */}
                        </IconButton>
                        <IconButton  color="error" onClick={() => deleteBrand(brand.id)} sx={{ '&:focus': { outline: 'none'}}}>
                          {/*This is the delete button */}
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
        <Pagination
                count={totalPages}
                page={page}
                color="primary"
                onChange={(_, newPage) => setPage(newPage)}
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  paddingTop: 2,
                  '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' },
                }}
              />
      </Box>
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


    </Box>
  );

}
BrandListTable.propTypes = {
  searchTerm: PropTypes.string,
    setSearchTerm: PropTypes.func.isRequired,
  handleCloseModal: PropTypes.func.isRequired,
  deleteBrand: PropTypes.object.isRequired,
  totalPages: PropTypes.object.isRequired,
  setPage: PropTypes.func.isRequired,
  errors: PropTypes.object.isRequired,
  handleReset: PropTypes.func.isRequired,
  page: PropTypes.number.isRequired,
  fetchBrands: PropTypes.object.isRequired,
  brands: PropTypes.object.isRequired, // Ensure brand prop is passed
  loading: PropTypes.bool,
};

export default BrandListTable;

