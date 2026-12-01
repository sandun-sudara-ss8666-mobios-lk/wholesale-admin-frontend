import { Box, Typography, useTheme } from "@mui/material";
import PropTypes from "prop-types";

function SubscriptionDetails({
  id,
  name,
  price,
  setupPrice,
  duration,
  features,
}) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 2 }}
      >
        <strong>Subscription Details</strong>
      </Typography>

      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Subscription ID:</strong> {id}
      </Typography>
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Subscription Name:</strong> {name}
      </Typography>
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Monthly Price:</strong> {price}
      </Typography>
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Setup Price:</strong> {setupPrice}
      </Typography>
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Duration:</strong> {duration} days
      </Typography>

      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Features:</strong>
      </Typography>
      <div>
        <ul>
          {features &&
            Object.entries(features).map(([key, value], index) => (
              <li key={index}>
                {key
                  .replace(/_/g, " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase())}
                : {String(value)}
              </li>
            ))}
        </ul>
      </div>
    </Box>
  );
}
SubscriptionDetails.propTypes = {
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  setupPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  duration: PropTypes.number.isRequired,
  features: PropTypes.object.isRequired,
};

SubscriptionDetails.defaultProps = {
  setupPrice: 0,
};

export default SubscriptionDetails;
