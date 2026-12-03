import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Stack,
  Switch,
  Typography,
  useTheme,
} from "@mui/material";
import MDropDown from "../../MarketDropDown/MDropDown";
import PropTypes from "prop-types";
import { useEffect } from "react";
import { useWatch } from "react-hook-form";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";

function Status({ control, productDetails, setValue, isLoading = false, masterLayout = false }) {
  const theme = useTheme();

  const currentStatus = useWatch({ control, name: "status" });
  // Determine if active: default is 1 (active) unless explicitly set to 0
  const isActive = currentStatus === undefined || currentStatus === null || currentStatus === "" 
    ? true 
    : Number(currentStatus) === 1;

  const onStatusChange = (value) => {
    setValue("status", value);
  };

  useEffect(() => {
    if (productDetails?.status !== undefined && productDetails?.status !== null) {
      setValue("status", Number(productDetails.status));
    } else if (!productDetails) {
      setValue("status", 1);
    }
  }, [productDetails, setValue]);

  // Handle loading state
  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80px",
          backgroundColor: "white",
          boxShadow: 1,
          border: `1px solid ${theme.palette.primary.main}`,
          borderRadius: 2,
        }}
      >
        <CircularProgress size={24} />
      </Box>
    );
  }

  // Use numeric values as required by backend: 1 = Active, 0 = Inactive
  const statusOptions = [
    { value: 1, label: "Active", color: "#2e7d32" },
    { value: 0, label: "Inactive", color: "#d32f2f" },
  ];

  if (masterLayout) {
    return (
      <Stack spacing={1.5}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          <Typography variant="body2" fontWeight={600} color="#334155">
            Publishing Status
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center">
            <Switch
              checked={isActive}
              onChange={(e) => onStatusChange(e.target.checked ? 1 : 0)}
              color="primary"
              inputProps={{ "aria-label": "Publishing Status" }}
            />
            <Chip
              label={isActive ? "Published" : "Inactive"}
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: "0.75rem",
                height: 24,
                bgcolor: isActive ? "#DCFCE7" : "#F1F5F9",
                color: isActive ? "#15803D" : "#475569",
                border: isActive ? "1px solid #BBF7D0" : "1px solid #CBD5E1",
              }}
            />
          </Stack>
        </Box>

        <Alert
          severity="info"
          sx={{
            py: 0.5,
            borderRadius: 1.5,
            bgcolor: "#F8FAFC",
            border: "1px solid #E2E8F0",
            color: "#475569",
            "& .MuiAlert-icon": { color: "#0284C7" },
            fontSize: "0.78rem",
          }}
        >
          {isActive
            ? "Published products will be visible to sub-vendors in the wholesale catalog."
            : "Inactive products remain hidden from sub-vendors until published."}
        </Alert>
      </Stack>
    );
  }

  return (
    <Box
      sx={{
        backgroundColor: "white",
        boxShadow: 1,
        border: `1px solid ${theme.palette.primary.main}`,
        borderRadius: 2,
        px: { xs: 2, sm: 3 },
        py: 2,
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        gap: { xs: 1.5, sm: 3 },
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography
            variant="h6"
            color="textPrimary"
            sx={{ fontWeight: 600, fontSize: "1.05rem" }}
          >
            Product Status
          </Typography>
          <Chip
            icon={
              <FiberManualRecordIcon
                sx={{
                  "&&": {
                    fontSize: 10,
                    color: isActive ? "#2e7d32" : "#d32f2f",
                  },
                }}
              />
            }
            label={isActive ? "Active" : "Inactive"}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: "0.75rem",
              height: 24,
              color: isActive ? "#1b5e20" : "#c62828",
              backgroundColor: isActive
                ? "rgba(46, 125, 50, 0.08)"
                : "rgba(211, 47, 47, 0.08)",
              border: `1px solid ${
                isActive ? "rgba(46, 125, 50, 0.25)" : "rgba(211, 47, 47, 0.25)"
              }`,
              borderRadius: "12px",
              px: 0.5,
            }}
          />
        </Box>
        <Typography variant="body2" color="textSecondary">
          Control whether this product is visible to customers and available for purchase
        </Typography>
      </Box>

      <Box sx={{ width: { xs: "100%", sm: 200, md: 220 }, flexShrink: 0 }}>
        <MDropDown
          control={control}
          label=""
          name="status"
          options={statusOptions}
          placeholder="Select Status"
          fullWidth
          onChange={onStatusChange}
        />
      </Box>
    </Box>
  );
}

Status.propTypes = {
  control: PropTypes.object.isRequired,
  isLoading: PropTypes.bool,
  masterLayout: PropTypes.bool,
  productDetails: PropTypes.object,
  setValue: PropTypes.func.isRequired,
};

export default Status;