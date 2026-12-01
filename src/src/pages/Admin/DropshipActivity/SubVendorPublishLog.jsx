import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Button,
  Card,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Link,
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
  useTheme,
} from "@mui/material";
import {
  NotificationsActive as AlertIcon,
  Storefront as StorefrontIcon,
  TrendingUp as TrendingUpIcon,
  OpenInNew as OpenInNewIcon,
  CheckCircle as ReadIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import { showAlterToast } from "../../../utils/swalHelper";

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function SubVendorPublishLog() {
  const theme = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPublicationLogs = useCallback(async () => {
    setLoading(true);
    try {
      const items = await WholesaleCatalogService.getNotifications();
      // Filter for publication events per Wholesale Contract §6
      const publishEvents = (items || []).filter(
        (ev) => ev.kind === "published" || ev.type === "SUBVENDOR_PUBLISHED"
      );
      setNotifications(publishEvents);
    } catch (err) {
      console.error("Error loading publishing activity log:", err);
      showAlterToast({ icon: "error", title: "Could not load publication audit log." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicationLogs();
  }, [fetchPublicationLogs]);

  const handleMarkRead = async (id) => {
    try {
      await WholesaleCatalogService.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((ev) =>
          ev.id.toString() === id.toString()
            ? { ...ev, read_at: new Date().toISOString(), read: true }
            : ev
        )
      );
      showAlterToast({ icon: "success", title: "Notification marked as read." });
    } catch (err) {
      showAlterToast({ icon: "error", title: "Failed to mark as read." });
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: "#F8FAFC", minHeight: "100vh" }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <AlertIcon sx={{ color: "#0284C7", fontSize: 32 }} />
          <Box>
            <Typography variant="h5" fontWeight={700} color="#0F172A">
              Sub-Vendor Publishing Activity & Audit Feed
            </Typography>
            <Typography variant="body2" color="#64748B">
              Live audit stream of sub-vendors publishing central catalog products to their storefronts (Contract §6).
            </Typography>
          </Box>
        </Stack>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchPublicationLogs}
          sx={{ textTransform: "none", color: "#0284C7", borderColor: "#0284C7" }}
        >
          Refresh Feed
        </Button>
      </Box>

      {/* Main Table */}
      <Card elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: 2.5, bgcolor: "#FFFFFF" }}>
        <CardHeader
          title="Recent Storefront Publication Events"
          subheader="Identifies the original catalog product, sub-vendor shop, effective selling price, and storefront link"
          titleTypographyProps={{ fontWeight: 700, fontSize: "1.05rem" }}
        />
        <Divider />

        <TableContainer>
          <Table sx={{ minWidth: 850 }}>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Timestamp</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Sub-Vendor Shop</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Central Product</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Effective Selling Price</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Storefront Link</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Status</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569" }}>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={36} sx={{ color: "#0284C7" }} />
                  </TableCell>
                </TableRow>
              ) : notifications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <StorefrontIcon sx={{ fontSize: 44, color: "#CBD5E1", mb: 1 }} />
                    <Typography variant="body1" fontWeight={600} color="#475569">
                      No Publication Events Logged Yet
                    </Typography>
                    <Typography variant="body2" color="#94A3B8">
                      When sub-vendors turn on "Show in store" for a catalog item, publication details appear here.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                notifications.map((item) => {
                  const data = item.data || item.metadata || {};
                  const shopName = data.shopName || `Shop #${data.shopId || ""}`;
                  const productTitle = data.productTitle || item.title || "Product";
                  const sellingPrice = data.sellingPrice || data.subVendorSellingPrice || 0;
                  const storefrontUrl = data.storefrontUrl || `/shops/${data.shopSlug || data.shopId}/products/${data.productId}`;
                  const isRead = Boolean(item.read_at || item.read);
                  const timestamp = item.createdAt || item.timestamp || new Date().toISOString();

                  return (
                    <TableRow key={item.id} hover sx={{ bgcolor: isRead ? "transparent" : alpha("#0284C7", 0.03) }}>
                      <TableCell sx={{ color: "#64748B", fontSize: "0.85rem", whiteSpace: "nowrap" }}>
                        {new Date(timestamp).toLocaleString()}
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700, color: "#0F172A" }}>
                        {shopName}
                        {data.shopId && (
                          <Typography variant="caption" color="#94A3B8" display="block">
                            Shop ID #{data.shopId}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight={600} color="#1E293B">
                          {productTitle}
                        </Typography>
                        {data.productId && (
                          <Typography variant="caption" color="#64748B">
                            Product ID: {data.productId}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell sx={{ fontWeight: 800, color: "#059669" }}>
                        {formatLKR(sellingPrice)}
                      </TableCell>

                      <TableCell>
                        <Button
                          size="small"
                          variant="text"
                          endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                          component="a"
                          href={storefrontUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ textTransform: "none", fontWeight: 600, color: "#0284C7" }}
                        >
                          View Storefront
                        </Button>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={isRead ? "Reviewed" : "New Publication"}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.72rem",
                            bgcolor: isRead ? "#F1F5F9" : alpha("#0284C7", 0.12),
                            color: isRead ? "#64748B" : "#0284C7",
                          }}
                        />
                      </TableCell>

                      <TableCell align="center">
                        {!isRead && (
                          <Tooltip title="Mark as Reviewed">
                            <IconButton
                              size="small"
                              onClick={() => handleMarkRead(item.id)}
                              sx={{ color: "#0284C7" }}
                            >
                              <ReadIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
