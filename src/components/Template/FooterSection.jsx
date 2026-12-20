import React from "react";
import { Box, Typography, Grid, useTheme } from "@mui/material";
import { createIcon } from "../../utils/iconHelper";

const FooterSection = ({ footerData, onFooterChange }) => {
  const theme = useTheme();
  return (
    <Box sx={{ border: 1, borderColor: theme.palette.primary.main, borderRadius: "10px", p: { xs: 2, sm: 3 } }}>
      <Typography variant="subtitle1" sx={{ mb: 3, fontWeight: 600 }}>
        Footer
      </Typography>

      <Grid container spacing={3}>
        {/* Video/Image placeholder */}
        <Grid item xs={12} md={2}>
          <Box
            sx={{
              width: 80,
              height: 60,
              backgroundColor: "#f5f5f5",
              borderRadius: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px dashed #ccc",
            }}
          >
            {createIcon("mdi:play", { fontSize: 24, color: "#999" })()}
          </Box>
        </Grid>

        {/* Footer Content */}
        <Grid item xs={12} md={10}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Typography
                variant="h6"
                sx={{ mb: 2, fontWeight: 600, fontSize: "1rem" }}
              >
                About
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  lineHeight: 1.6,
                  fontSize: "0.875rem",
                  textAlign: "justify",
                }}
              >
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit
                tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo. Ut
                elit tellus sed aliquam est. Viverra ipsum nunc aliquet bibendum
                enim facilisis gravida neque. Mauris cursus mattis molestie.
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography
                variant="h6"
                sx={{ mb: 2, fontWeight: 600, fontSize: "1rem" }}
              >
                Help & Contact
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  lineHeight: 1.6,
                  fontSize: "0.875rem",
                  textAlign: "justify",
                }}
              >
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut elit
                tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo. Ut
                elit tellus sed aliquam est. Viverra ipsum nunc aliquet
                bibendum.
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography
                variant="h6"
                sx={{ mb: 2, fontWeight: 600, fontSize: "1rem" }}
              >
                Contact Us
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {createIcon("mdi:facebook", {
                    fontSize: 16,
                    color: "#1877f2",
                  })()}
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: "0.875rem" }}
                  >
                    Fb Link
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {createIcon("mdi:instagram", {
                    fontSize: 16,
                    color: "#E4405F",
                  })()}
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: "0.875rem" }}
                  >
                    Insta Link
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default FooterSection;
