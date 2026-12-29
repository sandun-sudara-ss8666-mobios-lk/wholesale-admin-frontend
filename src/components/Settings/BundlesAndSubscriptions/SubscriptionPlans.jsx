import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Grid,
  Typography,
} from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

import { apiPost } from "../../../api/apiManager";
import { useUserId } from "../../../hooks/useUserData";
import PackageCard from "./PackageCard";
import { normalizeActiveSubscriptionPlans } from "./subscriptionPlanDisplay";

const PAGE_SIZE = 20;

const SubscriptionPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const vendorId = useUserId();

  useEffect(() => {
    const controller = new AbortController();

    const fetchSubscriptionPlans = async () => {
      if (!vendorId) return;

      try {
        setLoading(true);
        setError(null);
        const response = await apiPost({
          path: "/subscription-plan/list",
          requestBody: {
            page: currentPage,
            limit: PAGE_SIZE,
            is_active: true,
          },
          signal: controller.signal,
        });

        if (response.data.status !== 201) {
          throw new Error(response.data.message || "Failed to fetch subscription plans");
        }

        const apiData = response.data.data;
        setPlans(normalizeActiveSubscriptionPlans(apiData.data));
        setTotalPages(apiData.totalPages || 1);
      } catch (err) {
        if (err.name !== "AbortError" && err.name !== "CanceledError") {
          setError(err.message || "Failed to fetch subscription plans");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchSubscriptionPlans();

    return () => controller.abort();
  }, [vendorId, currentPage]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: "center" }}>
        <Typography color="error">{error}</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth={false} disableGutters sx={{ mt: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Choose your plan
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Compare included features and select the right plan for your store.
      </Typography>
      <Grid container spacing={2.5} alignItems="stretch">
        {plans.length > 0 ? (
          plans.map((pkg) => (
            <Grid item key={pkg.id} xs={12} md={6} xl={4}>
              <PackageCard pkg={pkg} />
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Alert severity="info">No subscription plans are available at the moment.</Alert>
          </Grid>
        )}
      </Grid>
      {plans.length > 0 && totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4, gap: 2 }}>
          <Button
            onClick={() => setCurrentPage((previousPage) => Math.max(1, previousPage - 1))}
            disabled={currentPage === 1}
          >
            <ArrowBackIosIcon />
          </Button>
          <Typography variant="body1" sx={{ alignSelf: "center" }}>
            Page {currentPage} of {totalPages}
          </Typography>
          <Button
            onClick={() => setCurrentPage((previousPage) => previousPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ArrowForwardIosIcon />
          </Button>
        </Box>
      )}
    </Container>
  );
};

export default SubscriptionPlans;
