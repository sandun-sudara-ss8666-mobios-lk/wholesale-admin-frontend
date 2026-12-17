import MTextField from "../../components/MarketTextField/MTextField";
import {Box, Button, Grid} from "@mui/material";
import {useForm} from "react-hook-form";
import {useTheme} from "@emotion/react";
import {useState} from "react";
import {apiPost} from "../../api/apiManager";
import {showAlterToast} from "../../utils/swalHelper.js";

function EmailConfiguraton() {
  const { control, setValue } = useForm();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [host, setHost] = useState("");
  const [port, setPort] = useState("");
  const [provider, setProvider] = useState("");
  const theme = useTheme();

  const handleSubmit = async () => {
    try {
      const requestBody = {
        email: email,
        smtp_host: host,
        smtp_port: Number(port),
        type: "DEFAULT",
        password: password,
        provider: provider,
      };

      const response = await apiPost({
        path: "/email-config/create",
        requestBody,
      });
      console.log("Add email:", response);

      showAlterToast({
        icon: "success",
        title: "Email ADDED successfully",
      });
      window.location.reload();
    } catch (error) {
      console.error("Error adding email:", error);

      showAlterToast({
        icon: "error",
        title: error?.response?.data?.message || "Failed to add email.",
      });
    }
  };

  return (
    <>
      <Grid item xs={12}>
        <Box
          sx={{
            backgroundColor: "white",
            boxShadow: 1,
            borderRadius: 2,
            padding: 2,
          }}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <MTextField
                control={control}
                name="Email"
                label="Email"
                placeholder="Enter Email"
                required
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <MTextField
                name="password"
                control={control}
                label="Password"
                placeholder="Enter your password"
                required
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <MTextField
                control={control}
                name="Host"
                label="Host"
                placeholder="Enter Host"
                required
                onChange={(event) => {
                  setHost(event.target.value);
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <MTextField
                control={control}
                name="Port"
                label="Port"
                placeholder="Enter Port"
                required
                type="number" // Ensure this is a number input
                onChange={(event) => {
                  setPort(event.target.value);
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={6}>
              <MTextField
                control={control}
                name="Provider"
                label="Provider"
                placeholder="Enter Provider"
                required
                onChange={(event) => {
                  setProvider("Provider", event.target.value);
                }}
              />
            </Grid>
          </Grid>
          <Grid item xs={12} container justifyContent="flex-end" spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm="auto">
              <Button
                variant="contained"
                color="primary"
                sx={{
                  width: { xs: "100%", sm: "100px" },
                  fontWeight: theme.typography.button.fontWeight,
                  fontSize: theme.typography.button.fontSize,
                }}
                type="submit"
                onClick={handleSubmit}
              >
                Submit
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Grid>
    </>
  );
}
export default EmailConfiguraton;
