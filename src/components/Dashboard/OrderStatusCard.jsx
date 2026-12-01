import PropTypes from "prop-types";
import { Box, Paper, Typography } from "@mui/material";

export const OrderStatusCard = ({ title, count, icon }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        height: "100%",
        borderRadius: 2,
        bgcolor: "background.paper",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography variant="subtitle2" color="text.primary">
          {title}
        </Typography>
        <Box
          sx={{
            display: "flex",
            p: 1,
            borderRadius: 1,
            color: "text.secondary",
          }}
        >
          {icon}
        </Box>
      </Box>
      {/* 50% width dotted divider */}
      <Box
        sx={{
          borderBottom: "1px dashed #BFBFBF",
          borderColor: "divider",
          my: 0.1,
          width: "50%",
          mb: 1,
        }}
      />

      <Typography variant="subtitle1">{count}</Typography>
    </Paper>
  );
};

OrderStatusCard.propTypes = {
  title: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
  icon: PropTypes.node.isRequired,
};
