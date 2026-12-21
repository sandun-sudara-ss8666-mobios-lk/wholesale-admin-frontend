import PropTypes from "prop-types";
import { Box, Card, Stack, Typography } from "@mui/material";

export default function MasterProductSectionCard({
  title,
  subtitle,
  icon,
  headerAction,
  sx,
  children,
}) {
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 2.5,
        border: "1px solid #DBEAFE",
        bgcolor: "#FFFFFF",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
        ...sx,
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.4,
          bgcolor: "#EFF6FF",
          borderBottom: "1px solid #DBEAFE",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          flexWrap: "wrap",
          flexShrink: 0,
        }}
      >
        <Stack direction="row" spacing={1.2} alignItems="center">
          {icon && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#1D4ED8",
              }}
            >
              {icon}
            </Box>
          )}
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.98rem" }}
          >
            {title}
          </Typography>
        </Stack>

        {(subtitle || headerAction) && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {subtitle && (
              <Typography variant="caption" sx={{ color: "#64748B", fontWeight: 500 }}>
                {subtitle}
              </Typography>
            )}
            {headerAction}
          </Box>
        )}
      </Box>

      <Box sx={{ p: { xs: 2, sm: 2.5 }, flex: 1 }}>{children}</Box>
    </Card>
  );
}

MasterProductSectionCard.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  icon: PropTypes.node,
  headerAction: PropTypes.node,
  sx: PropTypes.object,
  children: PropTypes.node.isRequired,
};

