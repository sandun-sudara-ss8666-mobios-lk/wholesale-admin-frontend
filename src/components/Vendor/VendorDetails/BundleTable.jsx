import {Box, Button, CircularProgress, Container, Grid, Typography, useTheme} from "@mui/material";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import BundleCard from '../../Settings/BundlesAndSubscriptions/BundleCard';
import PropTypes from 'prop-types';
import {apiPost} from '../../../api/apiManager';
import {useEffect, useState} from 'react';
import NoData from '../../../assets/images/nodata.png'; // Ensure the path is correct
import {showAlterToast} from "../../../utils/swalHelper.js";

function BundleTable({ plans, loading, error, currentPage, setCurrentPage, totalPages, vendorInfo }) {
  const theme = useTheme();
  const [bundlePackages, setBundlePackages] = useState([]); // Store multiple bundle packages

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        const response = await apiPost({
          path: '/vendor/bundle/view',
          requestBody: {
            vendor_id: vendorInfo.id,
          },
        });

        console.log("Fetched API Response: ", response); // Log entire response to inspect it

        if (response.data.status === 201) {
          const fetchedBundlePackages = response.data.data
            .filter(item => item.bundlePackage.is_hidden === "N") // Filter bundles
            .map(item => item.bundlePackage);
          setBundlePackages(fetchedBundlePackages); // Set all the bundle packages
        } else {
          console.error('Failed to fetch vendor data:', response.data.message);
        }
      } catch (err) {
        console.error('API Fetch Error:', err);
      }
    };

    fetchVendorData();
  }, [vendorInfo.id]);

  const handleAssign = async (pkg) => {
    try {
      const response = await apiPost({
        path: '/vendor/bundle/add',
        requestBody: {
          vendor_id: vendorInfo.id,
          bundle_package_id: pkg.id,
        },
      });

      if (response.data.status === 201) {
        showAlterToast({
          icon: 'success',
          text: 'Bundle plan assigned successfully!',
        });
        console.log('Bundle plan assigned:', response.data.data);

        window.location.reload();
      } else {
        showAlterToast({
          icon: 'error',
          text: response.data.message || 'Failed to assign Bundle plan.',
        });
        console.error('Failed to assign Bundle plan:', response.data.message);
      }
    } catch (err) {
      showAlterToast({
        icon: 'error',
        title: err.message || 'An error occurred while assigning the Bundle plan.',
      });
      console.error('API Fetch Error:', err);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <Typography color="error">{error}</Typography>
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
          sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: 600,
          }}
        >
          Current Bundle Package
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', marginTop: 2 }}>
        <Grid container spacing={3} justifyContent="left">
          {bundlePackages.length > 0 ? (
            bundlePackages.map((pkg, index) => (
              <Grid item key={index} xs={12} sm={6} md={3}>
                <BundleCard
                  pkg={{
                    title: pkg?.bundle_package_name,
                    price: pkg?.price,
                    product_count: pkg?.product_count,
                    banner_count: pkg?.banner_count,
                    package_color: pkg?.package_color,
                    is_quotation_enabled: pkg?.is_quotation_enabled || false,
                    is_search_priority_enabled: pkg?.is_search_priority_enabled || false,
                    isBestValue: false,
                    isActive: true,
                    expireDate: pkg?.expireDate || "N/A",
                  }}
                  onAssign={() => handleAssign(pkg)}
                />
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <img src={NoData} alt="No Data" style={{ maxWidth: '100%', height: 'auto' }} />
                <Typography variant="body1" color="textSecondary" sx={{ mt: 2 }}>
                  No Bundles Active
                </Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 2,
        }}
      >
        <Typography
          sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: 600,
          }}
        >
          Other Bundle Plans
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', marginTop: 2 }}>
        <Grid container spacing={3} justifyContent="left">
          {plans.map((pkg, index) => (
            <Grid item key={index} xs={12} sm={6} md={3}>
              <BundleCard
                pkg={pkg}
                onAssign={handleAssign}
              />
            </Grid>
          ))}
        </Grid>
        {/* Pagination Controls */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, gap: 2 }}>
          <Button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            <ArrowBackIosIcon />
          </Button>
          <Typography variant="body1" sx={{ alignSelf: 'center' }}>
            Page {currentPage} of {totalPages}
          </Typography>
          <Button
            onClick={() => setCurrentPage(prev => prev + 1)}
            disabled={currentPage === totalPages}
          >
            <ArrowForwardIosIcon />
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

BundleTable.propTypes = {
  plans: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  currentPage: PropTypes.number.isRequired,
  setCurrentPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  vendorInfo: PropTypes.object.isRequired,
};

export default BundleTable;
