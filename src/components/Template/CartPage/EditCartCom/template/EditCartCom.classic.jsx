import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import CartTable from "../CartTable.jsx";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import { templateProps } from "../EditCartCom.type.js";

const EditCartComClassic = ({
  isEditMode,
  products = [],
  selectedItems = [],
  selectAll,
  deliveryMethod,
  tempTextContent,
  tempPageSettings,
  fontSettings,
  selectedColorPalette,
  selectedPalette,
  tableHeaderColor,
  subtotal,
  discount,
  total,
  renderEditableText,
  renderTableSettings,
  handlePageSettingChange,
  handleSelectAll,
  handleSelectItem,
  handleDeliveryMethodChange,
  handleQuantityChange,
  handleRemoveItem,
}) => {
  const primaryColor = selectedColorPalette?.primary || selectedPalette?.primary || "#FF7A00";
  const secondaryColor = selectedColorPalette?.secondary || "#FFF7ED";

  const h1Font = fontSettings?.header1?.font || "inherit";
  const h1Size = fontSettings?.header1?.size ? `${fontSettings.header1.size}px` : "1.75rem";
  const h1Color = fontSettings?.header1?.color || "#0F172A";

  const h2Font = fontSettings?.header2?.font || "inherit";
  const h2Size = fontSettings?.header2?.size ? `${fontSettings.header2.size}px` : "1.1rem";
  const h2Color = fontSettings?.header2?.color || "#1E293B";

  const h3Font = fontSettings?.header3?.font || "inherit";
  const h3Color = fontSettings?.header3?.color || "#64748B";

  return (
    <Box sx={{ width: "100%", bgcolor: "#FFFFFF", p: { xs: 2, md: 4 }, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
      {/* Edit Mode Settings Bar */}
      {isEditMode && typeof renderTableSettings === "function" && (
        <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "8px" }}>
          {renderTableSettings()}
        </Paper>
      )}

      {/* Classic Page Header */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, gap: 1.5, mb: 3, pb: 2, borderBottom: "2px solid #F1F5F9" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "10px",
              bgcolor: `${primaryColor}15`,
              color: primaryColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ShoppingBagOutlinedIcon sx={{ fontSize: 24 }} />
          </Box>
          <Box>
            {typeof renderEditableText === "function" ? (
              renderEditableText({
                field: "pageTitle",
                value: tempTextContent?.pageTitle,
                variant: "h4",
                sx: {
                  fontWeight: 900,
                  fontFamily: h1Font,
                  fontSize: h1Size,
                  color: h1Color,
                },
              })
            ) : (
              <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: h1Font, fontSize: h1Size, color: h1Color }}>
                {tempTextContent?.pageTitle || "Shopping Cart"}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: h3Color, fontWeight: 600, fontFamily: h3Font }}>
              Review your items and proceed to secure checkout
            </Typography>
          </Box>
        </Box>
        <Chip
          label="CLASSIC COMMERCE"
          size="small"
          sx={{ bgcolor: `${primaryColor}15`, color: primaryColor, fontWeight: 800, borderRadius: "6px" }}
        />
      </Box>

      <Grid container spacing={3.5}>
        {/* Left Column: Cart Items Table */}
        <Grid item xs={12} lg={8}>
          {/* Table Header Bar */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 1,
              p: 1.5,
              bgcolor: "#F8FAFC",
              borderRadius: "8px",
              border: "1px solid #E2E8F0",
              mb: 2,
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(selectAll)}
                  onChange={handleSelectAll}
                  sx={{
                    color: primaryColor,
                    "&.Mui-checked": { color: primaryColor },
                  }}
                />
              }
              label={
                <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", fontFamily: h2Font, color: h2Color }}>
                  Select All Items ({selectedItems.length})
                </Typography>
              }
            />

            <RadioGroup row name="deliveryMethod" value={deliveryMethod || "Delivery"} onChange={handleDeliveryMethodChange}>
              <FormControlLabel
                value="Delivery"
                control={<Radio size="small" sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }} />}
                label={<Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>Home Delivery</Typography>}
              />
              <FormControlLabel
                value="PickUp"
                control={<Radio size="small" sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }} />}
                label={<Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>Store Pick Up</Typography>}
              />
            </RadioGroup>
          </Box>

          {/* Cart Items Table */}
          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: "8px" }}>
            <CartTable>
              <TableHead sx={{ bgcolor: tableHeaderColor || "#F8FAFC" }}>
                <TableRow>
                  <TableCell padding="checkbox" sx={{ pl: 2 }} />
                  <TableCell sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}>PRODUCT DETAILS</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}>UNIT PRICE</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}>QUANTITY</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}>SUBTOTAL</TableCell>
                  {tempPageSettings?.isShowDeleteButtonEachRow !== false && (
                    <TableCell align="center" sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}>REMOVE</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: "#94A3B8" }}>
                      Your cart is currently empty.
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((item) => {
                    const isItemSelected = selectedItems.includes(item.id);
                    const itemQty = item.quantity || 1;
                    const itemPrice = Number(item.price || item.unitPrice || 0);
                    const itemTotal = itemPrice * itemQty;

                    return (
                      <TableRow key={item.id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                        <TableCell padding="checkbox" sx={{ pl: 2 }}>
                          <Checkbox
                            checked={isItemSelected}
                            onChange={() => handleSelectItem && handleSelectItem(item.id)}
                            sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }}
                          />
                        </TableCell>
                        <TableCell data-product="">
                          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                            {item.image && (
                              <Box
                                component="img"
                                src={item.image}
                                alt={item.name}
                                sx={{ width: 56, height: 56, objectFit: "contain", borderRadius: "6px", border: "1px solid #E2E8F0", p: 0.5 }}
                              />
                            )}
                            <Box>
                              <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: "#0F172A" }}>
                                {item.name || "Marketplace Product Item"}
                              </Typography>
                              <Typography variant="caption" sx={{ color: "#64748B" }}>
                                SKU: {item.sku || `MP-${item.id}`}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell data-label="Price" align="center">
                          <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: "#1E293B" }}>
                            ${itemPrice.toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell data-label="Quantity" align="center">
                          <Box sx={{ display: "inline-flex", alignItems: "center", border: "1px solid #CBD5E1", borderRadius: "6px" }}>
                            <IconButton
                              size="small"
                              onClick={() => handleQuantityChange && handleQuantityChange(item.id, Math.max(1, itemQty - 1))}
                              sx={{ p: 0.6 }}
                            >
                              <RemoveIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                            <Typography sx={{ px: 1.5, fontWeight: 700, fontSize: "0.85rem" }}>{itemQty}</Typography>
                            <IconButton
                              size="small"
                              onClick={() => handleQuantityChange && handleQuantityChange(item.id, itemQty + 1)}
                              sx={{ p: 0.6 }}
                            >
                              <AddIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Box>
                        </TableCell>
                        <TableCell data-label="Total" align="center">
                          <Typography sx={{ fontWeight: 800, fontSize: "0.92rem", color: primaryColor }}>
                            ${itemTotal.toFixed(2)}
                          </Typography>
                        </TableCell>
                        {tempPageSettings?.isShowDeleteButtonEachRow !== false && (
                          <TableCell data-action="" align="center">
                            <IconButton
                              size="small"
                              onClick={() => handleRemoveItem && handleRemoveItem(item.id)}
                              sx={{ color: "#EF4444", "&:hover": { bgcolor: "#FEE2E2" } }}
                            >
                              <DeleteOutlinedIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </CartTable>
          </TableContainer>
        </Grid>

        {/* Right Column: Order Summary Card */}
        <Grid item xs={12} lg={4}>
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, border: "1px solid #E2E8F0", borderRadius: "10px", bgcolor: "#FAFAFA" }}>
            <Typography variant="h6" sx={{ fontWeight: 800, fontFamily: h2Font, fontSize: h2Size, color: h2Color, mb: 2 }}>
              Order Summary
            </Typography>

            <Stack spacing={1.5} sx={{ mb: 2.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ color: "#64748B" }}>Subtotal ({selectedItems.length} items)</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>${Number(subtotal || 0).toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ color: "#64748B" }}>Estimated Shipping</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#10B981" }}>Free</Typography>
              </Box>
              {Number(discount || 0) > 0 && (
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" sx={{ color: primaryColor }}>Discount Applied</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: primaryColor }}>
                    -${Number(discount).toFixed(2)}
                  </Typography>
                </Box>
              )}
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0F172A" }}>Total Amount</Typography>
                <Typography variant="h5" sx={{ fontWeight: 900, color: primaryColor }}>
                  ${Number(total || subtotal || 0).toFixed(2)}
                </Typography>
              </Box>
            </Stack>

            {/* Classic Coupon Field */}
            <Box sx={{ display: "flex", gap: 1, mb: 3 }}>
              <TextField
                size="small"
                fullWidth
                placeholder="Discount code"
                InputProps={{ sx: { bgcolor: "#FFFFFF", borderRadius: "6px", fontSize: "0.85rem" } }}
              />
              <Button
                variant="outlined"
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderColor: primaryColor,
                  color: primaryColor,
                  borderRadius: "6px",
                  "&:hover": { borderColor: primaryColor, bgcolor: `${primaryColor}10` },
                }}
              >
                Apply
              </Button>
            </Box>

            {/* Checkout Button */}
            <Button
              fullWidth
              variant="contained"
              startIcon={<LockOutlinedIcon />}
              sx={{
                bgcolor: primaryColor,
                color: "#FFFFFF",
                py: 1.4,
                borderRadius: "8px",
                fontWeight: 800,
                fontSize: "0.95rem",
                textTransform: "none",
                boxShadow: `0 4px 14px ${primaryColor}40`,
                "&:hover": { bgcolor: primaryColor, opacity: 0.95 },
              }}
            >
              Proceed to Checkout
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

EditCartComClassic.propTypes = templateProps;

export default EditCartComClassic;
