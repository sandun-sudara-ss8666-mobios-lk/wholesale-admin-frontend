import { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  Modal,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
} from "@mui/material";
import {
  ArrowBackIosNew as ArrowBackIosNewIcon,
  ArrowForwardIos as ArrowForwardIosIcon,
  CheckCircleOutline as ApproveIcon,
  Close as CloseIcon,
  CurrencyExchangeOutlined,
  GroupsOutlined as DeliverymanIcon,
  HistoryOutlined as LogIcon,
  HighlightOff as RejectIcon,
  Inventory2Outlined as ProductIcon,
  LocalShippingOutlined as DeliveryIcon,
  OpenInNewOutlined as OpenInNewIcon,
  ReceiptLongOutlined as ReasonIcon,
  StorefrontOutlined as VendorIcon,
} from "@mui/icons-material";
import { apiPost } from "../../api/apiManager";
import { confirmDialog, showAlterToast } from "../../utils/swalHelper";
import ReusableDrawer from "../Drawer/ReusableDrawer";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function formatPrice(price) {
  if (typeof price !== "number" || Number.isNaN(price)) return "N/A";
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function formatStatusLabel(status) {
  if (!status) return "Unknown";
  return String(status)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusChipConfig(status) {
  const normalized = String(status || "").toUpperCase();
  if (normalized === "APPROVED") {
    return { label: "Approved", bgcolor: "#DCFCE7", color: "#15803D" };
  }
  if (normalized === "REJECTED" || normalized === "REJECT") {
    return { label: "Rejected", bgcolor: "#FEE2E2", color: "#B91C1C" };
  }
  if (normalized === "PENDING") {
    return { label: "Pending", bgcolor: "#FEF3C7", color: "#B45309" };
  }
  return {
    label: formatStatusLabel(status),
    bgcolor: "#F1F5F9",
    color: "#475569",
  };
}

function maskEmail(email) {
  if (!email || typeof email !== "string" || !email.includes("@")) {
    return email || "N/A";
  }
  const [username, domain] = email.split("@");
  if (!username) return `@${domain}`;
  if (username.length <= 1) return `${username}@${domain}`;
  return `${username[0]}${"*".repeat(username.length - 1)}@${domain}`;
}

function maskPhoneNumber(phoneNumber) {
  if (!phoneNumber || typeof phoneNumber !== "string") {
    return phoneNumber || "N/A";
  }
  const countryCode = phoneNumber.slice(0, 3);
  const visibleDigits = 3;
  if (phoneNumber.length <= visibleDigits + 3) {
    return phoneNumber;
  }
  const maskedDigits = phoneNumber.slice(3, -visibleDigits).replace(/\d/g, "*");
  const lastDigits = phoneNumber.slice(-visibleDigits);
  return `${countryCode}${maskedDigits}${lastDigits}`;
}

function formatLogDate(dateVal) {
  if (!dateVal) return "—";
  const parsed = new Date(dateVal);
  return Number.isNaN(parsed.getTime()) ? String(dateVal) : parsed.toLocaleString();
}

function SectionCard({ title, icon, action, children }) {
  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        p: { xs: 2, sm: 2.25 },
        borderRadius: 2.5,
        border: "1px solid #E2E8F0",
        bgcolor: "#FFFFFF",
      }}
    >
      {(title || action) && (
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          spacing={1.25}
          sx={{ mb: 1.75 }}
        >
          <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
            {icon && (
              <Box sx={{ display: "flex", color: "#0284C7", flexShrink: 0 }}>{icon}</Box>
            )}
            <Typography variant="subtitle1" fontWeight={700} color="#0F172A">
              {title}
            </Typography>
          </Stack>
          {action}
        </Stack>
      )}
      {children}
    </Card>
  );
}

SectionCard.propTypes = {
  title: PropTypes.node,
  icon: PropTypes.node,
  action: PropTypes.node,
  children: PropTypes.node.isRequired,
};

function InfoRow({ label, value }) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="flex-start"
      spacing={2}
      sx={{ py: 0.4 }}
    >
      <Typography variant="body2" color="#64748B" sx={{ flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        color="#0F172A"
        fontWeight={500}
        textAlign="right"
        sx={{ wordBreak: "break-word" }}
      >
        {value ?? "—"}
      </Typography>
    </Stack>
  );
}

InfoRow.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.node,
};

function mapRefundResponse(data) {
  const orderProduct = data.order_product || {};
  const order = orderProduct.orders || {};
  const product = orderProduct.product || {};
  const shop = product.shop || {};
  const vendor = shop.vendor || {};
  const user = order.user || {};

  const orderTotal = order.total;
  const taxAmount = orderProduct.tax_amount;
  const computedSubtotal =
    typeof orderTotal === "number" && typeof taxAmount === "number"
      ? orderTotal + taxAmount
      : (Number(orderTotal) || 0) + (Number(taxAmount) || 0);

  return {
    refundData: {
      refundId: data.id,
      requestedDate: data.created_datetime
        ? new Date(data.created_datetime).toLocaleString()
        : "N/A",
      status: data.status,
      paymentMethod: order.payment_status,
      orderDetailsLink: `/orders/pending/details/${order.id}`,
    },
    proDetails: {
      id: orderProduct.id,
      ProductName: product.name,
      Quantity: orderProduct.qty,
      TotalPrice: orderTotal,
      TotalDiscount: orderProduct.discount_amount,
      CouponDiscount: 0.0,
      TotalTax: taxAmount,
      Subtotal: computedSubtotal,
      RefundableAmount: computedSubtotal,
      Variation: "Bags-L",
      Status: orderProduct.status,
      ImageUrl: product.thumbnail
        ? `${BASE_URL}/media/${product.thumbnail}?type=brand`
        : "/no-image.png",
    },
    reason: {
      reasonText: data.comment,
      photos: [],
    },
    vendorInfo: {
      shopname: shop.name,
      email: vendor.email,
      phone: shop.contact,
    },
    deliveryman: {
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
    statusChanged: [
      {
        id: 1,
        changedby: "Admin",
        date: data.created_datetime,
        status: "Refund Initiated",
        approved_rejected_note: "Refund request initiated due to damaged product.",
      },
    ],
  };
}

export default function RefundDetailsDrawer({ open, refund, onClose }) {
  const navigate = useNavigate();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const refundId = refund?.refundId ?? refund?.id;

  const fetchRefundDetails = useCallback(async () => {
    if (!open || !refundId) return;
    setLoading(true);
    setError("");
    try {
      const response = await apiPost({
        path: "/refund-request/view",
        requestBody: { id: refundId },
      });
      if ((response.status === 200 || response.status === 201) && response.data?.data) {
        setDetails(mapRefundResponse(response.data.data));
      } else {
        setError("Failed to fetch refund details. Please try again later.");
      }
    } catch (err) {
      console.error("Error fetching refund details:", err);
      setError("Failed to fetch refund details. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [open, refundId]);

  useEffect(() => {
    if (!open || !refundId) {
      setDetails(null);
      setError("");
      setLoading(false);
      setLightboxOpen(false);
      return;
    }
    fetchRefundDetails();
  }, [open, refundId, revision, fetchRefundDetails]);

  const handleStatusChange = async (status) => {
    if (!details?.proDetails?.id) return;
    const result = await confirmDialog({
      title: `Are you sure you want to ${status.toLowerCase()} this refund request?`,
      text: `You are about to ${status.toLowerCase()} the refund request.`,
      confirmButtonText: `Yes, ${status.toLowerCase()} it!`,
    });

    if (!result.isConfirmed) return;

    setBusy(true);
    try {
      const response = await apiPost({
        path: "/refund-request/status/update",
        requestBody: {
          order_product_id: details.proDetails.id,
          status,
        },
      });

      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: "success",
          title: `Refund request ${status.toLowerCase()} successfully!`,
        });
        setDetails((prev) =>
          prev
            ? {
                ...prev,
                refundData: { ...prev.refundData, status },
                proDetails: { ...prev.proDetails, Status: status },
              }
            : prev
        );
        onClose?.();
        if (status === "APPROVED") {
          navigate("/refunds/approved");
        } else if (status === "REJECTED") {
          navigate("/refunds/rejected");
        }
      } else {
        showAlterToast({
          icon: "error",
          title: "Failed to update refund request status.",
        });
      }
    } catch (err) {
      console.error("Error updating refund request status:", err);
      showAlterToast({
        icon: "error",
        title: "Failed to update refund request status.",
      });
    } finally {
      setBusy(false);
    }
  };

  const refundData = details?.refundData;
  const proDetails = details?.proDetails;
  const reason = details?.reason;
  const vendorInfo = details?.vendorInfo;
  const deliveryman = details?.deliveryman;
  const statusChanged = details?.statusChanged || [];

  const activeStatus = refundData?.status || refund?.status;
  const statusChip = getStatusChipConfig(activeStatus);
  const photos = Array.isArray(reason?.photos) ? reason.photos : [];

  const renderDecisionButtons = () => {
    if (!refundData?.status) return null;
    return (
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {(refundData.status === "PENDING" || refundData.status === "APPROVED") && (
          <Button
            variant="contained"
            color="error"
            size="small"
            startIcon={<RejectIcon fontSize="small" />}
            disabled={busy}
            onClick={() => handleStatusChange("REJECTED")}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Reject
          </Button>
        )}
        {(refundData.status === "PENDING" || refundData.status === "REJECTED") && (
          <Button
            variant="contained"
            color="success"
            size="small"
            startIcon={<ApproveIcon fontSize="small" />}
            disabled={busy}
            onClick={() => handleStatusChange("APPROVED")}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Approve
          </Button>
        )}
      </Stack>
    );
  };

  return (
    <ReusableDrawer
      open={open}
      onClose={onClose}
      mode="view"
      size="lg"
      busy={busy}
      ModalProps={{ disableEnforceFocus: true }}
      title={refundId ? `Refund Request #${refundId}` : "Refund Details"}
      subtitle={
        refundData?.requestedDate
          ? `Requested on ${refundData.requestedDate}`
          : refund?.orderId
          ? `Order #${refund.orderId}`
          : undefined
      }
      headerBadge={
        activeStatus ? (
          <Chip
            size="small"
            label={statusChip.label}
            sx={{
              height: 22,
              fontWeight: 700,
              fontSize: "0.72rem",
              bgcolor: statusChip.bgcolor,
              color: statusChip.color,
            }}
          />
        ) : undefined
      }
      headerActions={renderDecisionButtons()}
      loading={loading && !details}
      loadingText="Loading refund request details..."
      error={error || null}
      onRetry={error ? () => setRevision((n) => n + 1) : undefined}
    >
      {details && refundData && proDetails && (
        <>
          {/* KPI Summary Strip */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
              gap: 2,
              width: "100%",
            }}
          >
            <Card
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.25 },
                borderRadius: 2.5,
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                height: "100%",
              }}
            >
              <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                Refundable Amount
              </Typography>
              <Typography
                variant="h6"
                fontWeight={800}
                color="#0284C7"
                sx={{ mt: 0.5, fontVariantNumeric: "tabular-nums" }}
              >
                {formatPrice(proDetails.RefundableAmount)}
              </Typography>
              <Typography variant="caption" color="#64748B">
                Includes tax adjustments
              </Typography>
            </Card>

            <Card
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.25 },
                borderRadius: 2.5,
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                height: "100%",
              }}
            >
              <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                Order Total
              </Typography>
              <Typography
                variant="h6"
                fontWeight={800}
                color="#0F172A"
                sx={{ mt: 0.5, fontVariantNumeric: "tabular-nums" }}
              >
                {formatPrice(proDetails.TotalPrice)}
              </Typography>
              <Typography variant="caption" color="#64748B">
                Quantity: {proDetails.Quantity ?? "—"}
              </Typography>
            </Card>

            <Card
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.25 },
                borderRadius: 2.5,
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                height: "100%",
              }}
            >
              <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                Payment Status
              </Typography>
              <Box sx={{ mt: 0.75, mb: 0.5 }}>
                <Chip
                  size="small"
                  label={formatStatusLabel(refundData.paymentMethod)}
                  color={refundData.paymentMethod === "PAID" ? "success" : "default"}
                  sx={{ fontWeight: 700 }}
                />
              </Box>
              <Typography variant="caption" color="#64748B">
                {refund?.orderId ? `Order #${refund.orderId}` : "Linked order payment"}
              </Typography>
            </Card>
          </Box>

          {/* Refund Summary */}
          <SectionCard
            title="Refund Summary"
            icon={<CurrencyExchangeOutlined fontSize="small" />}
            action={
              <Button
                variant="outlined"
                size="small"
                endIcon={<OpenInNewIcon fontSize="small" />}
                href={refundData.orderDetailsLink}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  borderColor: "#CBD5E1",
                  color: "#334155",
                  "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
                }}
              >
                View Order Details
              </Button>
            }
          >
            <Stack spacing={0.5}>
              <InfoRow label="Refund ID" value={`#${refundData.refundId}`} />
              <InfoRow label="Requested Date" value={refundData.requestedDate} />
              <InfoRow
                label="Refund Status"
                value={
                  <Chip
                    size="small"
                    label={statusChip.label}
                    sx={{
                      height: 22,
                      fontWeight: 700,
                      fontSize: "0.72rem",
                      bgcolor: statusChip.bgcolor,
                      color: statusChip.color,
                    }}
                  />
                }
              />
              <InfoRow
                label="Payment Status"
                value={formatStatusLabel(refundData.paymentMethod)}
              />
            </Stack>
          </SectionCard>

          {/* Product Details & Refund Breakdown */}
          <SectionCard
            title="Product Details"
            icon={<ProductIcon fontSize="small" />}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2.5}
              alignItems={{ xs: "stretch", sm: "flex-start" }}
            >
              <Box
                component="img"
                src={proDetails.ImageUrl || "/no-image.png"}
                alt={proDetails.ProductName || "Product"}
                onError={(e) => {
                  e.currentTarget.src = "/no-image.png";
                }}
                sx={{
                  width: { xs: "100%", sm: 160 },
                  height: 160,
                  flexShrink: 0,
                  borderRadius: 2,
                  objectFit: "contain",
                  bgcolor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                }}
              />

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ overflowWrap: "anywhere" }}>
                  {proDetails.ProductName || "N/A"}
                </Typography>
                {proDetails.Variation && (
                  <Chip
                    size="small"
                    label={`Variation: ${proDetails.Variation}`}
                    sx={{
                      mt: 0.75,
                      mb: 1.5,
                      height: 22,
                      fontWeight: 600,
                      fontSize: "0.72rem",
                      bgcolor: alpha("#0284C7", 0.08),
                      color: "#0284C7",
                    }}
                  />
                )}

                <Stack spacing={0.5} sx={{ mt: proDetails.Variation ? 0 : 1.25 }}>
                  <InfoRow label="Quantity" value={proDetails.Quantity} />
                  <InfoRow label="Total Price" value={formatPrice(proDetails.TotalPrice)} />
                  <InfoRow label="Total Discount" value={formatPrice(proDetails.TotalDiscount)} />
                  <InfoRow label="Total Tax" value={formatPrice(proDetails.TotalTax)} />
                  <InfoRow label="Subtotal" value={formatPrice(proDetails.Subtotal)} />
                  <Divider sx={{ my: 0.75 }} />
                  <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                    <Typography variant="body2" fontWeight={700} color="#0F172A">
                      Refundable Amount
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      fontWeight={800}
                      color="#0284C7"
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatPrice(proDetails.RefundableAmount)}
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            </Stack>
          </SectionCard>

          {/* Refund Reason by Customer */}
          <SectionCard
            title="Refund Reason by Customer"
            icon={<ReasonIcon fontSize="small" />}
          >
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: "#F8FAFC",
                border: "1px solid #E2E8F0",
              }}
            >
              <Typography variant="body2" color="#334155" sx={{ whiteSpace: "pre-line", lineHeight: 1.6 }}>
                {reason?.reasonText || "No reason text provided."}
              </Typography>
            </Box>

            {photos.length > 0 ? (
              <Box
                sx={{
                  mt: 1.75,
                  display: "grid",
                  gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
                  gap: 1.5,
                }}
              >
                {photos.map((photo, index) => (
                  <Box
                    key={`${photo}-${index}`}
                    component="img"
                    src={photo}
                    alt={`Refund reason photo ${index + 1}`}
                    onClick={() => {
                      setCurrentPhotoIndex(index);
                      setLightboxOpen(true);
                    }}
                    sx={{
                      width: "100%",
                      height: 90,
                      borderRadius: 1.5,
                      border: "1px solid #E2E8F0",
                      objectFit: "cover",
                      cursor: "pointer",
                    }}
                  />
                ))}
              </Box>
            ) : (
              <Typography variant="caption" color="#64748B" display="block" sx={{ mt: 1.25 }}>
                No photos provided for this reason.
              </Typography>
            )}
          </SectionCard>

          {/* Vendor & Deliveryman Info */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
              gap: 2,
              width: "100%",
            }}
          >
            <SectionCard title="Vendor Info" icon={<VendorIcon fontSize="small" />}>
              <Stack spacing={0.5}>
                <InfoRow label="Shop Name" value={vendorInfo?.shopname} />
                <InfoRow label="Email" value={maskEmail(vendorInfo?.email)} />
                <InfoRow label="Phone" value={maskPhoneNumber(vendorInfo?.phone)} />
              </Stack>
            </SectionCard>

            <SectionCard title="Deliveryman Info" icon={<DeliveryIcon fontSize="small" />}>
              {!deliveryman?.name ? (
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="center"
                  spacing={1.25}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                  }}
                >
                  <DeliverymanIcon sx={{ fontSize: 28, color: "#64748B" }} />
                  <Typography variant="body2" color="#64748B">
                    No Delivery Man Available
                  </Typography>
                </Stack>
              ) : (
                <Stack spacing={0.5}>
                  <InfoRow label="Assigned To" value={deliveryman.name} />
                  <InfoRow label="Contact Info" value={deliveryman.phone} />
                </Stack>
              )}
            </SectionCard>
          </Box>

          {/* Refund Status Changed Log */}
          <SectionCard title="Refund Status Changed Log" icon={<LogIcon fontSize="small" />}>
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{ border: "1px solid #E2E8F0", borderRadius: 2, overflowX: "auto" }}
            >
              <Table size="small" sx={{ minWidth: 520 }}>
                <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, width: 44 }}>SL</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Changed By</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Approved / Rejected Note</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {statusChanged.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 3, color: "#64748B" }}>
                        No status history found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    statusChanged.map((entry, index) => (
                      <TableRow
                        key={entry.id ?? index}
                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                      >
                        <TableCell sx={{ color: "#64748B", fontWeight: 600 }}>
                          {index + 1}
                        </TableCell>
                        <TableCell>{entry.changedby || "—"}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatLogDate(entry.date)}
                        </TableCell>
                        <TableCell>{entry.status || "—"}</TableCell>
                        <TableCell>{entry.approved_rejected_note || "—"}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>

          {/* Photo Lightbox Modal */}
          {photos.length > 0 && (
            <Modal open={lightboxOpen} onClose={() => setLightboxOpen(false)}>
              <Box
                sx={{
                  position: "fixed",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  bgcolor: "background.paper",
                  boxShadow: 24,
                  borderRadius: 2.5,
                  p: 2,
                  maxWidth: "90vw",
                  maxHeight: "90vh",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  outline: "none",
                }}
              >
                <IconButton
                  aria-label="Close photo preview"
                  onClick={() => setLightboxOpen(false)}
                  sx={{ position: "absolute", top: 8, right: 8 }}
                >
                  <CloseIcon />
                </IconButton>

                <Box
                  component="img"
                  src={photos[currentPhotoIndex]}
                  alt={`Refund reason photo ${currentPhotoIndex + 1}`}
                  sx={{ maxWidth: "100%", maxHeight: "75vh", objectFit: "contain" }}
                />

                {photos.length > 1 && (
                  <Stack direction="row" justifyContent="space-between" sx={{ mt: 1.5, width: "100%" }}>
                    <IconButton
                      aria-label="Previous photo"
                      onClick={() =>
                        setCurrentPhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1))
                      }
                    >
                      <ArrowBackIosNewIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      aria-label="Next photo"
                      onClick={() =>
                        setCurrentPhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1))
                      }
                    >
                      <ArrowForwardIosIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                )}
              </Box>
            </Modal>
          )}
        </>
      )}
    </ReusableDrawer>
  );
}

RefundDetailsDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  refund: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    refundId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    orderId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    status: PropTypes.string,
  }),
  onClose: PropTypes.func.isRequired,
};
