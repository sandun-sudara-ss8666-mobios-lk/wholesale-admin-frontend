import {useEffect, useState} from 'react';
import {Container, Box, Typography, Grid} from '@mui/material';
import {ViewCompactAlt} from '@mui/icons-material';
import VendorSubscriptionsTable from '../../../components/Subscriptions/VendorSubscriptionsTable';
import {apiPost} from '../../../api/apiManager';
import {useForm} from 'react-hook-form';
import {useUserId, useUserType} from '../../../hooks/useUserData';
import {useLocation} from "react-router-dom";

function VendorSubscription() {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [paymentStatus, setPaymentStatus] = useState('');
    const location = useLocation();
    const isRefresh = location.state?.isRefresh;

    const {control} = useForm({
        defaultValues: {
            dropdown: '',
        },
    });
    const userId = useUserId();
    const userType = useUserType();

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await apiPost({
                path: '/payments/list',
                // path :'vendor/subscription/list',
                requestBody: {
                    name: '',
                    page,
                    limit: 10,
                    payment_status: paymentStatus,
                    data_type: "SUBSCRIPTION",
                    sub_admin_id: userType === "Sub Admin" ? userId : null,
                },
                // requestBody: {
                //     "status":"",
                //     "sub_admin_id": "",
                //     "shop_name": "",
                //     "sort_by": "LATEST_SELLER",
                //     "page": "1",
                //     "limit": "20"
                // },
            });

            if (response.status === 200 || response.status === 201) {
                const result = response.data?.data || {};
                const data = Array.isArray(result.data) ? result.data : [];
                setPackages(data);
                setTotalPages(Math.ceil((result.total || 0) / 10));
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page, paymentStatus]);

    useEffect(() => {
        if (isRefresh) {
            fetchData();
        }
    }, [isRefresh]);

    const handlePageChange = (newPage) => {
        setPage(newPage);
    };

    const handlePaymentStatusChange = (newStatus) => {
        setPaymentStatus(newStatus);
        setPage(1);
    };

    return (
        <Container sx={{minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: {xs: 2}}}>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2}}>
                <ViewCompactAlt sx={{fontSize: 30}}/>
                <Typography variant="h5" color="textPrimary">
                    Vendor Subscription
                </Typography>
            </Box>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <VendorSubscriptionsTable
                        packages={packages}
                        loading={loading}
                        totalPages={totalPages}
                        page={page}
                        onPageChange={handlePageChange}
                        control={control}
                        paymentStatus={paymentStatus}
                        onPaymentStatusChange={handlePaymentStatusChange}
                        fetchData={fetchData}
                    />
                </Grid>
            </Grid>
        </Container>
    );
}

export default VendorSubscription;
