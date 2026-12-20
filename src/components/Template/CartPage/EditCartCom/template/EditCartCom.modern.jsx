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
  Paper,
  Radio,
  RadioGroup,
  Switch,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import CartTable from "../CartTable.jsx";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { alpha } from "@mui/material/styles";
import PropTypes from "prop-types";
import { templateProps } from "../EditCartCom.type.js";

const StyledRadioOption = ({ value, label, selectedPalette, ...otherProps }) => (
  <FormControlLabel
    value={value}
    label={label}
    control={
      <Radio
        sx={{
          color: selectedPalette?.primary || "#0EA5E9",
          "&.Mui-checked": {
            color: selectedPalette?.primary || "#0EA5E9",
          },
        }}
      />
    }
    {...otherProps}
  />
);

const EditCartComModern = ({
  isEditMode,
  products,
  selectedItems,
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
  handlePageSettingChange,
  handleSelectAll,
  handleSelectItem,
  handleDeliveryMethodChange,
}) => {
  const primaryColor = selectedColorPalette?.primary || selectedPalette?.primary || "#0EA5E9";
  const secondaryColor = selectedColorPalette?.secondary || "#38BDF8";

  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "28px",
        border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
        boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.12)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
        background: `radial-gradient(circle at 10% 10%, ${alpha(primaryColor, 0.04)} 0%, transparent 40%), #FFFFFF`,
        p: { xs: 2.5, md: 4 },
      }}
    >
      {/* Modern Header Bar */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, gap: 1.5, mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "14px",
              background: `linear-gradient(135deg, ${alpha(primaryColor, 0.15)} 0%, ${alpha(secondaryColor, 0.25)} 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: primaryColor,
            }}
          >
            <ShoppingBagOutlinedIcon />
          </Box>
          <Box>
            {renderEditableText({
              field: "pageTitle",
              value: tempTextContent?.pageTitle,
              variant: "h4",
              sx: {
                fontWeight: 900,
                letterSpacing: "-0.02em",
                fontFamily: fontSettings?.header1?.font,
                fontSize: fontSettings?.header1?.size || "1.75rem",
                color: "#0F172A",
              },
            })}
            <Typography variant="caption" sx={{ color: "#64748B", fontWeight: 500 }}>
              Template 04 · Modern High-Conversion Checkout
            </Typography>
          </Box>
        </Box>

        <Chip
          icon={<LockOutlinedIcon sx={{ fontSize: "14px !important", color: `${primaryColor} !important` }} />}
          label="Encrypted Checkout"
          size="small"
          sx={{
            background: alpha(primaryColor, 0.08),
            color: primaryColor,
            fontWeight: 700,
            borderRadius: "8px",
            border: `1px solid ${alpha(primaryColor, 0.2)}`,
          }}
        />
      </Box>

      <Grid container spacing={3.5}>
        {/* Left Column: Products Table */}
        <Grid item xs={12} md={8}>
          {/* Select All Bar */}
          <Box
            sx={{
              mb: 2,
              p: 1.5,
              borderRadius: "16px",
              background: "#F8FAFC",
              border: "1px solid #E2E8F0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectAll}
                  onChange={handleSelectAll}
                  sx={{
                    color: "#94A3B8",
                    "&.Mui-checked": { color: primaryColor },
                  }}
                />
              }
              label={
                <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: "#1E293B" }}>
                  Select All Items ({products.length})
                </Typography>
              }
            />

            {isEditMode && (
              <FormControlLabel
                control={
                  <Switch
                    checked={tempPageSettings.isShowDeleteButtonEachRow}
                    onChange={(e) => handlePageSettingChange("isShowDeleteButtonEachRow", e.target.checked)}
                    size="small"
                    sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: primaryColor } }}
                  />
                }
                label={<Typography variant="caption" sx={{ fontWeight: 600 }}>Row Delete Button</Typography>}
              />
            )}
          </Box>

          {/* Table Container */}
          <TableContainer
            sx={{
              borderRadius: "18px",
              border: "1px solid #E2E8F0",
              overflowX: "auto",
            }}
          >
            <CartTable>
              <TableHead>
                <TableRow sx={{ background: "#F1F5F9" }}>
                  <TableCell padding="checkbox" sx={{ pl: 2 }} />
                  {tempPageSettings.isShowProductImage && (
                    <TableCell sx={{ fontWeight: 700, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                      Product
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 700, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                    Details
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                    Price
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                    Qty
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                    Subtotal
                  </TableCell>
                  {tempPageSettings.isShowDeleteButtonEachRow && <TableCell align="center" />}
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((product) => {
                  const isChecked = selectedItems.includes(product.id);
                  return (
                    <TableRow
                      key={product.id}
                      hover
                      sx={{
                        transition: "background 0.2s ease",
                        "&:hover": { background: alpha(primaryColor, 0.02) },
                      }}
                    >
                      <TableCell padding="checkbox" sx={{ pl: 2 }}>
                        <Checkbox
                          checked={isChecked}
                          onChange={() => handleSelectItem(product.id)}
                          sx={{
                            color: "#CBD5E1",
                            "&.Mui-checked": { color: primaryColor },
                          }}
                        />
                      </TableCell>

                      {tempPageSettings.isShowProductImage && (
                        <TableCell>
                          <Box
                            component="img"
                            src={product.image}
                            alt={product.name}
                            sx={{
                              width: 60,
                              height: 60,
                              borderRadius: "12px",
                              objectFit: "cover",
                              border: "1px solid #E2E8F0",
                            }}
                          />
                        </TableCell>
                      )}

                      <TableCell data-product="">
                        <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.9rem" }}>
                          {product.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#64748B", display: "block" }}>
                          {product.description}
                        </Typography>
                      </TableCell>

                      <TableCell data-label="Price" sx={{ fontWeight: 700, color: "#334155" }}>
                        ${product.price.toFixed(2)}
                      </TableCell>

                      <TableCell data-label="Quantity">
                        <Chip
                          label={`× ${product.quantity}`}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            borderRadius: "8px",
                            background: "#F1F5F9",
                            color: "#1E293B",
                          }}
                        />
                      </TableCell>

                      <TableCell data-label="Total" sx={{ fontWeight: 800, color: primaryColor }}>
                        ${(product.price * product.quantity).toFixed(2)}
                      </TableCell>

                      {tempPageSettings.isShowDeleteButtonEachRow && (
                        <TableCell data-action="" align="center">
                          <Button size="small" sx={{ color: "#EF4444", minWidth: 32 }}>
                            <DeleteOutlinedIcon fontSize="small" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </CartTable>
          </TableContainer>
        </Grid>

        {/* Right Column: Order Summary Card */}
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              borderRadius: "22px",
              background: "#F8FAFC",
              border: "1.5px solid #E2E8F0",
              p: { xs: 2, sm: 2.5 },
              position: { md: "sticky" },
              top: { md: 24 },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ mb: 2 }}>
                {renderEditableText({
                  field: "orderSummaryTitle",
                  value: tempTextContent?.orderSummaryTitle,
                  variant: "h6",
                  sx: {
                    fontWeight: 800,
                    color: "#0F172A",
                    fontSize: "1.1rem",
                  },
                })}
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* Delivery method selector */}
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Delivery Option
              </Typography>
              <RadioGroup value={deliveryMethod} onChange={handleDeliveryMethodChange} sx={{ my: 1 }}>
                <StyledRadioOption value="standard" label="Standard Shipping ($5.00)" selectedPalette={{ primary: primaryColor }} />
                <StyledRadioOption value="express" label="Express Priority ($12.00)" selectedPalette={{ primary: primaryColor }} />
              </RadioGroup>

              <Divider sx={{ my: 2 }} />

              {/* Price details */}
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                <Typography variant="body2" sx={{ color: "#64748B" }}>
                  {tempTextContent?.subTotalText || "Subtotal"}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#0F172A" }}>
                  ${subtotal.toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                <Typography variant="body2" sx={{ color: "#64748B" }}>
                  {tempTextContent?.discountText || "Discount"}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#10B981" }}>
                  -${discount.toFixed(2)}
                </Typography>
              </Box>

              <Divider sx={{ my: 1.5 }} />

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0F172A" }}>
                  {tempTextContent?.totalText || "Total"}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 900, color: primaryColor, letterSpacing: "-0.02em" }}>
                  ${total.toFixed(2)}
                </Typography>
              </Box>

              {/* Checkout Button */}
              <Button
                fullWidth
                variant="contained"
                sx={{
                  py: 1.4,
                  borderRadius: "14px",
                  fontWeight: 800,
                  fontSize: "1rem",
                  textTransform: "none",
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                  boxShadow: `0 10px 25px -5px ${alpha(primaryColor, 0.45)}`,
                  transition: "all 0.25s ease",
                  "&:hover": {
                    transform: "translateY(-1px)",
                    boxShadow: `0 14px 28px -4px ${alpha(primaryColor, 0.55)}`,
                  },
                }}
              >
                {tempTextContent?.payButtonText || "Proceed to Checkout"}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Paper>
  );
};

EditCartComModern.propTypes = templateProps;

export default EditCartComModern;
