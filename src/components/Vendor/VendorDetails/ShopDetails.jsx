import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Rating,
    Typography,
} from "@mui/material";
import {useTheme} from "@mui/material/styles";
import PropTypes from "prop-types";
import InformationSection from "./InformationSection";
import {useEffect, useState} from "react";
import {apiPost} from "../../../api/apiManager";
import {showAlterToast} from "../../../utils/swalHelper.js";
import {useForm} from "react-hook-form";
import MTextField from "../../MarketTextField/MTextField";
import CertificateStatus from "./CertificateStatus";
import {useUserType} from "../../../hooks/useUserData";
import {Verified, VerifiedUser} from "@mui/icons-material";

function ShopDetails({ showInformationSection = false, vendorInfo }) {
  const theme = useTheme();
  const userType = useUserType();
  const [avatarImage, setAvatarImage] = useState("");
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [currentStatus, setCurrentStatus] = useState(
    vendorInfo?.status || "INACTIVE"
  );
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUpdatingTrust, setIsUpdatingTrust] = useState(false);
  const [isUpdatingVerification, setIsUpdatingVerification] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [isTrusted, setIsTrusted] = useState(vendorInfo?.is_trusted === "Y");
  const [isVerified, setIsVerified] = useState(vendorInfo?.is_verified === "Y");

  const { control, handleSubmit, reset } = useForm();



  useEffect(() => {
    if (vendorInfo?.shop?.image) {
      const BASE_URL = import.meta.env.VITE_BASE_URL;
      setAvatarImage(`${BASE_URL}/media/${vendorInfo.shop.image}?type=profile`);
    }
  }, [vendorInfo]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await apiPost({
          path: "/vendor-review/get",
          requestBody: {
            vendor_id: vendorInfo.id,
          },
        });
        if (
          (response.data.status === 201 || response.data.status === 200) &&
          Array.isArray(response.data.data)
        ) {
          setReviews(response.data.data);
          const totalRating = response.data.data.reduce(
            (sum, review) => sum + review.rating,
            0
          );
          const avgRating = totalRating / response.data.data.length;
          setAverageRating(avgRating);
        } else {
          console.error(response.data.message || "Failed to fetch products.");
        }
      } catch (err) {
        console.error("API Fetch Error:", err);
      }
    };
    fetchReviews();
  }, [vendorInfo.id]);

  const handleViewLiveClick = () => {
    const slug = vendorInfo?.shop?.slug || "";
    if (!slug) return;
    const customerUrl = import.meta.env.VITE_CUSTOMER_URL || "https://dev.shop.bizbuddy.lk/";
    let externalUrl;
    try {
      const url = new URL(customerUrl);
      externalUrl = `${url.protocol}//${slug}.${url.host}`;
    } catch {
      externalUrl = `https://${slug}.dev.shop.bizbuddy.lk`;
    }
    window.open(externalUrl, "_blank");
  };

  const handleStatusChange = async (data) => {
    const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setIsUpdatingStatus(true);
    try {
      const response = await apiPost({
        path: "/vendor/status/update",
        requestBody: {
          vendor_id: vendorInfo.id,
          status: newStatus,
          ...(newStatus === "INACTIVE" && { reason: data.reason }),
        },
      });
      if (response.data.status === 200 || response.data.status === 201) {
        setCurrentStatus(newStatus);
          showAlterToast({
          icon: "success",
          title: response.data.message || "Vendor status changed successfully",
        }).then(() => window.location.reload());
      } else {
        showAlterToast({ icon: "error", title: response.data.message || "Failed to update vendor status" });
      }
    } catch (err) {
      showAlterToast({ icon: "error", title: err.response?.data?.message || "Failed to update vendor status" });
    } finally {
      setIsUpdatingStatus(false);
      setOpenModal(false);
      reset();
    }
  };

  const handleSuspendClick = () => {
    setOpenModal(true);
  };

  const handleVerifyClick = async () => {
    setIsUpdatingTrust(true);
    const newTrustStatus = isTrusted ? "N" : "Y";
    try {
      const response = await apiPost({
        path: "/vendor/trust/update",
        requestBody: {
          vendor_id: vendorInfo.id,
          status: newTrustStatus,
        },
      });
      if (response.data.status === 200 || response.data.status === 201) {
          showAlterToast({
          icon: "success",
          title: isTrusted
            ? "Vendor Untrusted successfully"
            : "Vendor Trusted successfully",
        });
        setIsTrusted(!isTrusted);
      } else {
          showAlterToast({
          icon: "error",
          title: "Failed to update vendor trust status",
          text: response.data.message || "An error occurred",
        });
      }
    } catch (err) {
        showAlterToast({
        icon: "error",
        title: "API Error",
        text: "An error occurred while updating the vendor trust status",
      });
      console.error("API Error:", err);
    } finally {
      setIsUpdatingTrust(false);
    }
  };

  const handleVerificationClick = async () => {
    setIsUpdatingVerification(true);
    const newVerificationStatus = isVerified ? "N" : "Y";
    try {
      const response = await apiPost({
        path: "/vendor/verify/update",
        requestBody: {
          vendor_id: vendorInfo.id,
          status: newVerificationStatus,
        },
      });
      if (response.data.status === 200 || response.data.status === 201) {
          showAlterToast({
          icon: "success",
          title: isVerified
            ? "Vendor Unverified successfully"
            : "Vendor Verified successfully",
        });
        setIsVerified(!isVerified);
      } else {
          showAlterToast({
          icon: "error",
          title: "Failed to update vendor verification status",
          text: response.data.message || "An error occurred",
        });
      }
    } catch (err) {
        showAlterToast({
        icon: "error",
        title: "API Error",
        text: "An error occurred while updating the vendor verification status",
      });
      console.error("API Error:", err);
    } finally {
      setIsUpdatingVerification(false);
    }
  };

  if (!vendorInfo) {
    return <CircularProgress />;
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        columnGap: 3,
        backgroundColor: "white",
        boxShadow: 1,
        borderRadius: 2,
        padding: { xs: 2, sm: 3 },
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", xl: "row" },
          gap: 3,
          justifyContent: "space-between",
        }}
      >
        <Box
          sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2, alignItems: { xs: "flex-start", sm: "center" }, width: { xs: "100%", xl: "50%" }, minWidth: 0 }}
        >
          <Box sx={{ width: { xs: 120, sm: 160, xl: 200 }, flexShrink: 0, aspectRatio: "1" }}>
            <img
              src={avatarImage}
              alt="Shop Logo"
              style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 8 }}
            />
          </Box>
          <Box sx={{ flex: 1, width: { xs: "100%", sm: "auto" }, minWidth: 0, overflowWrap: "anywhere" }}>
            <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}>
              <Typography variant="h5" fontWeight="bold" sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}>
                {vendorInfo?.shop?.name}
              </Typography>
              {isTrusted && (
                <VerifiedUser
                  sx={{ color: "primary.main", marginLeft: 1 }}
                  fontSize="small"
                />
              )}
              {isVerified && (
                <Verified
                  sx={{ color: "primary.main", marginLeft: 1 }}
                  fontSize="small"
                />
              )}
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 0.5,
                mt: 1,
                mb: 1,
                color: "text.secondary",
              }}
            >
              <Rating
                name="read-only"
                value={averageRating}
                precision={0.1}
                readOnly
                size="small"
              />
              <Typography variant="body2" sx={{ ml: 1 }}>
                {averageRating.toFixed(1)} | {reviews.length} Reviews | 10,000+
                Sold
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {vendorInfo?.shop?.description}
            </Typography>
            {userType === "Admin" && <CertificateStatus vendorId={vendorInfo.id} />}
            <Button
              variant="contained"
              color="primary"
              sx={{
                fontSize: theme.typography.button.fontSize,
                fontWeight: theme.typography.button.fontWeight,
              }}
              onClick={handleViewLiveClick}
            >
              View Live
            </Button>
          </Box>
        </Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            width: { xs: "100%", xl: "50%" },
            minWidth: 0,
          }}
        >
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, flexWrap: "wrap", justifyContent: { sm: "flex-end" }, gap: 1.5 }}>
            <Button
              variant="contained"
              color={vendorInfo?.status === "INACTIVE" ? "primary" : "error"}
              onClick={
                vendorInfo?.status === "ACTIVE"
                  ? handleSuspendClick
                  : () => handleStatusChange({ reason: "" })
              }
              disabled={isUpdatingStatus || userType !== "Admin"}
              sx={{
                fontSize: theme.typography.button.fontSize,
                fontWeight: theme.typography.button.fontWeight,
              }}
            >
              {/* {vendorInfo?.status === 'ACTIVE' ? 'Suspend this Vendor' */}
              {vendorInfo?.status === "ACTIVE"
                ? "Deactivate this Vendor"
                : "Activate this Vendor"}
            </Button>
            <Button
              variant="contained"
              color={isTrusted ? "warning" : "success"}
              onClick={handleVerifyClick}
              disabled={isUpdatingTrust}
              sx={{
                fontSize: theme.typography.button.fontSize,
                fontWeight: theme.typography.button.fontWeight,
              }}
            >
              {isTrusted ? "Mark as Untrusted" : "Trust This Vendor"}
            </Button>
            <Button
              variant="contained"
              color="info"
              onClick={handleVerificationClick}
              disabled={isUpdatingVerification}
              sx={{
                fontSize: theme.typography.button.fontSize,
                fontWeight: theme.typography.button.fontWeight,
              }}
            >
              {isVerified ? "Mark as Unverified" : "Verify this Vendor"}
            </Button>
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              gap: { xs: 2, md: 4 },
              width: "100%",
              flex: 1,
              py: 2,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Box sx={{ textAlign: "center", flex: 1, minWidth: 0 }}>
              <Typography variant="h6" color="primary">
                Total Products
              </Typography>
              <Typography
                variant="h2"
                fontWeight="bold"
                color="primary"
                sx={{ marginTop: 1, fontSize: { xs: "2.5rem", sm: "3.75rem" } }}
              >
                {vendorInfo?.product_count}
              </Typography>
            </Box>
            <Box sx={{ textAlign: "center", flex: 1, minWidth: 0 }}>
              <Typography variant="h6" color="primary">
                Total Orders
              </Typography>
              <Typography
                variant="h2"
                fontWeight="bold"
                color="primary"
                sx={{ marginTop: 1, fontSize: { xs: "2.5rem", sm: "3.75rem" } }}
              >
                {vendorInfo?.order_count}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
      {showInformationSection && (
        <Box sx={{ width: "100%" }}>
          <InformationSection vendorData={vendorInfo} />
        </Box>
      )}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        sx={{
          "& .MuiDialog-container": {
            "& .MuiPaper-root": {
              width: "100%",
              maxWidth: "600px",
            },
          },
        }}
      >
        <DialogTitle>Suspend Vendor</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit(handleStatusChange)}>
            <MTextField
              name="reason"
              control={control}
              label="Reason for Suspension"
              required
              placeholder="Enter the reason for suspension"
            />
            <DialogActions>
              <Button onClick={() => setOpenModal(false)}>Cancel</Button>
              <Button type="submit" color="error">
                Suspend
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
    </Box>
  );
}

ShopDetails.propTypes = {
  showInformationSection: PropTypes.bool,
  vendorInfo: PropTypes.object.isRequired,
};

export default ShopDetails;
