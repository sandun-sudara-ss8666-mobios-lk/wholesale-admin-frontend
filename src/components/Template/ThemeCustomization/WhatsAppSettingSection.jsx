/* eslint-disable react-refresh/only-export-components */
import { memo, useState, useEffect } from "react";
import { settingsHeaderSx, settingsSectionSx } from "./settingsStyles.js";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Fade,
  FormControlLabel,
  Grid,
  Radio,
  Skeleton,
  Switch,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PhoneIphoneOutlinedIcon from "@mui/icons-material/PhoneIphoneOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import VenderService from "../../../service/VendorService.js";
import WhatsAppFloatingTrigger from "./WhatsAppFloatingTrigger.jsx";

const WHATSAPP_GREEN = "#2CB742";

export const WHATSAPP_POSITIONS = {
  BOTTOM_LEFT: "bottom-left",
  BOTTOM_RIGHT: "bottom-right",
};

const WhatsAppSettingSkeleton = () => (
  <Grid container spacing={2}>
    <Grid item xs={12}>
      <Skeleton variant="text" width="60%" height={24} sx={{ mb: 2 }} />
    </Grid>
    <Grid item xs={12}>
      <Skeleton variant="rounded" height={80} sx={{ mb: 2 }} />
    </Grid>
    <Grid item xs={12}>
      <Skeleton variant="rounded" height={140} />
    </Grid>
    <Grid item xs={12}>
      <Skeleton variant="rounded" height={140} />
    </Grid>
  </Grid>
);

// Mini visual illustration for placement position
const PlacementMockup = memo(({ position, isSelected, theme }) => {
  const isBottomLeft = position === WHATSAPP_POSITIONS.BOTTOM_LEFT;
  return (
    <Box
      sx={{
        width: 54,
        flexShrink: 0,
        height: 38,
        borderRadius: 1.5,
        border: 1.5,
        borderColor: isSelected
          ? theme.palette.primary.main
          : theme.palette.divider,
        backgroundColor: isSelected
          ? alpha(theme.palette.primary.main, 0.08)
          : alpha(theme.palette.grey[400], 0.1),
        position: "relative",
        p: 0.5,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Browser mockup header bar */}
      <Box
        sx={{
          height: 4,
          width: "100%",
          borderRadius: 0.5,
          backgroundColor: isSelected
            ? alpha(theme.palette.primary.main, 0.4)
            : theme.palette.grey[400],
        }}
      />
      {/* Floating green dot representing WhatsApp icon */}
      <Box
        sx={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: WHATSAPP_GREEN,
          position: "absolute",
          bottom: 4,
          ...(isBottomLeft ? { left: 4 } : { right: 4 }),
          boxShadow: "0 1px 4px rgba(44, 183, 66, 0.5)",
        }}
      />
    </Box>
  );
});

PlacementMockup.displayName = "PlacementMockup";
PlacementMockup.propTypes = {
  position: PropTypes.string.isRequired,
  isSelected: PropTypes.bool.isRequired,
  theme: PropTypes.object.isRequired,
};

const WhatsAppSettingSection = ({
  whatsAppFloatingSettings = {
    is_active: false,
    position: WHATSAPP_POSITIONS.BOTTOM_LEFT,
    display_on_products: true,
    phone_number: "",
  },
  onWhatsAppSettingChange,
  vendorWhatsAppNumber = "",
  vendorId = null,
  loading = false,
}) => {
  const theme = useTheme();
  const navigate = useNavigate();

  // Internal fetched vendor WhatsApp number fallback
  const [fetchedVendorNumber, setFetchedVendorNumber] = useState("");
  const [fetchingVendorNumber, setFetchingVendorNumber] = useState(false);

  useEffect(() => {
    // If vendorWhatsAppNumber is already supplied by parent, use it
    if (vendorWhatsAppNumber) {
      setFetchedVendorNumber(vendorWhatsAppNumber);
      return;
    }

    // Otherwise fetch vendor details to extract shop WhatsApp contact
    if (!vendorId) return;
    let isMounted = true;
    const fetchVendorShop = async () => {
      try {
        setFetchingVendorNumber(true);
        const res = await VenderService.view({ vendor_id: vendorId });
        const shop = res?.data?.shop || res?.shop;
        const number =
          shop?.whatsapp_number || shop?.whatsapp || shop?.contact || "";
        if (isMounted) {
          setFetchedVendorNumber(number);
          // If setting has no phone number yet, automatically propagate shop number
          if (number && !whatsAppFloatingSettings?.phone_number) {
            onWhatsAppSettingChange?.("phone_number", number);
          }
        }
      } catch (e) {
        console.warn("Could not fetch vendor shop WhatsApp number:", e?.message);
      } finally {
        if (isMounted) setFetchingVendorNumber(false);
      }
    };

    fetchVendorShop();
    return () => {
      isMounted = false;
    };
  }, [vendorId, vendorWhatsAppNumber, whatsAppFloatingSettings?.phone_number, onWhatsAppSettingChange]);

  // Active phone number resolution
  const resolvedPhoneNumber =
    whatsAppFloatingSettings?.phone_number ||
    vendorWhatsAppNumber ||
    fetchedVendorNumber ||
    "";

  const isActive = Boolean(whatsAppFloatingSettings?.is_active);
  const selectedPosition =
    whatsAppFloatingSettings?.position || WHATSAPP_POSITIONS.BOTTOM_LEFT;
  const displayOnProducts = Boolean(
    whatsAppFloatingSettings?.display_on_products ?? true
  );

  const handleActiveToggle = (event) => {
    const checked = event.target.checked;
    onWhatsAppSettingChange?.("is_active", checked);
    if (checked && !whatsAppFloatingSettings?.phone_number && resolvedPhoneNumber) {
      onWhatsAppSettingChange?.("phone_number", resolvedPhoneNumber);
    }
  };

  const handlePositionSelect = (position) => {
    onWhatsAppSettingChange?.("position", position);
  };

  const handleProductToggle = (event) => {
    onWhatsAppSettingChange?.("display_on_products", event.target.checked);
  };

  const handleRedirectToSettings = () => {
    navigate("/settings/shop-information");
  };

  const positionOptions = [
    {
      position: WHATSAPP_POSITIONS.BOTTOM_LEFT,
      title: "Bottom Left",
      badge: "Recommended",
      badgeColor: "success",
      description: "Avoids overlap with bottom-right promotion popups.",
    },
    {
      position: WHATSAPP_POSITIONS.BOTTOM_RIGHT,
      title: "Bottom Right",
      badge: "Standard",
      badgeColor: "default",
      description: "Standard bottom-right placement on your storefront.",
    },
  ];

  return (
    <Box sx={settingsSectionSx}>
      {/* Header Row */}
      <Box sx={settingsHeaderSx}>
        <Box display="flex" alignItems="center" gap={1.2}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 34,
              flexShrink: 0,
              height: 34,
              borderRadius: "50%",
              backgroundColor: alpha(WHATSAPP_GREEN, 0.15),
              color: WHATSAPP_GREEN,
              flexShrink: 0,
            }}
          >
            <WhatsAppIcon sx={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={700}>
              WhatsApp Floating Icon Settings
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1}>
          <Chip
            label={isActive ? "Active" : "Inactive"}
            color={isActive ? "success" : "default"}
            size="small"
            sx={{ fontWeight: 600 }}
          />
          <FormControlLabel
            control={
              <Switch
                inputProps={{ "aria-label": "Enable WhatsApp" }}
                checked={isActive}
                onChange={handleActiveToggle}
                color="primary"
                disabled={loading}
              />
            }
            label=""
            sx={{ m: 0 }}
          />
        </Box>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Display a floating WhatsApp button on your storefront for customer chat.
      </Typography>

      {loading ? (
        <WhatsAppSettingSkeleton />
      ) : isActive ? (
        <Fade in={isActive}>
          <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 2 }}>
            {/* ROW 1: WhatsApp Contact Number (Synced from Shop Settings) */}
            <Card
              elevation={0}
              sx={{
                p: { xs: 1.25, sm: 2 },
                borderRadius: 2,
                border: 1,
                borderColor: theme.palette.divider,
                backgroundColor: alpha(theme.palette.background.default, 0.6),
              }}
            >
              <Box
                display="flex"
                alignItems={{ xs: "stretch", sm: "center" }}
                flexWrap="wrap"
                justifyContent="space-between"
                flexDirection={{ xs: "column", sm: "row" }}
                gap={1.5}
              >
                <Box display="flex" alignItems="center" gap={1.5} minWidth={0}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: "50%",
                      backgroundColor: alpha(WHATSAPP_GREEN, 0.12),
                      color: WHATSAPP_GREEN,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <PhoneIphoneOutlinedIcon sx={{ fontSize: 22 }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase" }}>
                      WhatsApp Number (Shop Settings)
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        overflowWrap: "anywhere",
                        color: resolvedPhoneNumber ? "text.primary" : "text.secondary",
                      }}
                    >
                      {fetchingVendorNumber ? (
                        <Skeleton variant="text" width={140} />
                      ) : resolvedPhoneNumber ? (
                        resolvedPhoneNumber
                      ) : (
                        "Not set in Settings"
                      )}
                    </Typography>
                  </Box>
                </Box>

                <Button
                  variant="outlined"
                  size="small"
                  color="primary"
                  endIcon={<OpenInNewIcon fontSize="small" />}
                  onClick={handleRedirectToSettings}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 1.5,
                    whiteSpace: "nowrap",
                  }}
                >
                  Change in Settings
                </Button>
              </Box>

              {!resolvedPhoneNumber && !fetchingVendorNumber && (
                <Alert
                  severity="warning"
                  sx={{
                    mt: 1.5,
                    py: 0.5,
                    alignItems: "center",
                    flexWrap: "wrap",
                    "& .MuiAlert-message": { flex: "1 1 150px" },
                    "& .MuiAlert-action": { p: 0, mr: 0 },
                  }}
                  action={
                    <Button
                      color="inherit"
                      size="small"
                      onClick={handleRedirectToSettings}
                      sx={{ textTransform: "none", fontWeight: 600 }}
                    >
                      Configure
                    </Button>
                  }
                >
                  No WhatsApp number found in Shop Settings.
                </Alert>
              )}
            </Card>

            {/* ROW 2: Position & Product-wise Inquiry Settings */}
            <Grid container spacing={2.5}>
              {/* Position Selection */}
              <Grid item xs={12}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: "text.secondary",
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                    mb: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 0.8,
                  }}
                >
                  <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
                  Icon Position:
                </Typography>

                <Grid container spacing={1.5}>
                  {positionOptions.map((opt) => {
                    const isSelected = selectedPosition === opt.position;
                    return (
                      <Grid item xs={12} key={opt.position}>
                        <Card
                          elevation={0}
                          sx={{
                            height: "100%",
                            border: 2,
                            borderColor: isSelected
                              ? theme.palette.primary.main
                              : theme.palette.divider,
                            borderRadius: 2,
                            backgroundColor: isSelected
                              ? alpha(theme.palette.primary.main, 0.05)
                              : "background.paper",
                            cursor: "pointer",
                            transition: "all 0.25s ease-in-out",
                            "&:hover": {
                              borderColor: theme.palette.primary.main,
                              boxShadow: theme.shadows[2],
                              transform: "translateY(-2px)",
                            },
                          }}
                        >
                          <CardActionArea
                            onClick={() => handlePositionSelect(opt.position)}
                            sx={{
                              height: "100%",
                              p: { xs: 1.25, sm: 2 },
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-start",
                              justifyContent: "flex-start",
                            }}
                          >
                            <Box
                              display="flex"
                              alignItems="center"
                              justifyContent="space-between"
                              width="100%"
                              mb={1.2}
                            >
                              <Box display="flex" alignItems="center" gap={1} minWidth={0}>
                                <PlacementMockup
                                  position={opt.position}
                                  isSelected={isSelected}
                                  theme={theme}
                                />
                                <Box>
                                  <Typography
                                    variant="subtitle2"
                                    sx={{
                                      fontWeight: 700,
                                      color: isSelected
                                        ? theme.palette.primary.main
                                        : "text.primary",
                                    }}
                                  >
                                    {opt.title}
                                  </Typography>
                                  <Chip
                                    label={opt.badge}
                                    size="small"
                                    color={opt.badgeColor}
                                    sx={{
                                      height: 20,
                                      fontSize: "0.68rem",
                                      fontWeight: 600,
                                    }}
                                  />
                                </Box>
                              </Box>

                              <Radio
                                checked={isSelected}
                                value={opt.position}
                                color="primary"
                                checkedIcon={<CheckCircleIcon />}
                                sx={{ p: 0.5 }}
                              />
                            </Box>

                            <CardContent
                              sx={{ p: 0, width: "100%", "&:last-child": { pb: 0 } }}
                            >
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ fontSize: "0.8rem", lineHeight: 1.45 }}
                              >
                                {opt.description}
                              </Typography>
                            </CardContent>
                          </CardActionArea>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>

                {/* Product-Wise Inquiry Switch Box */}
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      color: "text.secondary",
                      textTransform: "uppercase",
                      letterSpacing: 0.8,
                      mb: 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.8,
                    }}
                  >
                    <ShoppingBagOutlinedIcon sx={{ fontSize: 16 }} />
                    Product Page Inquiries:
                  </Typography>

                  <Card
                    elevation={0}
                    sx={{
                      border: 1,
                      borderColor: displayOnProducts
                        ? alpha(WHATSAPP_GREEN, 0.4)
                        : theme.palette.divider,
                      borderRadius: 2,
                      p: { xs: 1.25, sm: 2 },
                      backgroundColor: displayOnProducts
                        ? alpha(WHATSAPP_GREEN, 0.03)
                        : "background.paper",
                      transition: "all 0.25s ease",
                    }}
                  >
                    <Box
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                      gap={1.5}
                    >
                      <Box display="flex" alignItems="center" gap={1.2} minWidth={0}>
                        <Box
                          sx={{
                            width: 32,
                            flexShrink: 0,
                            height: 32,
                            borderRadius: 1.5,
                            backgroundColor: displayOnProducts
                              ? alpha(WHATSAPP_GREEN, 0.15)
                              : alpha(theme.palette.grey[500], 0.1),
                            color: displayOnProducts
                              ? WHATSAPP_GREEN
                              : "text.secondary",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <ShoppingBagOutlinedIcon fontSize="small" />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            Product Inquiries
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Include product details in customer chat message
                          </Typography>
                        </Box>
                      </Box>

                      <FormControlLabel
                        control={
                          <Switch
                            inputProps={{ "aria-label": "Include product details" }}
                            checked={displayOnProducts}
                            onChange={handleProductToggle}
                            color="success"
                          />
                        }
                        label=""
                        sx={{ m: 0 }}
                      />
                    </Box>
                  </Card>
                </Box>
              </Grid>

              {/* Live Mini Preview Box */}
              <Grid item xs={12}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: "text.secondary",
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                    mb: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 0.8,
                  }}
                >
                  <StorefrontOutlinedIcon sx={{ fontSize: 16 }} />
                  Live Preview:
                </Typography>

                <Card
                  elevation={0}
                  sx={{
                    border: 1,
                    borderColor: theme.palette.divider,
                    borderRadius: 2,
                    p: 2,
                    minHeight: 240,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    position: "relative",
                    overflow: "hidden",
                    backgroundColor: alpha(theme.palette.grey[500], 0.03),
                  }}
                >
                  {/* Browser Mockup Top Bar */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      flexWrap: "wrap",
                      pb: 1.5,
                      borderBottom: 1,
                      borderColor: theme.palette.divider,
                    }}
                  >
                    <Box display="flex" alignItems="center" gap={0.8}>
                      <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "error.light" }} />
                      <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "warning.light" }} />
                      <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "success.light" }} />
                    </Box>
                    <Typography variant="caption" sx={{ fontSize: "0.72rem", color: "text.secondary" }}>
                      Storefront Preview
                    </Typography>
                    <Chip
                      label={selectedPosition === WHATSAPP_POSITIONS.BOTTOM_LEFT ? "Left" : "Right"}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ height: 20, fontSize: "0.65rem", fontWeight: 600 }}
                    />
                  </Box>

                  {/* Mock Page Content Body */}
                  <Box sx={{ my: 2, flexGrow: 1, display: "flex", flexDirection: "column", gap: 1 }}>
                    <Skeleton variant="text" width="70%" height={20} />
                    <Skeleton variant="rectangular" width="100%" height={40} sx={{ borderRadius: 1 }} />
                    <Box display="flex" gap={1} mt={0.5}>
                      <Skeleton variant="rounded" width="48%" height={32} />
                      <Skeleton variant="rounded" width="48%" height={32} />
                    </Box>
                  </Box>

                  {/* Floating Trigger Rendered in Preview */}
                  <WhatsAppFloatingTrigger
                    phoneNumber={resolvedPhoneNumber}
                    position={selectedPosition}
                    product={displayOnProducts ? { name: "Sample Product", price: "LKR 4,500" } : null}
                    isPreview={true}
                    size={46}
                  />
                </Card>
              </Grid>
            </Grid>
          </Box>
        </Fade>
      ) : (
        <Fade in={!isActive}>
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              p: 2,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.grey[500], 0.05),
              border: `1px dashed ${theme.palette.divider}`,
              textAlign: "center",
              gap: 1.5,
            }}
          >
            <InfoOutlinedIcon sx={{ fontSize: 36, color: "text.disabled" }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "text.secondary" }}>
              WhatsApp Icon Inactive
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ maxWidth: 400, fontSize: "0.82rem" }}
            >
              Enable the switch above to display the WhatsApp floating button on your storefront.
            </Typography>
          </Box>
        </Fade>
      )}
    </Box>
  );
};

WhatsAppSettingSection.propTypes = {
  whatsAppFloatingSettings: PropTypes.shape({
    is_active: PropTypes.bool,
    position: PropTypes.oneOf(["bottom-left", "bottom-right"]),
    display_on_products: PropTypes.bool,
    phone_number: PropTypes.string,
  }),
  onWhatsAppSettingChange: PropTypes.func,
  vendorWhatsAppNumber: PropTypes.string,
  vendorId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  loading: PropTypes.bool,
};

export default WhatsAppSettingSection;
