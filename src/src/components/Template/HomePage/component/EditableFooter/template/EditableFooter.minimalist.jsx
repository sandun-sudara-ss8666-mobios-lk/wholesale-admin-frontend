import { useState } from "react";
import {
  Box,
  Button,
  Container,
  Divider,
  Grid,
  IconButton,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  ArrowForward,
  CheckCircle,
  Facebook,
  Instagram,
  KeyboardArrowUp,
  LinkedIn,
  NatureOutlined,
  PublicOutlined,
  SpaOutlined,
  Twitter,
  WorkspacePremiumOutlined,
} from "@mui/icons-material";
import { templateProps } from "../EditableFooter.type.js";
import { useSelector } from "react-redux";
import { getLogoImageSrc, getLogoRadiusStyle } from "../../../../../../utils/logoSettings.js";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";

const COMMITMENTS = [
  { icon: SpaOutlined, text: "100% Botanical Purity" },
  { icon: NatureOutlined, text: "Sustainably Harvested" },
  { icon: WorkspacePremiumOutlined, text: "Cruelty-Free & Vegan" },
  { icon: PublicOutlined, text: "Carbon-Neutral Delivery" },
];

const EditableFooterMinimalist = ({ local }) => {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#C48464";

  const logoSettings = useSelector((state) => state.basic?.logoSettings);
  const logoSrc = getLogoImageSrc(logoSettings, local?.logo || "/Logo2.png");

  const aboutText =
    local?.aboutText ||
    "Embrace your natural radiance with thoughtfully formulated botanical essentials. Crafted with pure ingredients for a radiant, balanced lifestyle.";
  const columns = Array.isArray(local?.columns) ? local.columns : [];
  const copyright =
    local?.copyright || "LUMIÈRE Studio © 2026. All Rights Reserved.";

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setNewsletterEmail("");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Determine balanced column span for navigation links
  const totalCols = Math.max(1, columns.length);
  const getColSpan = () => {
    if (totalCols === 1) return { xs: 12, sm: 12, md: 12 };
    if (totalCols === 2) return { xs: 6, sm: 6, md: 6 };
    if (totalCols === 3) return { xs: 6, sm: 4, md: 4 };
    if (totalCols === 4) return { xs: 6, sm: 6, md: 3 };
    return { xs: 6, sm: 4, md: 2.4 };
  };
  const colSpan = getColSpan();

  return (
    <Box
      component="footer"
      sx={{
        width: "100%",
        bgcolor: "#14100E",
        color: "#EDE6DF",
        borderTop: "1px solid rgba(226, 218, 208, 0.1)",
        position: "relative",
        pt: { xs: 7, md: 9 },
        pb: 4,
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 2.5, sm: 4, md: 6 } }}>
        {/* ================================================================ */}
        {/* TOP ROW: Brand Statement (Left) + Editorial Newsletter (Right)    */}
        {/* ================================================================ */}
        <Grid
          container
          spacing={{ xs: 4, md: 6, lg: 8 }}
          alignItems="flex-start"
          justifyContent="space-between"
          sx={{ mb: { xs: 5, md: 7 } }}
        >
          {/* Brand Info & Mission Statement */}
          <Grid item xs={12} lg={6}>
            <Box sx={{ maxWidth: 520 }}>
              {/* Logo / Wordmark */}
              {logoSrc && !logoError ? (
                <Box
                  component="img"
                  src={logoSrc}
                  alt="Store Logo"
                  onError={() => setLogoError(true)}
                  sx={{
                    height: { xs: 34, sm: 40 },
                    maxWidth: 180,
                    objectFit: "contain",
                    borderRadius: getLogoRadiusStyle(logoSettings),
                    filter: "brightness(0) invert(1)",
                    mb: 2.2,
                  }}
                />
              ) : (
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "'Playfair Display', serif, sans-serif",
                    fontWeight: 600,
                    letterSpacing: "0.18em",
                    color: "#FFFFFF",
                    fontSize: { xs: "1.5rem", sm: "1.85rem" },
                    mb: 1.8,
                    textTransform: "uppercase",
                  }}
                >
                  LUMIÈRE
                </Typography>
              )}

              {/* Tagline / Mission */}
              <Typography
                variant="body2"
                sx={{
                  color: "#A6988D",
                  lineHeight: 1.85,
                  fontSize: { xs: "0.88rem", sm: "0.94rem" },
                  letterSpacing: "0.01em",
                  mb: 3,
                }}
              >
                {aboutText}
              </Typography>

              {/* Minimalist Social Media Outlines */}
              <Stack direction="row" spacing={1.5} alignItems="center">
                {[
                  { Icon: Instagram, label: "Instagram" },
                  { Icon: Facebook, label: "Facebook" },
                  { Icon: Twitter, label: "Twitter" },
                  { Icon: LinkedIn, label: "LinkedIn" },
                ].map(({ Icon, label }, idx) => (
                  <IconButton
                    key={idx}
                    size="small"
                    aria-label={label}
                    sx={{
                      color: "#A6988D",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                      bgcolor: "transparent",
                      width: 38,
                      height: 38,
                      borderRadius: "50%",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        color: "#FFFFFF",
                        bgcolor: primaryColor,
                        borderColor: primaryColor,
                        transform: "translateY(-3px)",
                        boxShadow: `0 6px 18px ${alpha(primaryColor, 0.35)}`,
                      },
                    }}
                  >
                    <Icon sx={{ fontSize: 18 }} />
                  </IconButton>
                ))}
              </Stack>
            </Box>
          </Grid>

          {/* Minimalist Journal / Newsletter Subscribe Box */}
          <Grid item xs={12} lg={5}>
            <Box
              sx={{
                bgcolor: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "22px",
                p: { xs: 3, sm: 3.5 },
                backdropFilter: "blur(12px)",
              }}
            >
              <Typography
                variant="overline"
                sx={{
                  color: primaryColor,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  fontSize: "0.72rem",
                  display: "block",
                  mb: 0.8,
                }}
              >
                THE BOTANICAL JOURNAL
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  fontFamily: "'Playfair Display', serif, sans-serif",
                  fontWeight: 500,
                  color: "#FFFFFF",
                  fontSize: { xs: "1.1rem", sm: "1.25rem" },
                  lineHeight: 1.35,
                  mb: 1,
                }}
              >
                Subscribe for curated edits & seasonal rituals.
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: "#918377",
                  fontSize: "0.85rem",
                  lineHeight: 1.6,
                  mb: 2.5,
                }}
              >
                Receive mindful skincare inspirations, private pre-launch access,
                and restorative floral formulas.
              </Typography>

              {/* Subscription Form */}
              <Box component="form" onSubmit={handleSubscribe}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    bgcolor: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    borderRadius: "32px",
                    p: "4px 6px 4px 16px",
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      bgcolor: "rgba(255, 255, 255, 0.08)",
                      boxShadow: `0 0 0 2px ${alpha(primaryColor, 0.25)}`,
                    },
                  }}
                >
                  <TextField
                    fullWidth
                    variant="standard"
                    placeholder="Enter your email address..."
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    InputProps={{
                      disableUnderline: true,
                      sx: {
                        color: "#FFFFFF",
                        fontSize: "0.88rem",
                        "& input::placeholder": {
                          color: "#7C6D62",
                          opacity: 1,
                        },
                      },
                    }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                    sx={{
                      borderRadius: "24px",
                      bgcolor: primaryColor,
                      color: "#FFFFFF",
                      px: { xs: 2, sm: 2.8 },
                      py: 0.85,
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      textTransform: "none",
                      letterSpacing: "0.02em",
                      boxShadow: "none",
                      whiteSpace: "nowrap",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        bgcolor: alpha(primaryColor, 0.88),
                        boxShadow: `0 4px 14px ${alpha(primaryColor, 0.35)}`,
                        transform: "translateY(-1px)",
                      },
                    }}
                  >
                    Join
                  </Button>
                </Box>

                {subscribed && (
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ mt: 1.5 }}
                  >
                    <CheckCircle sx={{ fontSize: 16, color: "#86EFAC" }} />
                    <Typography
                      variant="caption"
                      sx={{ color: "#86EFAC", fontWeight: 500 }}
                    >
                      Thank you for joining our mindful community.
                    </Typography>
                  </Stack>
                )}
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* Hairline Divider */}
        <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.08)", my: 4 }} />

        {/* ================================================================ */}
        {/* MIDDLE ROW: Full-Width Multi-Column Navigation Grid               */}
        {/* ================================================================ */}
        <Grid container spacing={{ xs: 4, sm: 4, md: 5 }} sx={{ mb: 5 }}>
          {columns.map((col, idx) => (
            <Grid
              item
              xs={colSpan.xs}
              sm={colSpan.sm}
              md={colSpan.md}
              key={col?.title || idx}
            >
              {/* Column Title with Minimal Indicator */}
              <Box sx={{ mb: 2.2 }}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    color: "#FFFFFF",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    fontSize: "0.78rem",
                    mb: 1,
                  }}
                >
                  {col?.title || `Menu ${idx + 1}`}
                </Typography>
                <Box
                  sx={{
                    width: 22,
                    height: 2,
                    bgcolor: primaryColor,
                    borderRadius: "1px",
                    opacity: 0.85,
                  }}
                />
              </Box>

              {/* Navigation Links with Smooth Minimal Hover */}
              <Stack spacing={1.3}>
                {(col?.links || []).map((link, lIdx) => {
                  const label =
                    typeof link === "string"
                      ? link
                      : link?.label || link?.text || "";
                  const path =
                    typeof link === "string" ? "#" : link?.path || "#";
                  const isExternal =
                    Boolean(link?.isLink) && path?.startsWith("http");

                  if (!label) return null;

                  return (
                    <MuiLink
                      key={lIdx}
                      href={path}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      underline="none"
                      sx={{
                        color: "#9C8E82",
                        fontSize: "0.88rem",
                        lineHeight: 1.5,
                        display: "inline-block",
                        width: "fit-content",
                        transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                        "&:hover": {
                          color: "#FFFFFF",
                          transform: "translateX(4px)",
                        },
                      }}
                    >
                      {label}
                    </MuiLink>
                  );
                })}
              </Stack>
            </Grid>
          ))}
        </Grid>

        {/* ================================================================ */}
        {/* BRAND VALUES STRIP: Minimalist Craft Badges                      */}
        {/* ================================================================ */}
        <Box
          sx={{
            py: 2.5,
            px: { xs: 2, sm: 3 },
            borderRadius: "14px",
            bgcolor: "rgba(255, 255, 255, 0.02)",
            border: "1px solid rgba(255, 255, 255, 0.05)",
            mb: 4,
          }}
        >
          <Grid container spacing={2} justifyContent="space-around">
            {COMMITMENTS.map(({ icon: Icon, text }, i) => (
              <Grid
                item
                xs={6}
                md={3}
                key={i}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: { xs: "flex-start", md: "center" },
                  gap: 1.2,
                }}
              >
                <Icon sx={{ fontSize: 18, color: primaryColor, opacity: 0.85 }} />
                <Typography
                  variant="caption"
                  sx={{
                    color: "#8C7D72",
                    fontSize: "0.78rem",
                    letterSpacing: "0.04em",
                    fontWeight: 500,
                  }}
                >
                  {text}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* ================================================================ */}
        {/* BOTTOM ROW: Copyright + Legal Links + Back to Top Button         */}
        {/* ================================================================ */}
        <Box
          sx={{
            pt: 3,
            borderTop: "1px solid rgba(255, 255, 255, 0.06)",
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2.5,
          }}
        >
          {/* Copyright Statement */}
          <Typography
            variant="caption"
            sx={{
              color: "#7A6C62",
              fontSize: "0.78rem",
              letterSpacing: "0.02em",
              textAlign: { xs: "center", md: "left" },
            }}
          >
            {copyright}
          </Typography>

          {/* Legal / Policy Links */}
          <Stack
            direction="row"
            spacing={{ xs: 2, sm: 3 }}
            alignItems="center"
            sx={{ flexWrap: "wrap", justifyContent: "center" }}
          >
            {[
              "Privacy Policy",
              "Terms of Service",
              "Sustainability",
              "Accessibility",
            ].map((item, idx) => (
              <MuiLink
                key={idx}
                href="#"
                underline="none"
                sx={{
                  color: "#7A6C62",
                  fontSize: "0.76rem",
                  letterSpacing: "0.02em",
                  transition: "color 0.2s ease",
                  "&:hover": { color: "#EDE6DF" },
                }}
              >
                {item}
              </MuiLink>
            ))}
          </Stack>

          {/* Minimalist Back To Top Button */}
          <Button
            size="small"
            onClick={scrollToTop}
            endIcon={<KeyboardArrowUp sx={{ fontSize: 18 }} />}
            sx={{
              color: "#8C7D72",
              fontSize: "0.76rem",
              fontWeight: 500,
              textTransform: "none",
              letterSpacing: "0.04em",
              px: 1.5,
              py: 0.5,
              borderRadius: "16px",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              bgcolor: "transparent",
              transition: "all 0.2s ease",
              "&:hover": {
                color: "#FFFFFF",
                borderColor: "rgba(255, 255, 255, 0.25)",
                bgcolor: "rgba(255, 255, 255, 0.04)",
                transform: "translateY(-1px)",
              },
            }}
          >
            Back to top
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

EditableFooterMinimalist.displayName = "EditableFooterMinimalist";
EditableFooterMinimalist.propTypes = templateProps;

export default EditableFooterMinimalist;
