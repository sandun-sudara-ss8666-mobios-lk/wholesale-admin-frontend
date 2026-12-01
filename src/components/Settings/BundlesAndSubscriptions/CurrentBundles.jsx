import { Box, Grid } from "@mui/material";
import BundleCard from './BundleCard';
import { useUserId } from '../../../hooks/useUserData';
import { apiPost } from '../../../api/apiManager';
import { useEffect, useState } from 'react';

function CurrentBundles() {
    const [loading, setLoading] = useState(true);
    const [packages, setPackages] = useState([]);
    const vendorId = useUserId();

    useEffect(() => {
        if (vendorId) {
            const fetchSubscriptionData = async () => {
                try {
                    const response = await apiPost({
                        path: '/vendor/bundle/view',
                        requestBody: { vendor_id: vendorId }
                    });
                    if (response.status === 201) {
                        const subscriptionData = response.data.data;

                        const mappedPackages = subscriptionData
                            .filter(item => item.bundlePackage.is_hidden === "N") 
                            .map((item) => {
                                const { bundlePackage } = item;
                                const { created_datetime, bundle_package_days } = bundlePackage;

                                // Convert the created_datetime to a Date object
                                const createdDate = new Date(created_datetime);

                                // Calculate the expireDate by adding bundle_package_days to created_datetime
                                createdDate.setDate(createdDate.getDate() + bundle_package_days);

                                // Format the expireDate to DD/MM/YYYY
                                const day = String(createdDate.getDate()).padStart(2, '0');
                                const month = String(createdDate.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
                                const year = createdDate.getFullYear();
                                const formattedExpireDate = `${day}/${month}/${year}`;

                                return {
                                    title: bundlePackage.bundle_package_name,
                                    price: bundlePackage.price,
                                    product_count: bundlePackage.product_count,
                                    banner_count: bundlePackage.banner_count,
                                    package_color: bundlePackage.package_color,
                                    is_quotation_enabled: bundlePackage.is_quotation_enabled,
                                    is_search_priority_enabled: bundlePackage.is_search_priority_enabled,
                                    isBestValue: false,
                                    isActive: true,
                                    expireDate: formattedExpireDate, // Set formatted expireDate
                                };
                            });

                        setPackages(mappedPackages);
                    }
                } catch (error) {
                    console.error('Error fetching subscription data:', error);
                } finally {
                    setLoading(false);
                }
            };

            fetchSubscriptionData();
        }
    }, [vendorId]);

    return (
        <Box>
            <Grid container spacing={3} justifyContent="center">
                {loading ? (
                    <div>Loading...</div>
                ) : (
                    packages.map((pkg, index) => (
                        <Grid item key={index} xs={12} sm={6} md={4}>
                            <BundleCard pkg={pkg} />
                        </Grid>
                    ))
                )}
            </Grid>
        </Box>
    );
}

export default CurrentBundles;
