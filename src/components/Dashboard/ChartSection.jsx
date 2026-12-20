import PropTypes from "prop-types";
import {
  Box,
  Paper,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";

export const ChartSection = ({ title, children, timeRange, setTimeRange }) => {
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
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: "flex-start",
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Typography
          variant="h6"
          fontWeight="bold"
          sx={{
            fontSize: { xs: "1rem", sm: "1.25rem", md: "1.5rem" },
            mb: { xs: 2, sm: 0 },
          }}
        >
          {title}
        </Typography>
        <ToggleButtonGroup
          size="small"
          value={timeRange}
          exclusive
          onChange={(_, value) => value && setTimeRange(value)}
          sx={{
            flexWrap: "wrap",
            "& .MuiToggleButton-root": {
              px: { xs: 1.25, sm: 2 },
              py: 0.5,
              typography: "body2",
              "&.Mui-selected": {
                bgcolor: "primary.main",
                color: "primary.contrastText",
                "&:hover": {
                  bgcolor: "#103F48",
                },
              },
            },
            justifyContent: { xs: "flex-start", sm: "flex-end" },
            mt: { xs: 1, sm: 0 },
          }}
        >
          <ToggleButton value="year">This Year</ToggleButton>
          <ToggleButton value="month">This Month</ToggleButton>
          <ToggleButton value="week">This Week</ToggleButton>
        </ToggleButtonGroup>
      </Box>
      {children}
    </Paper>
  );
};

ChartSection.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
  timeRange: PropTypes.string.isRequired,
  setTimeRange: PropTypes.func.isRequired,
};
