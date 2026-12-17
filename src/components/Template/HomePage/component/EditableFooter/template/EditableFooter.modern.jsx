import { useState } from "react";
import {
  Box,
  Button,
  Container,
  Grid,
  IconButton,
  InputAdornment,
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
  LinkedIn,
  MailOutline,
  Twitter,
} from "@mui/icons-material";
import { templateProps } from "../EditableFooter.type.js";
import { useSelector } from "react-redux";
import { getLogoImageSrc, getLogoRadiusStyle } from "../../../../../../utils/logoSettings.js";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";

const EditableFooterModern = ({ local }) => {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#0EA5E9";

  const logoSettings = useSelector((state) => state.basic.logoSettings);
  const logoSrc = getLogoImageSrc(logoSettings, local?.logo || "/Logo2.png");
  const aboutText =
    local?.aboutText ||
    "Discover a seamless marketplace where verified vendors offer top-quality products at competitive prices with secure payments and fast delivery.";
  const columns = Array.isArray(local?.columns) ? local.columns : [];
  const copyright = local?.copyright || "Biz Buddy Shops © Copyright Reserved.";

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setNewsletterEmail("");
    }
  };

  const totalColumns = Math.max(1, columns.length);
  const colSpan =
    totalColumns <= 2 ? 6 : totalColumns === 3 ? 4 : totalColumns === 4 ? 3 : 2.4;

  return (
    <Box
      component="footer"
      sx={{
        width: "100%",
        background: "linear-gradient(180deg, #0F172A 0%, #020617 100%)",
        color: "#F8FAFC",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top Ambient Glow Line */}
      <Box
        sx={{
          height: "2px",
          width: "100%",
          background: `linear-gradient(90deg, transparent 0%, ${primaryColor} 50%, #6366F1 80%, transparent 100%)`,
        }}
      />

      <Container
        maxWidth="xl"
        sx={{
          pt: { xs: 2, md: 3 },
          pb: { xs: 2, md: 3 },
          px: { xs: 2.5, sm: 4, md: 6 },
        }}
      >
        {/* Newsletter Callout Banner */}
        <Box
          sx={{
            mb: { xs: 5, md: 6 },
            p: { xs: 3, sm: 3, md: 2 },
            borderRadius: "20px",
            background: "linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.01) 100%)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "flex-start", md: "center" },
            justifyContent: "space-between",
            gap: { xs: 2.5, md: 4 },
          }}
        >
          <Box sx={{ maxWidth: 540 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                color: "#FFFFFF",
                fontSize: { xs: "1.05rem", md: "1.2rem" },
                mb: 0.5,
                letterSpacing: "-0.01em",
              }}
            >
              Stay ahead with curated marketplace updates
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "#94A3B8", fontSize: "0.85rem", lineHeight: 1.6 }}
            >
              Get weekly highlights of new arrivals, exclusive vendor discounts, and seasonal offers.
            </Typography>
          </Box>

          <Box sx={{ width: { xs: "100%", md: "auto" }, minWidth: { md: 380 } }}>
            {subscribed ? (
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1.2,
                  px: 2.5,
                  py: 1.2,
                  borderRadius: "50px",
                  bgcolor: "rgba(16, 185, 129, 0.15)",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                  color: "#34D399",
                }}
              >
                <CheckCircle sx={{ fontSize: 20 }} />
                <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.85rem" }}>
                  Thank you for subscribing!
                </Typography>
              </Box>
            ) : (
              <Box
                component="form"
                onSubmit={handleSubscribe}
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 1.5,
                  width: "100%",
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailOutline sx={{ color: "#64748B", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                    sx: {
                      borderRadius: "50px",
                      bgcolor: "rgba(255, 255, 255, 0.05)",
                      color: "#FFFFFF",
                      fontSize: "0.85rem",
                      px: 1,
                      "& fieldset": { borderColor: "rgba(255, 255, 255, 0.12)" },
                      "&:hover fieldset": { borderColor: primaryColor },
                      "&.Mui-focused fieldset": { borderColor: primaryColor },
                    },
                  }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                  sx={{
                    whiteSpace: "nowrap",
                    borderRadius: "50px",
                    px: 3,
                    py: 1,
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    textTransform: "none",
                    background: `linear-gradient(135deg, ${primaryColor} 0%, #6366F1 100%)`,
                    boxShadow: `0 4px 14px ${alpha(primaryColor, 0.35)}`,
                    "&:hover": {
                      background: `linear-gradient(135deg, ${primaryColor} 20%, #4F46E5 100%)`,
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  Subscribe
                </Button>
              </Box>
            )}
          </Box>
        </Box>

        {/* Main Footer Columns */}
        <Grid container spacing={{ xs: 4, md: 5 }} justifyContent="space-between">
          {/* Brand & About Column */}
          <Grid item xs={12} md={4} lg={3.5}>
            <Box sx={{ mb: 2 }}>
              <Box
                component="img"
                src={logoSrc}
                alt="Logo"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
                sx={{
                  maxHeight: 46,
                  maxWidth: 200,
                  height: "auto",
                  width: "auto",
                  objectFit: "contain",
                  display: "block",
                  borderRadius: getLogoRadiusStyle(logoSettings),
                }}
              />
            </Box>

            {aboutText && (
              <Typography
                variant="body2"
                sx={{
                  color: "#94A3B8",
                  lineHeight: 1.75,
                  fontSize: "0.875rem",
                  mb: 3,
                  maxWidth: 360,
                }}
              >
                {aboutText}
              </Typography>
            )}

            {/* Social Links */}
            <Stack direction="row" spacing={1.2}>
              {[
                { icon: <Facebook sx={{ fontSize: 18 }} />, label: "Facebook" },
                { icon: <Twitter sx={{ fontSize: 18 }} />, label: "Twitter" },
                { icon: <Instagram sx={{ fontSize: 18 }} />, label: "Instagram" },
                { icon: <LinkedIn sx={{ fontSize: 18 }} />, label: "LinkedIn" },
              ].map((social, i) => (
                <IconButton
                  key={i}
                  size="small"
                  aria-label={social.label}
                  sx={{
                    width: 38,
                    height: 38,
                    color: "#94A3B8",
                    bgcolor: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: "12px",
                    transition: "all 0.25s ease",
                    "&:hover": {
                      color: "#FFFFFF",
                      bgcolor: alpha(primaryColor, 0.2),
                      borderColor: alpha(primaryColor, 0.5),
                      transform: "translateY(-2px)",
                      boxShadow: `0 6px 16px -2px ${alpha(primaryColor, 0.3)}`,
                    },
                  }}
                >
                  {social.icon}
                </IconButton>
              ))}
            </Stack>
          </Grid>

          {/* Navigation Link Columns */}
          <Grid item xs={12} md={8} lg={8}>
            <Grid container spacing={{ xs: 3, sm: 4, md: 3 }} justifyContent="flex-start">
              {columns.map((column, cIdx) => (
                <Grid
                  item
                  xs={6}
                  sm={4}
                  md={colSpan}
                  key={`${column.title || "col"}-${cIdx}`}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 700,
                      color: "#F8FAFC",
                      fontSize: "0.9rem",
                      mb: 2.5,
                      letterSpacing: "0.03em",
                      textTransform: "uppercase",
                    }}
                  >
                    {column.title}
                  </Typography>

                  <Stack spacing={1.4}>
                    {(column.links || []).map((link, lIdx) => {
                      const label =
                        typeof link === "string" ? link : link?.label || link?.text || "";
                      if (!label) return null;
                      return (
                        <MuiLink
                          key={lIdx}
                          sx={{
                            color: "#94A3B8",
                            fontSize: "0.84rem",
                            lineHeight: 1.5,
                            textDecoration: "none",
                            fontWeight: 400,
                            cursor: "pointer",
                            display: "inline-block",
                            transition: "all 0.2s ease",
                            "&:hover": {
                              color: "#38BDF8",
                              transform: "translateX(4px)",
                              textDecoration: "none",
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
          </Grid>
        </Grid>

        {/* Bottom Bar: Copyright & Policies */}
        <Box
          sx={{
            mt: 3,
            pt: 2,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography variant="caption" sx={{ color: "#64748B", fontSize: "0.8rem" }}>
            {copyright}
          </Typography>

          <Stack direction="row" spacing={{ xs: 1.5, sm: 3 }} useFlexGap alignItems="center" justifyContent="center" flexWrap="wrap">
            {["Privacy Policy", "Terms and Conditions", "Cookie Preferences"].map((policy, idx) => (
              <MuiLink
                key={idx}
                sx={{
                  color: "#64748B",
                  fontSize: "0.8rem",
                  textDecoration: "none",
                  cursor: "pointer",
                  transition: "color 0.2s ease",
                  "&:hover": {
                    color: primaryColor,
                    textDecoration: "underline",
                  },
                }}
              >
                {policy}
              </MuiLink>
            ))}
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

EditableFooterModern.propTypes = templateProps;

export default EditableFooterModern;
