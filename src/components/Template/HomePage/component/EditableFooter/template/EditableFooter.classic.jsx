import {
  Box,
  Container,
  Grid,
  Link as MuiLink,
  Stack,
  Typography,
} from "@mui/material";
import { KeyboardArrowUp } from "@mui/icons-material";
import { templateProps } from "../EditableFooter.type.js";
import { useSelector } from "react-redux";
import { getLogoImageSrc, getLogoRadiusStyle } from "../../../../../../utils/logoSettings.js";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";

const EditableFooterClassic = ({ local }) => {
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const primaryColor = selectedColorPalette?.primary || "#FF7A00";

  const logoSettings = useSelector((state) => state.basic.logoSettings);
  const logoSrc = getLogoImageSrc(logoSettings, local?.logo || "/Logo2.png");
  const aboutText =
    local?.aboutText ||
    "Shop Buddy is your reliable marketplace for authentic products, competitive prices, and fast doorstep delivery across the country.";
  const columns = Array.isArray(local?.columns) ? local.columns : [];
  const copyright = local?.copyright || "Shop Buddy Marketplace © 2026. All Rights Reserved.";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalColumns = Math.max(1, columns.length);
  const colSpan = totalColumns <= 2 ? 6 : totalColumns === 3 ? 4 : 3;

  return (
    <Box component="footer" sx={{ width: "100%", bgcolor: "#1E293B", color: "#F8FAFC" }}>
      {/* 1. Back to Top Bar */}
      <Box
        onClick={scrollToTop}
        sx={{
          bgcolor: "#0F172A",
          py: 1.2,
          textAlign: "center",
          cursor: "pointer",
          borderBottom: "1px solid #334155",
          transition: "background-color 0.2s ease",
          "&:hover": { bgcolor: "#1E293B" },
        }}
      >
        <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.8, color: "#CBD5E1" }}>
          <KeyboardArrowUp sx={{ fontSize: 20 }} />
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.82rem" }}>
            Back to top
          </Typography>
        </Box>
      </Box>

      {/* 2. Main Footer Links Container */}
      <Container maxWidth="xl" sx={{ pt: 6, pb: 4, px: { xs: 2.5, md: 4 } }}>
        <Grid container spacing={4} justifyContent="space-between">
          {/* Brand & About */}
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
                  maxHeight: 44,
                  maxWidth: 180,
                  height: "auto",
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
                  lineHeight: 1.7,
                  fontSize: "0.86rem",
                  mb: 2.5,
                  maxWidth: 360,
                }}
              >
                {aboutText}
              </Typography>
            )}
          </Grid>

          {/* Dynamic Link Columns */}
          <Grid item xs={12} md={8} lg={8}>
            <Grid container spacing={{ xs: 3, md: 4 }}>
              {columns.map((column, cIdx) => (
                <Grid item xs={6} sm={4} md={colSpan} key={`${column.title || "col"}-${cIdx}`}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 800,
                      color: "#FFFFFF",
                      fontSize: "0.92rem",
                      mb: 2,
                      letterSpacing: "0.02em",
                      textTransform: "uppercase",
                    }}
                  >
                    {column.title}
                  </Typography>

                  <Stack spacing={1.2}>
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
                            textDecoration: "none",
                            fontWeight: 400,
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            "&:hover": {
                              color: primaryColor,
                              textDecoration: "none",
                              transform: "translateX(3px)",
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

        {/* 3. Bottom Strip: Copyright & Policies */}
        <Box
          sx={{
            mt: 5,
            pt: 3,
            borderTop: "1px solid #334155",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography variant="caption" sx={{ color: "#94A3B8", fontSize: "0.8rem" }}>
            {copyright}
          </Typography>

          <Stack direction="row" spacing={{ xs: 1.5, sm: 3 }} useFlexGap alignItems="center" justifyContent="center" flexWrap="wrap">
            {["Privacy Notice", "Conditions of Use", "Security Standards", "Interest-Based Ads"].map((item, idx) => (
              <MuiLink
                key={idx}
                sx={{
                  color: "#94A3B8",
                  fontSize: "0.78rem",
                  textDecoration: "none",
                  cursor: "pointer",
                  "&:hover": { color: primaryColor, textDecoration: "underline" },
                }}
              >
                {item}
              </MuiLink>
            ))}
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

EditableFooterClassic.propTypes = templateProps;

export default EditableFooterClassic;
