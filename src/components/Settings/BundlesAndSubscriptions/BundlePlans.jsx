import { useEffect, useState } from 'react';
import { Container, Grid, Typography, CircularProgress, Alert } from '@mui/material';
import BundleCard from './BundleCard';
import { apiPost } from '../../../api/apiManager';

const BundlePlans = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchBundles = async () => {
            try {
                const response = await apiPost({
                    path: '/bundle-package/list',
                    requestBody: { page: 1, limit: 10 },
                });
                if (Array.isArray(response.data?.data?.data)) {
                    const filteredPackages = response.data.data.data.filter(pkg => pkg.is_hidden === "N");
                    setPackages(filteredPackages);
                } else {
                    throw new Error('Invalid response format: Expected an array');
                }
            } catch (err) {
                setError(err.message || 'Failed to load bundles');
            } finally {
                setLoading(false);
            }
        };

        fetchBundles();
    }, []);

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Typography variant="h4" gutterBottom align="center">
                Bundle Packages
            </Typography>
            <Typography variant="body1" align="center" paragraph>
                Choose from a variety of bundle plans designed to fit your needs.
            </Typography>

            {loading && <CircularProgress sx={{ display: 'block', margin: 'auto' }} />}
            {error && <Alert severity="error">{error}</Alert>}

            <Grid container spacing={3} justifyContent="center">
                {!loading && !error && packages.length > 0 && packages.map((pkg, index) => (
                    <Grid item key={index} xs={12} sm={6} md={4}>
                        <BundleCard pkg={
                            {
                                id: pkg.id,
                                title: pkg.bundle_package_name,
                                price: pkg.price,
                                package_color: pkg.package_color,
                                product_count: pkg.product_count,
                                feature_product_count: pkg.feature_product_count,
                                banner_count: pkg.banner_count,
                                isActive: pkg.isActive,
                            }
                        } />
                    </Grid>
                ))}
                {/* Display if no packages are available */}
                {!loading && !error && packages.length === 0 && (
                    <Grid item xs={12}>
                        <Alert severity="info">No bundles available at the moment.</Alert>
                    </Grid>
                )}
            </Grid>
        </Container>
    );
};

export default BundlePlans;
