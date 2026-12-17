import {
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { CurrencyExchangeOutlined } from "@mui/icons-material";
import SubscriptionDetails from "../../../components/Subscriptions/Details/SubscriptionDetails";
import VendorDetails from "../../../components/Subscriptions/Details/VendorDetails";
import ShopDetails from "../../../components/Subscriptions/Details/ShopDetails";
import PaymentDetails from "../../../components/Subscriptions/Details/PaymentDetails";
import { apiPost } from "../../../api/apiManager";
import { confirmDialog, showAlterToast } from "../../../utils/swalHelper.js";

function VendorSubscriptionView() {
  const { id } = useParams();
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [approveLoading, setApproveLoading] = useState(false);
  const [rejectLoading, setRejectLoading] = useState(false);
  const BASE_URL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPaymentData = async () => {
      try {
        const response = await apiPost({
          path: "/payments/view",
          requestBody: { id: parseInt(id) },
        });

        if (response.status === 201) {
          setPaymentData(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch subscription:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentData();
  }, [id]);

  const handleApprove = async () => {
    const result = await confirmDialog({
      title: "Are you sure?",
      text: "You are about to approve this subscription.",
      icon: "question",
      confirmButtonText: "Yes, approve it!",
      cancelButtonText: "No, cancel!",
    });

    if (result.isConfirmed) {
      setApproveLoading(true);
      try {
        const response = await apiPost({
          path: "/payments/approve",
          requestBody: { paymeni_id: parseInt(id), status: "SUCCESS" },
        });

        if (response.status === 200 || response.status === 201) {
          showAlterToast({
            icon: "success",
            title:
              response.data.message || "Subscription approved successfully!",
          });
          navigate("/vendor-subscription", {
            state: { isRefresh: true },
          });
        } else {
          showAlterToast({
            icon: "error",
            title: response.data.message || "Failed to approve subscription.",
          });
        }
      } catch (error) {
        console.error("Error approving subscription:", error);
        showAlterToast({
          icon: "error",
          title:
            error.response?.data?.message ||
            "An error occurred while approving the subscription.",
        });
      } finally {
        setApproveLoading(false);
      }
    }
  };

  const handleReject = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setRejectionReason("");
  };

  const handleSubmitRejection = async () => {
    setRejectLoading(true);
    try {
      const response = await apiPost({
        path: "/payments/approve",
        requestBody: {
          paymeni_id: parseInt(id),
          status: "FAILED",
          payment_reject_note: rejectionReason,
        },
      });

      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: "success",
          title: response.data.message || "Subscription rejected successfully!",
        });
        navigate("/vendor-subscription", {
          state: { isRefresh: true },
        });
      } else {
        showAlterToast({
          icon: "error",
          title: response.data.message || "Failed to reject subscription.",
        });
      }
    } catch (error) {
      console.error("Error rejecting subscription:", error);
      showAlterToast({
        icon: "error",
        title:
          error.response?.data?.message ||
          "An error occurred while rejecting the subscription.",
      });
    } finally {
      setRejectLoading(false);
      handleClose();
    }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  const subscription = paymentData?.subscription;
  const vendor = paymentData?.vendor;
  const shop = paymentData?.vendor?.shop;
  const payment = paymentData;

  return (
    <Container
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
      }}
    >
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: 2 }}
      >
        <CurrencyExchangeOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Vendor Subscription Details
        </Typography>
      </Box>

      <Grid container spacing={2} sx={{ height: "100%" }}>
        <Grid item xs={12} md={4} sx={{ display: "flex", flexDirection: "column" }}>
          <SubscriptionDetails
            id={String(subscription.id)}
            name={subscription?.subscription_name}
            price={subscription?.price}
            setupPrice={subscription?.setup_price}
            duration={subscription?.subscription_days}
            features={{
              ...Object.fromEntries((subscription?.plan_features ?? [])
                .filter(row => ['product_limit', 'banner_limit'].includes(row.feature.feature_key))
                .map(row => [row.feature.name, row.value_integer])),
              is_quotation_enabled: subscription?.is_quotation_enabled,
              is_store_enabled: subscription?.is_store_enabled,
              is_verified_badge_enabled:
                subscription?.is_verified_badge_enabled,
            }}
          />
        </Grid>

        <Grid item xs={12} md={4} sx={{ display: "flex", flexDirection: "column" }}>
          <VendorDetails
            id={vendor?.id}
            name={`${vendor?.f_name} ${vendor?.l_name}`}
            phone={vendor?.phone}
            email={vendor?.email}
            image={`${BASE_URL}/media/${vendor?.image}?type=profile`}
          />
        </Grid>

        <Grid item xs={12} md={4} sx={{ display: "flex", flexDirection: "column" }}>
          <ShopDetails
            id={shop?.id}
            name={shop?.name}
            contact={shop?.contact}
            email={vendor?.email}
            address={`${shop?.address_line1},${shop?.address_line2},${shop?.city},${shop.district},${shop.zip_code}.`}
            image={`${BASE_URL}/media/${shop?.image}?type=profile`}
          />
        </Grid>

        <Grid item xs={12} style={{ display: "flex", flexDirection: "column" }}>
          <PaymentDetails
            id={payment?.id}
            paySlip={`${BASE_URL}/media/${encodeURIComponent(payment?.ref_image)}?type=payment`}
            // paySlip={
            //           payment?.ref_image
            //             ? `${BASE_URL}/media/${encodeURIComponent(payment.ref_image)}?type=payment`
            //             : ''
            //         }
            remark={payment?.remark}
            paymentMethod={payment?.payment_method}
            // amount={payment?.amount}
            // status={payment?.payment_status}
            // date={payment?.created_at}
            // transactionId={payment?.transaction_id}
          />
        </Grid>
        {payment?.payment_status === "PENDING" && (
          <Grid
            item
            xs={12}
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "flex-end",
              gap: { xs: 1.5, md: "2px" },
              mt: { xs: 2, md: "2px" },
            }}
          >
            <Button
              variant="contained"
              color="success"
              onClick={handleApprove}
              disabled={approveLoading}
              startIcon={approveLoading ? <CircularProgress size={20} /> : null}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Approve
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleReject}
              disabled={rejectLoading}
              startIcon={rejectLoading ? <CircularProgress size={20} /> : null}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              Reject
            </Button>
          </Grid>
        )}
      </Grid>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Reject Subscription</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Please provide a reason for rejecting the subscription.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="rejectionReason"
            label="Rejection Reason"
            type="text"
            fullWidth
            variant="standard"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={rejectLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmitRejection} disabled={rejectLoading}>
            {rejectLoading ? <CircularProgress size={20} /> : "Submit"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default VendorSubscriptionView;
