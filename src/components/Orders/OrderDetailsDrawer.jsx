import { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  BadgeOutlined,
  CheckCircleOutlined,
  ContentCopyOutlined,
  EmailOutlined,
  LocalShippingOutlined,
  LocationOnOutlined,
  PersonOutlined,
  PhoneOutlined,
  PrintOutlined,
  ReceiptOutlined,
  ShoppingBagOutlined,
  StorefrontOutlined,
} from "@mui/icons-material";
import { apiPost } from "../../api/apiManager";
import { useOrderUserId } from "../../hooks/useSpecialData";
import { formatStatus } from "../../config/orderStatuses";
import ReusableDrawer from "../Drawer/ReusableDrawer";
import OrderStatusChip from "./OrderStatusChip";
import OrderShipping from "./Details/OrderShipping";
import OrderPaymentSlip from "./Details/OrderPaymentSlip";
import {
  formatOrderMoney,
  formatPaymentMethod,
  mapOrderViewResponse,
  printOrderReceipt,
} from "./Details/orderDetailsUtils";

function SectionCard({ title, icon, badge, children, sx }) {
  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        p: { xs: 2, sm: 2.25 },
        borderRadius: 2.5,
        border: "1px solid #E2E8F0",
        bgcolor: "#FFFFFF",
        ...sx,
      }}
    >
      {(title || badge) && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1.5}
          flexWrap="wrap"
          useFlexGap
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
          {badge}
        </Stack>
      )}
      {children}
    </Card>
  );
}

SectionCard.propTypes = {
  title: PropTypes.node,
  icon: PropTypes.node,
  badge: PropTypes.node,
  children: PropTypes.node.isRequired,
  sx: PropTypes.object,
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
        {value || "—"}
      </Typography>
    </Stack>
  );
}

InfoRow.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.node,
};

function AddressCard({ title, icon, badge, address }) {
  if (!address) return null;
  return (
    <SectionCard title={title} icon={icon} badge={badge}>
      <Stack spacing={0.5}>
        {address.shopName && <InfoRow label="Store" value={address.shopName} />}
        {address.name && <InfoRow label="Recipient" value={address.name} />}
        {address.contact && <InfoRow label="Contact" value={address.contact} />}
        {address.country && <InfoRow label="Country" value={address.country} />}
        {address.city && <InfoRow label="City" value={address.city} />}
        {address.district && <InfoRow label="District" value={address.district} />}
        {address.zipCode && <InfoRow label="Zip code" value={address.zipCode} />}
      </Stack>
      <Divider sx={{ my: 1.25 }} />
      <Typography variant="caption" fontWeight={600} color="#64748B" display="block">
        Address
      </Typography>
      <Typography variant="body2" color="#0F172A" sx={{ mt: 0.4, wordBreak: "break-word" }}>
        {address.fullAddress || "—"}
      </Typography>
    </SectionCard>
  );
}

AddressCard.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.node,
  badge: PropTypes.node,
  address: PropTypes.object,
};

function getInitials(name) {
  if (!name) return "U";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export default function OrderDetailsDrawer({ open, order, onClose, onOrderUpdated }) {
  const userId = useOrderUserId();
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedTracking, setCopiedTracking] = useState(false);
  const [revision, setRevision] = useState(0);

  const numericOrderId = order?.id;

  const fetchDetails = useCallback(async () => {
    if (!open || !numericOrderId || userId === null) return;
    setLoading(true);
    setError("");
    try {
      const response = await apiPost({
        path: "/order/view",
        requestBody: {
          order_id: numericOrderId,
          vendor_id: userId,
        },
      });
      if (response.status === 201 && response.data?.data) {
        setOrderData(mapOrderViewResponse(response.data.data));
      } else {
        setError(response.message || "Failed to fetch order details.");
      }
    } catch (err) {
      setError(err?.message || "An error occurred while fetching order details.");
    } finally {
      setLoading(false);
    }
  }, [open, numericOrderId, userId]);

  useEffect(() => {
    if (!open || !numericOrderId) {
      setOrderData(null);
      setError("");
      setLoading(false);
      return;
    }
    if (userId !== null) {
      fetchDetails();
    }
  }, [open, numericOrderId, userId, revision, fetchDetails]);

  const handleRetry = () => {
    setRevision((n) => n + 1);
  };

  const handleOrderUpdated = () => {
    fetchDetails();
    onOrderUpdated?.();
  };

  const handleCopyTracking = (trackingId) => {
    if (!trackingId) return;
    navigator.clipboard?.writeText(trackingId);
    setCopiedTracking(true);
    setTimeout(() => setCopiedTracking(false), 2000);
  };

  const handlePrint = () => {
    if (!orderData) return;
    const opened = printOrderReceipt(orderData.overviewData, orderData.invoiceData);
    if (!opened) {
      setError("Allow pop-ups to print the order invoice.");
    }
  };

  const overview = orderData?.overviewData;
  const invoice = orderData?.invoiceData;
  const customer = orderData?.customerData;
  const currency = overview?.currency || "LKR";
  const displayOrderCode = overview?.id || order?.orderId || "";
  const displayStatus = overview?.status || order?.orderStatus;
  const isPickup = orderData?.shippingMethod === "PICK_UP";
  const isGuest = Boolean(
    customer?.isGuest || customer?.userType === "GUEST" || customer?.checkoutType === "GUEST"
  );
  const customerName = customer?.name?.trim() || (isGuest ? "Guest Customer" : "Customer");
  const showShop = Boolean(userId !== "" && orderData?.shopData);
  const hasDeliveryDetails = Boolean(
    overview?.deliveryProvider || overview?.waybill || overview?.trackingId
  );
  const primaryAddress =
    isPickup && orderData?.pickupAddress ? orderData.pickupAddress : orderData?.addressDataShipping;
  const hasTwoAddresses = Boolean(primaryAddress && orderData?.addressDataBilling);

  return (
    <ReusableDrawer
      open={open}
      onClose={onClose}
      mode="view"
      size="lg"
      showModeBadge
      ModalProps={{ disableEnforceFocus: true }}
      title={displayOrderCode ? `Order #${displayOrderCode}` : "Order Details"}
      subtitle={
        overview
          ? `Placed on ${overview.date}${overview.time ? ` at ${overview.time}` : ""}`
          : order?.orderDate
          ? `Placed on ${order.orderDate}`
          : undefined
      }
      headerBadge={displayStatus ? <OrderStatusChip status={displayStatus} /> : undefined}
      headerActions={
        orderData ? (
          <Button
            variant="outlined"
            size="small"
            startIcon={<PrintOutlined fontSize="small" />}
            onClick={handlePrint}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              whiteSpace: "nowrap",
              borderColor: "#CBD5E1",
              color: "#334155",
              "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
            }}
          >
            Print Invoice
          </Button>
        ) : undefined
      }
      loading={(userId === null || loading) && !orderData}
      loadingText="Loading order details..."
      error={error || null}
      onRetry={error ? handleRetry : undefined}
    >
      {orderData && overview && invoice && (
        <>
          {/* Summary KPI Strip */}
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
                Order Total
              </Typography>
              <Typography
                variant="h6"
                fontWeight={800}
                color="#0284C7"
                sx={{ mt: 0.5, fontVariantNumeric: "tabular-nums" }}
              >
                {formatOrderMoney(invoice.total, currency)}
              </Typography>
              <Typography variant="caption" color="#64748B">
                {overview.items.length} {overview.items.length === 1 ? "item" : "items"}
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
                Payment
              </Typography>
              <Box sx={{ mt: 0.75, mb: 0.5 }}>
                <Chip
                  size="small"
                  label={formatStatus(overview.paymentStatus)}
                  color={overview.paymentStatus === "PAID" ? "success" : "default"}
                  sx={{ fontWeight: 700 }}
                />
              </Box>
              <Typography variant="caption" color="#64748B">
                {formatPaymentMethod(overview.paymentMethod)}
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
                Fulfillment
              </Typography>
              <Box sx={{ mt: 0.75, mb: 0.5 }}>
                <Chip
                  size="small"
                  icon={
                    isPickup ? (
                      <StorefrontOutlined fontSize="small" />
                    ) : (
                      <LocalShippingOutlined fontSize="small" />
                    )
                  }
                  label={isPickup ? "Store Pick Up" : "Standard Delivery"}
                  color={isPickup ? "info" : "default"}
                  sx={{ fontWeight: 600 }}
                />
              </Box>
              {overview.trackingId ? (
                <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.25 }}>
                  <Typography
                    variant="caption"
                    color="#0F172A"
                    fontWeight={600}
                    noWrap
                    sx={{ fontFamily: "monospace" }}
                  >
                    {overview.trackingId}
                  </Typography>
                  <Tooltip title={copiedTracking ? "Copied!" : "Copy Tracking ID"}>
                    <IconButton
                      size="small"
                      aria-label="Copy tracking ID"
                      onClick={() => handleCopyTracking(overview.trackingId)}
                      color={copiedTracking ? "success" : "default"}
                      sx={{ p: 0.25 }}
                    >
                      {copiedTracking ? (
                        <CheckCircleOutlined sx={{ fontSize: 14 }} />
                      ) : (
                        <ContentCopyOutlined sx={{ fontSize: 14 }} />
                      )}
                    </IconButton>
                  </Tooltip>
                </Stack>
              ) : (
                <Typography variant="caption" color="#64748B">
                  {overview.waybill ? `Waybill: ${overview.waybill}` : "No tracking assigned"}
                </Typography>
              )}
            </Card>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: hasDeliveryDetails
                ? { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" }
                : "minmax(0, 1fr)",
              gap: 2,
              width: "100%",
              alignItems: "stretch",
            }}
          >
            {/* Order Status Management */}
            <OrderShipping
              orderId={numericOrderId}
              order={overview}
              total={invoice.total}
              onUpdated={handleOrderUpdated}
              elevation={0}
              sx={{
                width: "100%",
                height: "100%",
                p: { xs: 2, sm: 2.25 },
                borderRadius: 2.5,
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
              }}
            />

            {/* Delivery / Tracking Details (when extra delivery info is present) */}
            {hasDeliveryDetails && (
              <SectionCard
                title="Delivery & Tracking"
                icon={<LocalShippingOutlined fontSize="small" />}
                sx={{ height: "100%" }}
              >
                <Stack spacing={0.5}>
                  {overview.deliveryProvider && (
                    <InfoRow label="Delivery Provider" value={overview.deliveryProvider} />
                  )}
                  {overview.waybill && (
                    <InfoRow
                      label="Waybill Number"
                      value={
                        <Box component="span" sx={{ fontFamily: "monospace", whiteSpace: "nowrap" }}>
                          {overview.waybill}
                        </Box>
                      }
                    />
                  )}
                  {overview.trackingId && (
                    <InfoRow
                      label="Tracking ID"
                      value={
                        <Box component="span" sx={{ fontFamily: "monospace", whiteSpace: "nowrap" }}>
                          {overview.trackingId}
                        </Box>
                      }
                    />
                  )}
                </Stack>
              </SectionCard>
            )}
          </Box>

          {/* Order Items */}
          <SectionCard
            title="Order Items"
            icon={<ShoppingBagOutlined fontSize="small" />}
            badge={
              <Chip
                size="small"
                label={`${overview.items.length} ${overview.items.length === 1 ? "Item" : "Items"}`}
                sx={{
                  height: 22,
                  fontWeight: 600,
                  fontSize: "0.72rem",
                  bgcolor: alpha("#0284C7", 0.1),
                  color: "#0284C7",
                }}
              />
            }
          >
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{ border: "1px solid #E2E8F0", borderRadius: 2, overflowX: "auto" }}
            >
              <Table size="small" sx={{ minWidth: 560 }}>
                <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, width: 44 }}>SL</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Item Details</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                      Unit Price
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                      Tax
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                      Discount
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                      Total
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {overview.items.map((item, index) => (
                    <TableRow
                      key={`${item.name}-${index}`}
                      sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                    >
                      <TableCell sx={{ color: "#64748B", fontWeight: 600 }}>
                        {String(index + 1).padStart(2, "0")}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box
                            component="img"
                            src={item.image || "/no-image.png"}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.src = "/no-image.png";
                            }}
                            sx={{
                              width: 48,
                              height: 48,
                              flexShrink: 0,
                              borderRadius: 1.5,
                              objectFit: "cover",
                              border: "1px solid #E2E8F0",
                              bgcolor: "#F8FAFC",
                            }}
                          />
                          <Box sx={{ minWidth: 0 }}>
                            <Tooltip title={item.name}>
                              <Typography variant="body2" fontWeight={600} color="#0F172A">
                                {item.name}
                              </Typography>
                            </Tooltip>
                            <Typography variant="caption" color="#64748B" display="block">
                              Qty: {item.quantity}
                              {item.variation && item.variation !== "N/A"
                                ? ` • ${item.variation}`
                                : ""}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}
                      >
                        {formatOrderMoney(item.price, currency)}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}
                      >
                        {formatOrderMoney(item.tax, currency)}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}
                      >
                        {formatOrderMoney(item.discount, currency)}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          whiteSpace: "nowrap",
                          fontWeight: 700,
                          color: "#0F172A",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {formatOrderMoney(item.price + item.tax - item.discount, currency)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>

          {/* Invoice Summary */}
          <SectionCard title="Invoice Summary" icon={<ReceiptOutlined fontSize="small" />}>
            <Stack spacing={1}>
              {invoice.items.map((row) => (
                <Stack
                  key={row.label}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                >
                  <Typography variant="body2" color="#475569" fontWeight={500}>
                    {row.label}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="#0F172A"
                    fontWeight={600}
                    sx={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {formatOrderMoney(row.value, currency)}
                  </Typography>
                </Stack>
              ))}
              <Divider sx={{ my: 1 }} />
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                <Typography variant="subtitle1" fontWeight={800} color="#0F172A">
                  TOTAL
                </Typography>
                <Typography
                  variant="subtitle1"
                  fontWeight={800}
                  color="#0284C7"
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {formatOrderMoney(invoice.total, currency)}
                </Typography>
              </Stack>
            </Stack>
          </SectionCard>

          {/* Payment & Bank Slip */}
          {(overview.paymentMethod === "BANK_TRANSFER" ||
            Boolean(orderData.paymentSlipData?.slipFileName)) && (
            <OrderPaymentSlip
              {...orderData.paymentSlipData}
              sx={{
                width: "100%",
                boxShadow: "none",
                borderRadius: 2.5,
                border: "1px solid #E2E8F0",
                p: { xs: 2, sm: 2.25 },
              }}
            />
          )}

          {/* Customer & Shop Information */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: showShop ? "repeat(2, minmax(0, 1fr))" : "1fr" },
              gap: 2,
              width: "100%",
            }}
          >
            {customer && (
              <SectionCard
                title="Customer Information"
                icon={<PersonOutlined fontSize="small" />}
                badge={
                  <Chip
                    size="small"
                    icon={<BadgeOutlined fontSize="small" />}
                    label={isGuest ? "Guest User" : "Registered"}
                    color={isGuest ? "default" : "primary"}
                    sx={{ fontWeight: 600, fontSize: "0.72rem" }}
                  />
                }
              >
                <Stack direction="row" spacing={1.75} alignItems="center" sx={{ flexWrap: { xs: "wrap", sm: "nowrap" } }} useFlexGap>
                  <Avatar
                    src={customer.image || undefined}
                    alt={customerName}
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      bgcolor: isGuest ? "#64748B" : "primary.main",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {getInitials(customerName)}
                  </Avatar>

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography variant="subtitle2" fontWeight={700} color="#0F172A" sx={{ overflowWrap: "anywhere" }}>
                        {customerName}
                      </Typography>
                      {customer.userId && (
                        <Typography
                          variant="caption"
                          color="#64748B"
                          sx={{
                            fontFamily: "monospace",
                            bgcolor: "#F1F5F9",
                            px: 0.75,
                            py: 0.15,
                            borderRadius: 1,
                          }}
                        >
                          #{customer.userId}
                        </Typography>
                      )}
                    </Stack>

                    {customer.phone && (
                      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.6 }}>
                        <PhoneOutlined sx={{ fontSize: 15, color: "#64748B" }} />
                        <Typography
                          component="a"
                          href={`tel:${customer.phone}`}
                          variant="body2"
                          color="#475569"
                          sx={{
                            textDecoration: "none",
                            "&:hover": { color: "primary.main", textDecoration: "underline" },
                          }}
                        >
                          {customer.phone}
                        </Typography>
                      </Stack>
                    )}

                    {customer.email && (
                      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.35 }}>
                        <EmailOutlined sx={{ fontSize: 15, color: "#64748B", flexShrink: 0 }} />
                        <Tooltip title={customer.email}>
                          <Typography
                            component="a"
                            href={`mailto:${customer.email}`}
                            variant="body2"
                            color="#475569"
                            noWrap
                            sx={{
                              textDecoration: "none",
                              "&:hover": { color: "primary.main", textDecoration: "underline" },
                            }}
                          >
                            {customer.email}
                          </Typography>
                        </Tooltip>
                      </Stack>
                    )}
                  </Box>

                  <Box
                    sx={{
                      textAlign: "center",
                      px: 1.5,
                      py: 1,
                      borderRadius: 2,
                      bgcolor: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                      flexShrink: 0,
                    }}
                  >
                    <Typography variant="h6" fontWeight={800} color="primary.main" lineHeight={1.1}>
                      {customer.ordersCount ?? 1}
                    </Typography>
                    <Typography variant="caption" color="#64748B" fontWeight={600}>
                      {customer.ordersCount === 1 ? "Order" : "Orders"}
                    </Typography>
                  </Box>
                </Stack>
              </SectionCard>
            )}

            {showShop && (
              <SectionCard title="Shop Information" icon={<StorefrontOutlined fontSize="small" />}>
                <Stack direction="row" spacing={1.75} alignItems="center" sx={{ flexWrap: { xs: "wrap", sm: "nowrap" } }} useFlexGap>
                  <Avatar
                    src={orderData.shopData.logo || undefined}
                    alt={orderData.shopData.name}
                    variant="rounded"
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      border: "1px solid #E2E8F0",
                      bgcolor: "#F8FAFC",
                      flexShrink: 0,
                    }}
                  >
                    <StorefrontOutlined color="action" />
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" fontWeight={700} color="#0F172A" sx={{ overflowWrap: "anywhere" }}>
                      {orderData.shopData.name}
                    </Typography>
                    <Typography variant="body2" color="#64748B" sx={{ mt: 0.25 }}>
                      {orderData.shopData.ordersServed} Orders Served
                    </Typography>
                  </Box>
                </Stack>
              </SectionCard>
            )}
          </Box>

          {/* Shipping / Pickup & Billing Addresses */}
          {(primaryAddress || orderData.addressDataBilling) && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: hasTwoAddresses ? "repeat(2, minmax(0, 1fr))" : "1fr",
                },
                gap: 2,
                width: "100%",
              }}
            >
              {isPickup && orderData.pickupAddress ? (
                <AddressCard
                  title="Pickup Location"
                  icon={<StorefrontOutlined fontSize="small" />}
                  badge={
                    <Chip
                      size="small"
                      label="Store Pick Up"
                      color="info"
                      sx={{ fontWeight: 600, fontSize: "0.72rem" }}
                    />
                  }
                  address={orderData.pickupAddress}
                />
              ) : (
                orderData.addressDataShipping && (
                  <AddressCard
                    title="Shipping Address"
                    icon={<LocationOnOutlined fontSize="small" />}
                    address={orderData.addressDataShipping}
                  />
                )
              )}

              {orderData.addressDataBilling && (
                <AddressCard
                  title="Billing Address"
                  icon={<LocationOnOutlined fontSize="small" />}
                  address={orderData.addressDataBilling}
                />
              )}
            </Box>
          )}
        </>
      )}
    </ReusableDrawer>
  );
}

OrderDetailsDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  order: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onOrderUpdated: PropTypes.func,
};
