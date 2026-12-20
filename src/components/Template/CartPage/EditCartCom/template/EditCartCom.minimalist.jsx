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
import SpaOutlinedIcon from "@mui/icons-material/SpaOutlined";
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
          color: selectedPalette?.primary || "#C48464",
          "&.Mui-checked": {
            color: selectedPalette?.primary || "#C48464",
          },
        }}
      />
    }
    {...otherProps}
  />
);

const EditCartComMinimalist = ({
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
  const primaryColor = selectedColorPalette?.primary || selectedPalette?.primary || "#C48464";
  const accentColor = selectedColorPalette?.accent || "#2A211B";

  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "32px",
        border: "1px solid rgba(226, 218, 208, 0.5)",
        boxShadow: "0 25px 60px -15px rgba(42, 33, 27, 0.08)",
        bgcolor: "#FAF7F2",
        p: { xs: 2.5, md: 5 },
      }}
    >
      {/* Editorial Header Bar */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        {isEditMode && (
          <FormControlLabel
            control={
              <Switch
                checked={tempPageSettings?.showDeliveryMethod}
                onChange={(e) => handlePageSettingChange("showDeliveryMethod", e.target.checked)}
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": { color: primaryColor },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: primaryColor },
                }}
              />
            }
            label={<Typography variant="caption">Delivery Options</Typography>}
          />
        )}
      </Box>

      {/* Cart Content Table & Summary */}
      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              borderRadius: "24px",
              border: "1px solid rgba(226, 218, 208, 0.6)",
              bgcolor: "#FFFFFF",
              overflowX: "auto",
            }}
          >
            <CartTable>
              <TableHead data-select-all="" sx={{ bgcolor: "#F5EDE4" }}>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectAll}
                      onChange={handleSelectAll}
                      sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#2A211B", fontSize: "0.85rem" }}>Product</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600, color: "#2A211B", fontSize: "0.85rem" }}>Quantity</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: "#2A211B", fontSize: "0.85rem" }}>Price</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600, color: "#2A211B", fontSize: "0.85rem" }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((item) => (
                  <TableRow key={item.id} sx={{ "&:hover": { bgcolor: "rgba(250, 247, 242, 0.6)" } }}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedItems.includes(item.id)}
                        onChange={() => handleSelectItem(item.id)}
                        sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }}
                      />
                    </TableCell>
                    <TableCell data-product="">
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Box
                          component="img"
                          src={item.image}
                          alt={item.name}
                          sx={{ width: 56, height: 56, borderRadius: "14px", bgcolor: "#FAF7F2", p: 0.5, objectFit: "contain" }}
                        />
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: "#1F1B18" }}>
                            {item.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#7A6C62" }}>
                            {item.description}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell data-label="Quantity" align="center">
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{item.quantity}</Typography>
                    </TableCell>
                    <TableCell data-label="Price" align="right">
                      <Typography variant="body2" sx={{ fontWeight: 700, color: "#1F1B18" }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell data-action="" align="center">
                      <DeleteOutlinedIcon sx={{ color: "#9E8E84", cursor: "pointer", "&:hover": { color: "#EF4444" } }} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </CartTable>
          </TableContainer>
        </Grid>

        {/* Summary Card */}
        <Grid item xs={12} lg={4}>
          <Card
            elevation={0}
            sx={{
              borderRadius: "24px",
              bgcolor: "#FFFFFF",
              border: "1px solid rgba(226, 218, 208, 0.6)",
              p: { xs: 2, sm: 3 },
            }}
          >
            <Typography variant="h6" sx={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, mb: 2 }}>
              Summary
            </Typography>

            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="text.secondary">Subtotal</Typography>
              <Typography variant="body2" fontWeight={600}>${subtotal.toFixed(2)}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Complimentary Shipping</Typography>
              <Typography variant="body2" sx={{ color: primaryColor, fontWeight: 600 }}>Free</Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
              <Typography variant="subtitle1" fontWeight={700}>Total</Typography>
              <Typography variant="h6" fontWeight={700} sx={{ color: "#1F1B18" }}>
                ${total.toFixed(2)}
              </Typography>
            </Box>

            <Button
              fullWidth
              variant="contained"
              sx={{
                bgcolor: "#1A1512",
                color: "#FFFFFF",
                py: 1.4,
                borderRadius: "28px",
                fontWeight: 600,
                fontSize: "0.95rem",
                textTransform: "none",
                "&:hover": {
                  bgcolor: primaryColor,
                },
              }}
            >
              Proceed to Checkout
            </Button>
          </Card>
        </Grid>
      </Grid>
    </Paper>
  );
};

EditCartComMinimalist.displayName = "EditCartComMinimalist";
EditCartComMinimalist.propTypes = templateProps;

export default EditCartComMinimalist;
