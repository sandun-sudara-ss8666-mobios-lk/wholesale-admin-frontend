import {Box, Container, Grid, Typography} from '@mui/material';
import {Subscriptions} from '@mui/icons-material';
import AddBundle from '../../../components/Bundles/AddBundles';
import BundlesTable from '../../../components/Bundles/BundlesTable';
import {useEffect, useState} from 'react';
import {apiPost} from '../../../api/apiManager';
import {confirmDialog, showAlterToast} from '../../../utils/swalHelper.js';

function Bundles() {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBundles = async (currentPage = 1) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiPost({
        path: '/bundle-package/list',
        requestBody: {
          page: currentPage,
          limit: 10,
        },
      });

      if (response.status === 201) {
        const filteredBundles = response.data.data.data.filter(bundle => bundle.is_hidden === "N");
        setBundles(filteredBundles);
        setTotalPages(response.data.data.totalPages || 1);
      } else {
        setError('Failed to fetch bundles.');
        showAlterToast({
          icon: 'error',
          title: 'Failed to fetch bundles.'
        });
      }
    } catch {
      setError('An error occurred while fetching bundles.');
      showAlterToast({
        icon: 'error',
        title: 'An error occurred while fetching bundles.'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBundles(page);
  }, [page]);

  const handleBundleCreated = () => {
    fetchBundles(page); // Refresh the table
  };

  const handleDeleteBundle = async (bundle) => {
    const result = await confirmDialog({
      title: 'Are you sure?',
      text: `You are about to delete ${bundle.bundle_package_name}. This action cannot be undone.`,
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        const response = await apiPost({
          path: '/bundle-package/delete',
          requestBody: { id: bundle.id },
        });

        if (response.status === 201) {
          showAlterToast({
            icon: 'success',
            title: 'The bundle has been deleted.'
          });
          fetchBundles(page);
        } else {
          showAlterToast({
            icon: 'error',
            title: response.data.message || 'Failed to delete the bundle.'
          });
        }
      } catch (err) {
        showAlterToast({
          icon: 'error',
          title: err.response?.data?.message || 'An error occurred while deleting the bundle.'
        });
      }
    }
  };

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <Subscriptions sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Bundles
        </Typography>
      </Box>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <AddBundle onBundleCreated={handleBundleCreated} />
        </Grid>
        <Grid item xs={12}>
          <BundlesTable
            bundles={bundles}
            loading={loading}
            error={error}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
            fetchBundles={fetchBundles}
            onDeleteBundle={handleDeleteBundle} // Pass the delete handler
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default Bundles;
