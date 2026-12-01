import PropTypes from "prop-types";
import { Box, Paper, Typography } from "@mui/material";

export const TotalSalesCard = ({ salesData, children }) => {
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
      <Typography variant="subtitle1" sx={{mb:2}}>Total sales breakdown</Typography>
      <Box>
        {salesData.map((item, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: "center",
              bgcolor: "background.skyBlue",
              borderRadius: 1,
              p:1.5,
              mb: 1,
            }}
          >
            <Typography variant="body1">{item.title}</Typography>
            <Typography variant="body1">{item.value}</Typography>
          </Box>
        ))}
      </Box>
      {children}
    </Paper>
  );
};

TotalSalesCard.propTypes = {
  //   title: PropTypes.string.isRequired,
  salesData: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
    })
  ).isRequired,
  children: PropTypes.node,
 
};
