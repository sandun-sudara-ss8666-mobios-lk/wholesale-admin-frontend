import PropTypes from "prop-types";
import { Box, Paper, Typography } from "@mui/material";

export const StatCard = ({
  title,
  value,
  icon,
  iconColor = "primary.main",
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderRadius: 2,
        border: "1px solid",
        borderColor: "primary.main",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        <Typography color="text.primary" variant="subtitle2" fontWeight={500}>
          {title}
        </Typography>
        <Typography variant="subtitle1">{value}</Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 1.5,
          borderRadius: 1,
          bgcolor: `${iconColor}15`,
          color: iconColor,
        }}
      >
        {icon}
      </Box>
    </Paper>
  );
};

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.node.isRequired,
  iconColor: PropTypes.string,
};

export default StatCard;
