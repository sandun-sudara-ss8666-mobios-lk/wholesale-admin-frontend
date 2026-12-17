import { useMemo } from "react";
import PropTypes from "prop-types";
import {
  Box,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CasinoOutlinedIcon from "@mui/icons-material/CasinoOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

const PROMOTION_TYPES = {
  SPIN_WHEEL: "SPIN_WHEEL",
  DIRECT_OFFER: "DIRECT_OFFER",
};

const PromotionSettingSkeleton = () => (
  <Grid container spacing={2}>
    <Grid item xs={12}>
      <Skeleton variant="text" width="60%" height={24} sx={{ mb: 2 }} />
    </Grid>
    <Grid item xs={12} sm={6}>
      <Skeleton variant="rounded" height={160} />
    </Grid>
    <Grid item xs={12} sm={6}>
      <Skeleton variant="rounded" height={160} />
    </Grid>
  </Grid>
);

const PromotionSettingSection = ({
  promotionSettings = { is_active: false, type: PROMOTION_TYPES.SPIN_WHEEL },
  onPromotionSettingChange,
  loading = false,
}) => {
  const theme = useTheme();
  const isActive = Boolean(promotionSettings?.is_active);
  const selectedType =
    promotionSettings?.type && promotionSettings?.type !== PROMOTION_TYPES.SPIN_WHEEL
      ? promotionSettings.type
      : PROMOTION_TYPES.DIRECT_OFFER;

  const containerSx = useMemo(
    () => ({
      border: 1,
      borderColor: theme.palette.primary.main,
      borderRadius: "10px",
      p: { xs: 2, sm: 3 },
      height: "100%",
      minHeight: "300px",
      display: "flex",
      flexDirection: "column",
    }),
    [theme.palette.primary.main]
  );

  const handleActiveToggle = (event) => {
    onPromotionSettingChange?.("is_active", event.target.checked);
    // Ensure active type is DIRECT_OFFER when enabling
    if (event.target.checked && (!promotionSettings?.type || promotionSettings?.type === PROMOTION_TYPES.SPIN_WHEEL)) {
      onPromotionSettingChange?.("type", PROMOTION_TYPES.DIRECT_OFFER);
    }
  };

  const handleTypeSelect = (type, disabled = false) => {
    if (disabled) return;
    onPromotionSettingChange?.("type", type);
  };

  const options = [
    {
      type: PROMOTION_TYPES.SPIN_WHEEL,
      title: "Spin the Wheel",
      badge: "Disabled",
      disabled: true,
      disabledReason: "Spin the Wheel is currently disabled",
      icon: (
        <CasinoOutlinedIcon
          sx={{
            fontSize: 34,
            color: "text.disabled",
          }}
        />
      ),
      description:
        "Customers spin an interactive lucky wheel to win exclusive discount coupons and promo codes (currently unavailable).",
    },
    {
      type: PROMOTION_TYPES.DIRECT_OFFER,
      title: "Direct Get Offer",
      badge: "Instant Claim",
      disabled: false,
      icon: (
        <LocalOfferOutlinedIcon
          sx={{
            fontSize: 34,
            color:
              selectedType === PROMOTION_TYPES.DIRECT_OFFER
                ? theme.palette.primary.main
                : "text.secondary",
          }}
        />
      ),
      description:
        "Customers receive an instant promotional pop-up banner to directly claim their discount offer.",
    },
  ];

  return (
    <Box sx={containerSx}>
      {/* Header Row */}
      <Box
        display="flex"
        flexDirection="row"
        flexWrap="wrap"
        justifyContent="space-between"
        alignItems="center"
        gap={1.5}
        mb={2}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <CampaignOutlinedIcon color="primary" sx={{ fontSize: 26 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Promotion Settings
          </Typography>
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

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        Enable promotional popups on your storefront and manage their appearance
        in the page editor.
      </Typography>

      {loading ? (
        <PromotionSettingSkeleton />
      ) : isActive ? (
        <Fade in={isActive}>
          <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: "text.secondary",
                textTransform: "uppercase",
                letterSpacing: 0.8,
                mb: 1.5,
                display: "block",
              }}
            >
              Choose Promotion Format:
            </Typography>

            <Grid container spacing={2}>
              {options.map((option) => {
                const isSelected = selectedType === option.type;
                return (
                  <Grid item xs={12} sm={6} key={option.type}>
                    <Tooltip
                      title={option.disabled ? option.disabledReason : ""}
                      arrow
                      placement="top"
                    >
                      <Box sx={{ height: "100%" }}>
                        <Card
                          elevation={0}
                          sx={{
                            height: "100%",
                            border: 2,
                            borderColor: option.disabled
                              ? theme.palette.divider
                              : isSelected
                              ? theme.palette.primary.main
                              : theme.palette.divider,
                            borderRadius: 2,
                            backgroundColor: option.disabled
                              ? alpha(theme.palette.action.disabledBackground, 0.4)
                              : isSelected
                              ? alpha(theme.palette.primary.main, 0.05)
                              : "background.paper",
                            opacity: option.disabled ? 0.6 : 1,
                            cursor: option.disabled ? "not-allowed" : "pointer",
                            transition: "all 0.25s ease-in-out",
                            position: "relative",
                            ...(!option.disabled && {
                              "&:hover": {
                                borderColor: theme.palette.primary.main,
                                boxShadow: theme.shadows[2],
                                transform: "translateY(-2px)",
                              },
                            }),
                          }}
                        >
                          <CardActionArea
                            disabled={option.disabled}
                            onClick={() => handleTypeSelect(option.type, option.disabled)}
                            sx={{
                              height: "100%",
                              p: 2,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-start",
                              justifyContent: "flex-start",
                              cursor: option.disabled ? "not-allowed" : "pointer",
                            }}
                          >
                            <Box
                              display="flex"
                              alignItems="center"
                              justifyContent="space-between"
                              width="100%"
                              mb={1.5}
                            >
                              <Box display="flex" alignItems="center" gap={1.2}>
                                <Box
                                  sx={{
                                    p: 1,
                                    borderRadius: 1.5,
                                    backgroundColor: option.disabled
                                      ? alpha(theme.palette.grey[400], 0.1)
                                      : isSelected
                                      ? alpha(theme.palette.primary.main, 0.12)
                                      : alpha(theme.palette.grey[500], 0.08),
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  {option.icon}
                                </Box>
                                <Box>
                                  <Typography
                                    variant="subtitle2"
                                    sx={{
                                      fontWeight: 700,
                                      color: option.disabled
                                        ? "text.disabled"
                                        : isSelected
                                        ? theme.palette.primary.main
                                        : "text.primary",
                                    }}
                                  >
                                    {option.title}
                                  </Typography>
                                  <Chip
                                    label={option.badge}
                                    size="small"
                                    sx={{
                                      height: 20,
                                      fontSize: "0.68rem",
                                      fontWeight: 600,
                                      bgcolor: option.disabled
                                        ? "grey.200"
                                        : isSelected
                                        ? alpha(theme.palette.primary.main, 0.15)
                                        : "grey.100",
                                      color: option.disabled
                                        ? "text.disabled"
                                        : isSelected
                                        ? theme.palette.primary.main
                                        : "text.secondary",
                                    }}
                                  />
                                </Box>
                              </Box>

                              <Radio
                                checked={isSelected && !option.disabled}
                                disabled={option.disabled}
                                value={option.type}
                                color="primary"
                                checkedIcon={<CheckCircleIcon />}
                                sx={{ p: 0.5 }}
                              />
                            </Box>

                            <CardContent sx={{ p: 0, width: "100%", "&:last-child": { pb: 0 } }}>
                              <Typography
                                variant="body2"
                                color={option.disabled ? "text.disabled" : "text.secondary"}
                                sx={{ fontSize: "0.82rem", lineHeight: 1.45 }}
                              >
                                {option.description}
                              </Typography>
                            </CardContent>
                          </CardActionArea>
                        </Card>
                      </Box>
                    </Tooltip>
                  </Grid>
                );
              })}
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
              p: 3,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.grey[500], 0.05),
              border: `1px dashed ${theme.palette.divider}`,
              textAlign: "center",
              gap: 1.5,
            }}
          >
            <InfoOutlinedIcon
              sx={{ fontSize: 36, color: "text.disabled" }}
            />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "text.secondary" }}>
              Promotions are Inactive
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ maxWidth: 420, fontSize: "0.82rem" }}
            >
              When inactive, the Promotion Popup tab will be hidden from the
              template page editor and will not display to your storefront
              visitors. Toggle the switch above to activate and configure your
              promotion type.
            </Typography>
          </Box>
        </Fade>
      )}
    </Box>
  );
};

PromotionSettingSection.propTypes = {
  promotionSettings: PropTypes.shape({
    is_active: PropTypes.bool,
    type: PropTypes.string,
  }),
  onPromotionSettingChange: PropTypes.func,
  loading: PropTypes.bool,
};

export default PromotionSettingSection;
