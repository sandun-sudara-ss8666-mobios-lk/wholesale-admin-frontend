import PropTypes from "prop-types";
import { Box, Paper, Typography } from "@mui/material";

export const TopDataCard = ({ title, salesData, children }) => {
  console.log("salesData : ", salesData);
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3 },
        height: "100%",
        borderRadius: 2,
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "primary.main",
      }}
    >
      <Typography variant="subtitle1">{title}</Typography>
      <Box></Box>
      {children}
    </Paper>
  );
};

TopDataCard.propTypes = {
  //   title: PropTypes.string.isRequired,
  // salesData: PropTypes.arrayOf(
  //   PropTypes.shape({
  //     title: PropTypes.string.isRequired,
  //     value: PropTypes.string.isRequired,
  //   })
  // ).isRequired,
  children: PropTypes.node,
};
