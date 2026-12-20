import {useState} from "react";
import {Box, Button, InputAdornment, Switch, TextField, Tooltip, Typography,} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import {showAlterToast} from "../../../utils/swalHelper.js";

const VendorPOS = () => {
  const [isEnabled, setIsEnabled] = useState(false);

  const handleToggle = () => {
    setIsEnabled(!isEnabled);
  };

  const handleSave = () => {
      showAlterToast({
          icon: "success",
          title: `Vendor POS permission ${isEnabled ? "enabled" : "disabled"}`,
    });
  };

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        backgroundColor: "#fff",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <Typography variant="h6" fontWeight="bold" mb={2}>
        Vendor POS
      </Typography>
      <TextField
        fullWidth
        variant="outlined"
        size="small"
        label="Vendor POS permission"
        disabled={!isEnabled}
        sx={{ 
            ".MuiOutlinedInput-root": {
              borderRadius: "8px",
              mt: 0,
              color: "black",
              height: '36px',
              fontSize: '0.875rem',
            },
         }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <Tooltip title="Enable or disable Vendor POS permission" arrow>
                <InfoIcon fontSize="small" sx={{ mr: 1, color: "gray" }} />
              </Tooltip>
              <Switch checked={isEnabled} onChange={handleToggle} />
            </InputAdornment>
          ),
        }}
      />
      <Button
        variant="contained"
        color="primary"
        onClick={handleSave}
        fullWidth
        sx={{ mt: 2, width: { xs: '100%', sm: '30%' } }}
      >
        SAVE
      </Button>
    </Box>
  );
};

export default VendorPOS;