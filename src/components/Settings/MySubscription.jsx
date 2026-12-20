import { useEffect, useState } from 'react';
import { Box, Typography, useTheme, Grid, CircularProgress } from "@mui/material";
import { CrownIcon } from "lucide-react";
import SubscriptionPlans from "./BundlesAndSubscriptions/SubscriptionPlans";
import PackageCard from "./BundlesAndSubscriptions/PackageCard";
import { apiPost } from '../../api/apiManager';
import { useUserId } from '../../hooks/useUserData';
import { useBillingDate } from '../../hooks/useSpecialData';
import { normalizeSubscriptionPlan } from './BundlesAndSubscriptions/subscriptionPlanDisplay';

function MySubscription() {
    const theme = useTheme();
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const vendorId = useUserId();
    const billingDate = useBillingDate();

    useEffect(() => {
        if (vendorId && billingDate) {
            const fetchSubscriptionData = async () => {
                try {
                    const response = await apiPost({
                      path: '/vendor/view',
                      requestBody: { id: vendorId }
                    });
                    if (response.status === 201) {
                        const subscriptionData = response.data.data.subscriptionPlan;

                        // Calculate the expireDate by adding subscription days to billing date
                        const expireDate = new Date(billingDate);
                        expireDate.setDate(expireDate.getDate() + subscriptionData.subscription_days);

                        // Calculate the payment reminder date
                        const paymentReminderDate = new Date(expireDate);
                        paymentReminderDate.setDate(expireDate.getDate() - subscriptionData.payment_reminder_days);

                        // Calculate the grace period end date
                        const gracePeriodEndDate = new Date(expireDate);
                        gracePeriodEndDate.setDate(expireDate.getDate() + subscriptionData.grace_period_days);

                        // Format the dates to DD/MM/YYYY
                        const formatDate = (date) => {
                            const day = String(date.getDate()).padStart(2, '0');
                            const month = String(date.getMonth() + 1).padStart(2, '0');
                            const year = date.getFullYear();
                            return `${day}/${month}/${year}`;
                        };

                        const formattedExpireDate = formatDate(expireDate);
                        const formattedPaymentReminderDate = formatDate(paymentReminderDate);
                        const formattedGracePeriodEndDate = formatDate(gracePeriodEndDate);

                        const mappedPackage = {
                            ...normalizeSubscriptionPlan(subscriptionData),
                            isActive: true,
                            expireDate: formattedExpireDate,
                            paymentReminderDate: formattedPaymentReminderDate,
                            gracePeriodEndDate: formattedGracePeriodEndDate,
                        };
                        setPackages([mappedPackage]);
                    }
                } catch (error) {
                    console.error('Error fetching subscription data:', error);
                } finally {
                    setLoading(false);
                }
            };

            fetchSubscriptionData();
        }
    }, [vendorId, billingDate]);

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <Typography
                            sx={{
                                fontSize: theme.typography.h6.fontSize,
                                fontWeight: theme.typography.h6.fontWeight,
                                display: "flex",
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 1,
                                marginY: 1,
                            }}
                        >
                            <CrownIcon /> My Subscription
                        </Typography>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            <Grid container spacing={3} justifyContent="left">
                                {packages.map((pkg, index) => (
                                    <Grid item key={index} xs={12} sm={6} md={4}>
                                        <PackageCard pkg={pkg} />
                                    </Grid>
                                ))}
                            </Grid>
                            <SubscriptionPlans />
                        </Box>
                    </Box>
                </>
            )}
        </Box>
    );
}

export default MySubscription;
