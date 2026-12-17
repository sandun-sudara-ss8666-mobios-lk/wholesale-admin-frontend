import {useState} from 'react';
import {
    alpha,
    Box,
    Button,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
    useTheme
} from '@mui/material';
import PropTypes from 'prop-types';
import DownloadIcon from '@mui/icons-material/Download';
import AddIcon from '@mui/icons-material/Add';
import {Verified, VerifiedUser} from '@mui/icons-material';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import {useNavigate} from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import MDropDown from '../MarketDropDown/MDropDown';
import {useForm} from 'react-hook-form';
import {useSubId} from "../../hooks/useSpecialData.js";
import {apiPost} from "../../api/apiManager.js";

function VendorListTable({
                             vendors = [],
                             currentPage,
                             totalPages,
                             onPageChange,
                             onSearch,
                             subAdmins = [],
                             searchQueryCriteria,
                             searchQueryValue,
                             is_expiring_soon
                         }) {
  const navigate = useNavigate();
  const theme = useTheme();
    const subAdminId = useSubId();

    // State for search query, criteria, and sub admin
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCriteria, setSearchCriteria] = useState('vendorName');
  const [selectedSubAdmin, setSelectedSubAdmin] = useState('');

  const { control } = useForm({
    defaultValues: {
      searchCriteria: 'vendorName',
    },
  });

  // Function to handle search input
  const handleSearchChange = (event) => {
    const query = event.target.value.toLowerCase();
    setSearchQuery(query);
    onSearch({ criteria: searchCriteria, query });
  };

  const handleStatusChange = (value) => {
    onSearch({ criteria: 'status', query: value });
  };

  const handleCriteriaChange = (value) => {
    setSearchCriteria(value);
  };

  const handleSubAdminChange = (value) => {
    setSelectedSubAdmin(value);
    onSearch({ criteria: 'subAdminName', query: value });
  };

  const handleAddVendorClick = () => {
    navigate('/vendors/add-new-vendors');
  };

  const handleViewClick = (vendorId) => {
    navigate(`/vendors/vendors-list/${vendorId}/details/shop-overview`);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

    const handleExport = async () => {
        console.log("Exporting Customer Data...");

        const requestBody = {
            sub_admin_id: subAdminId,
            sort_by: "LATEST_SELLER",
        }

        try {
            if (searchQueryCriteria === 'vendorName') {
                requestBody.name = searchQueryValue;
            } else if (searchQueryCriteria === 'shopName') {
                requestBody.shop_name = searchQueryValue;
            } else if (searchQueryCriteria === 'status') {
                requestBody.status = searchQueryValue;
            } else if (searchQueryCriteria === 'subAdminName') {
                requestBody.sub_admin_id = searchQueryValue;
            }

            if (is_expiring_soon === "Y") {
                requestBody.is_expiring_soon = is_expiring_soon;
            }

            const response = await apiPost({
                path: "/vendor/export",
                requestBody,
                responseType: "blob",
            });

            // The blob is in `response.data`
            const blob = new Blob([response.data], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });

            // Download it
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "exported_report.xlsx";
            a.click();

            a.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error("API Error:", err);
        }
    };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'center',
          gap: 1,
        }}
      >
        {/* Search Field and Criteria Dropdown */}
        <Box sx={{ width: { xs: '100%', md: '200px' } }}>
          <MDropDown
            control={control}
            name="searchCriteria"
            options={[
              { value: 'vendorName', label: 'Vendor Name' },
              { value: 'shopName', label: 'Shop Name' },
              { value: 'status', label: 'Status' },
              { value: 'subAdminName', label: 'Account Manager' },
            ]}
            onChange={handleCriteriaChange}
            fullWidth={true}
          />
        </Box>
        {searchCriteria === 'status' ? (
          <Box sx={{ width: { xs: '100%', md: '200px' } }}>
            <MDropDown
              control={control}
              name="selectedStatus"
              options={[
                { value: '', label: 'All' },
                { value: 'ACTIVE', label: 'Active' },
                { value: 'INACTIVE', label: 'Inactive' },
              ]}
              onChange={handleStatusChange}
              fullWidth={true}
              defaultValue=""
            />
          </Box>
        ) : searchCriteria === 'subAdminName' ? (
          <Box sx={{ width: { xs: '100%', md: '200px' } }}>
            <MDropDown
              control={control}
              name="selectedSubAdmin"
              options={[{ value: '', label: 'All' }, ...subAdmins]}
              onChange={handleSubAdminChange}
              fullWidth={true}
              defaultValue=""
            />
          </Box>
        ) : (
          <Box sx={{ width: { xs: '100%', md: '500px' } }}>
            <MSearchField
              placeholder={`Search by ${searchCriteria}`}
              fullWidth
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </Box>
        )}
        <Box sx={{ flex: 1, display: { xs: 'none', md: 'block' } }} />
        {/* Export and Add New Vendor Button */}
        <Button
          variant="outlined"
          sx={{
            paddingRight: 2,
            display: 'flex',
            height: '36px',
            alignItems: 'center',
            justifyContent: 'center',
            width: { xs: '100%', md: '150px' },
            fontWeight: theme.typography.button.fontWeight,
            fontSize: theme.typography.button.fontSize,
          }}
          onClick={handleExport}
        >
          <DownloadIcon sx={{ fontSize: '16px', marginRight: 0.5 }} />
          Export
        </Button>
        <Button
          variant="contained"
          onClick={handleAddVendorClick}
          sx={{
            paddingRight: 2,
            display: 'flex',
            height: '36px',
            alignItems: 'center',
            justifyContent: 'center',
            width: { xs: '100%', md: '300px' },
            fontWeight: theme.typography.button.fontWeight,
            fontSize: theme.typography.button.fontSize,
          }}
        >
          <AddIcon sx={{ fontSize: '16px', marginRight: 0.5 }} />
          Add New Vendor
        </Button>
      </Box>
      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <Table sx={{ width: '100%', minWidth: 900, borderCollapse: 'collapse' }}>
            <TableHead sx={{ backgroundColor: '#f4f4f4' }}>
              <TableRow>
                <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</TableCell>
                <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Shop Name</TableCell>
                <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Vendor Name</TableCell>
                <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Account Manager Info</TableCell>
                <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</TableCell>
                <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Total Product</TableCell>
                <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Total Orders</TableCell>
                <TableCell sx={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vendors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan="8" sx={{ textAlign: 'center', padding: '20px' }}>
                    <Box>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                vendors.map((vendor, index) => (
                  <TableRow key={vendor.id}>
                    <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {index + 1}
                    </TableCell>
                    <TableCell
                      sx={{
                          padding: '12px 16px',
                          borderBottom: '1px solid #f0f0f0',
                          fontSize: theme.typography.body2.fontSize,
                          display: 'flex',
                          alignItems: 'center',
                      }}
                      >
                      <img
                          src={vendor.imageUrl}
                          alt={vendor.shopName}
                          style={{ width: '40px', height: '40px', borderRadius: '50%', marginRight: '10px' }}
                      />
                      <span>{vendor.shopName}</span>
                      {vendor.is_trusted === 'Y' && (
                        <VerifiedUser sx={{ color: 'primary.main', marginLeft: 0.5, fontSize: 15 }} />
                      )}
                      {vendor.is_verified === 'Y' && (
                        <Verified sx={{ color: 'primary.main', marginLeft: 0.5, fontSize: 15 }} />
                      )}
                    </TableCell>
                    <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                        {vendor.name}
                    </TableCell>
                    <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                        {vendor.subAdminName}<br/>{vendor.subAdminPhone}
                    </TableCell>
                    <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center', }}>
                      <Box
                        sx={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'center',
                        }}
                      >
                        {vendor.status === 'ACTIVE' ? (
                            <Typography
                              sx={{
                                  paddingY: 0.3,
                                  paddingX: 1.5,
                                  width: 'fit-content',
                                  borderRadius: 1,
                                  backgroundColor: alpha(theme.palette.primary.main, 1),
                                  color: theme.palette.background.paper,
                                  fontSize: theme.typography.h6.fontSize,
                              }}
                              >
                              Active
                            </Typography>
                          ) : (
                            <Typography
                              sx={{
                                  paddingY: 0.3,
                                  paddingX: 1.5,
                                  width: 'fit-content',
                                  borderRadius: 1,
                                  backgroundColor: alpha(theme.palette.error.main, 1),
                                  color: alpha(theme.palette.background.paper, 1),
                                  fontSize: theme.typography.h6.fontSize,
                              }}
                              >
                              Inactive
                            </Typography>
                          )
                        }
                      </Box>
                    </TableCell>
                    <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center', }}>
                      <Box
                        sx={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'center',
                        }}
                      >
                        <Typography
                            sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.primary.main, .2),
                                fontSize: theme.typography.h6.fontSize,
                                fontWeight: theme.typography.h5.fontWeight,
                            }}
                        >
                            {vendor.totalProduct}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>

                      <Box
                        sx={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'center',
                        }}
                      >
                        <Typography
                            sx={{
                                paddingY: 0.3,
                                paddingX: 1.5,
                                width: 'fit-content',
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.primary.main, .2),
                                fontSize: theme.typography.h6.fontSize,
                                fontWeight: theme.typography.h5.fontWeight,
                            }}
                        >
                            {vendor.totalOrders}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      <Button
                          onClick={() => handleViewClick(vendor.id)}
                          color="primary" variant='contained'
                          sx={{
                            backgroundColor: alpha(theme.palette.primary.main, .2),
                            '&:hover': {
                            backgroundColor: alpha(theme.palette.primary.main, 1),
                            color: theme.palette.background.paper,
                          },
                          marginRight: 1, color: theme.palette.text.primary, '&:focus': { outline: 'none'} }}
                      >
                          View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Box>
      </Box>
      {/* Pagination Controls */}
      <Box sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'right' }, alignItems: 'center', marginTop: 2 }}>
        <Button onClick={handlePrevPage} disabled={currentPage === 1} sx={{ marginRight: 1 }}>
          <ArrowBackIcon />
        </Button>
        <Typography variant="body1">
          Page {currentPage} of {totalPages}
        </Typography>
        <Button onClick={handleNextPage} disabled={currentPage === totalPages} sx={{ marginLeft: 1 }}>
          <ArrowForwardIcon />
        </Button>
      </Box>
    </Box>
  );
}

VendorListTable.propTypes = {
  vendors: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      shopName: PropTypes.string,
      contactInfo: PropTypes.string,
      imageUrl: PropTypes.string,
      status: PropTypes.string,
      totalProduct: PropTypes.number,
      totalOrders: PropTypes.number,
      is_trusted: PropTypes.string, // Add is_trusted to propTypes
      subAdminName: PropTypes.string, // Add subAdminName to propTypes
    })
  ).isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
  subAdmins: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
    searchQueryCriteria: PropTypes.string,
    searchQueryValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    is_expiring_soon: PropTypes.string,
};

export default VendorListTable;
