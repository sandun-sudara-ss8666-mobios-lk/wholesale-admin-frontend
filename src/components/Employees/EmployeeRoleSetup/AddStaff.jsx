import {Box, Button, Checkbox, FormControlLabel, FormHelperText, Grid, Typography, useTheme,} from "@mui/material";
import {Controller, useForm} from "react-hook-form";
import MTextField from "../../../components/MarketTextField/MTextField";
import MDropDown from "../../../components/MarketDropDown/MDropDown";
import MPasswordField from "../../../components/MarketPasswordField/MPasswordField";
import InputPhoneNumber from "../../MarketPhoneInput/InputPhoneNumber";
import {yupResolver} from "@hookform/resolvers/yup";
import addStaffSchema from "../../../schema/Employees/addStaffSchema";
import PropTypes from "prop-types";
import {useEffect} from "react";

function AddStaff({
  onSubmit,
  userLevels = [{ value: "ACCOUNT_MANAGER", label: "Account Manager" }],
  componentTitle = "",
}) {
  // Define default values once so we can reuse for reset
  const defaultValues = {
    userPriority: {
      Dashboard: false,
      "Order Management": false,
      "Product Management": false,
      // "Quotation Management": false,
      "Promotion Management": false,
      "Help & Support": false,
      "Reports & Analysis": false,
      "User Management": false,
      "System Settings": false,
    },
    mobileNumber: "94",
    fullName: "",
    userLevel: "",
    userEmail: "",
    password: "",
    retypePassword: "",
  };

  const {control, formState: {errors}, handleSubmit, reset, trigger} = useForm({
    resolver: yupResolver(addStaffSchema),
    defaultValues,
    mode: ["onBlur","onChange"],
  });
  const theme = useTheme();

  const userPriorities = [
    "Dashboard",
    "Order Management",
    "Product Management",
    // "Quotation Management",
    "Promotion Management",
    "Help & Support",
    "Reports & Analysis",
    "User Management",
    "System Settings",
  ];

  const handleFormSubmit = async (data) => {
    const success = await onSubmit(data);
    if (success) {
      console.log("Form Submitted with Data:", data);
      reset(defaultValues);
    }
  };

  // Add a dedicated reset handler so controlled inputs reset correctly
  const handleReset = () => {
    reset(defaultValues);
  };

  useEffect(() => {
    console.log(errors)
  },[errors])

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
      <Grid item>
        <Typography variant="h6" color="textPrimary">
          {componentTitle}
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            marginBottom: 2,
          }}
        ></Box>
      </Grid>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <MTextField
              name="fullName"
              control={control}
              label="Full Name"
              required
              placeholder="Enter full name"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <MDropDown
              name="userLevel"
              control={control}
              label="User Role"
              options={userLevels}
              required
              fullWidth
              placeholder="Select user level"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <MTextField
              name="userEmail"
              control={control}
              label="User Email"
              required
              placeholder="Enter email"
              autoComplete="off"
              InputProps={{
                readOnly: true,
                onFocus: (e) => {
                  e.target.readOnly = false;
                },
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Controller
                name="mobileNumber"
                control={control}
                render={({ field, fieldState: { error } }) => (
                    <InputPhoneNumber
                        {...field}
                        error={error} // This passes the RHF error object to your component
                        label="Mobile Number"
                        required
                    />
                )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <MPasswordField
              name="password"
              control={control}
              label="Password"
              required
              placeholder="Enter password"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <MPasswordField
              name="retypePassword"
              control={control}
              label="Retype Password"
              required
              placeholder="Enter password"
            />
          </Grid>
          <Grid item xs={12}>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              color="#000"
              sx={{ fontSize: "0.875rem" }}
            >
              User Privilege
            </Typography>
            {errors.userPriority && (
                <FormHelperText error sx={{fontSize: '0.875rem'}}>
                  {errors.userPriority.root?.message || errors.userPriority.message || "Please select at least one priority"}
                </FormHelperText>
            )}
            <Grid container spacing={1}>
              {userPriorities.map((priority, index) => (
                  <Grid item xs={12} sm={6} md={3} key={index}>
                    <Controller
                        name={`userPriority.${priority}`}
                        control={control}
                        render={({field}) => (
                            <FormControlLabel
                                control={
                                  <Checkbox
                                      checked={field.value || false}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        setTimeout(() => trigger('userPriority'), 0);
                                      }}
                                  />
                                }
                                label={priority}
                            />
                        )}
                    />
                  </Grid>
              ))}
            </Grid>
          </Grid>
          <Grid item xs={12} container justifyContent="flex-end" spacing={2}>
            <Grid item>
              <Button
                variant="outlined"
                sx={{
                  width: "100px",
                  fontWeight: theme.typography.button.fontWeight,
                  fontSize: theme.typography.button.fontSize,
                }}
                type="button"
                onClick={handleReset}
              >
                Reset
              </Button>
            </Grid>
            <Grid item>
              <Button
                variant="contained"
                color="primary"
                sx={{
                  width: "100px",
                  fontWeight: theme.typography.button.fontWeight,
                  fontSize: theme.typography.button.fontSize,
                }}
                type="submit"
              >
                Submit
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
}

AddStaff.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  userLevels: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  componentTitle: PropTypes.string,
};

export default AddStaff;
