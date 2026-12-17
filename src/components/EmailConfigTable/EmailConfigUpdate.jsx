import {useEffect, useState} from "react";
import PropTypes from "prop-types";
import {Box, Button, Grid, Modal, Typography} from "@mui/material";
import {useForm} from "react-hook-form";
import {apiPost} from "../../api/apiManager";
import MTextField from "../MarketTextField/MTextField";
import {showAlterToast} from "../../utils/swalHelper.js";

UpdateEmailConfig.propTypes = {
  config: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfigUpdated: PropTypes.func.isRequired,
};

export default function UpdateEmailConfig({
  config,
  open,
  onClose,
  onConfigUpdated,
}) {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    // resolver: yupResolver(editCategorySchema),
    defaultValues: {
      Email: config?.email || "",
      priority: config?.priority || "",
    },
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [host, setHost] = useState("");
  const [port, setPort] = useState("");
  const [provider, setProvider] = useState("");
  const [priorityOptions, setPriorityOptions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);


  const fetchAnnouncements = async () => {
    console.log("Fetching announcements...",config);
    setEmail(config?.email );
    setPassword(config?.password );
    setHost(config?.smtp_host );
    setPort(config?.smtp_port);
    setProvider(config?.provider);
   
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

const handleUpdate = async () => {
    try {
      const requestBody = {
        id : config?.id,
        email,
        password,
        host,
        port: Number(port),
        provider,
      };

      const response = await apiPost({
        path: "/email-config/update",
        requestBody,
      });
      console.log("Update Response:", response);
        showAlterToast({
        icon: "success",
        title: "Email Configuration updated successfully",
      });
      setInitialAnnouncement(announcement);
      setInitialDescription(description);
    } catch (error) {
      console.error("Error updating email configuration:", error);
        showAlterToast({
        icon: "error",
        title:
          error?.response?.data?.message || "Failed to update email configuration.",
      });
    }
  };

  return (
    <Modal open={open} onClose={onClose} aria-labelledby="edit-category-modal">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          backgroundColor: "white",
          boxShadow: 1,
          borderRadius: 2,
          padding: 2,
          width: { xs: "calc(100vw - 24px)", md: "auto" },
          minWidth: { xs: "auto", md: "60%" },
          maxWidth: "calc(100vw - 24px)",
          maxHeight: "calc(100vh - 24px)",
          overflowY: "auto",
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <Typography variant="h6">Update Emaol Configuration</Typography>
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            gap: 2,
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <MTextField
                control={control}
                name="Email"
                label="Email"
                placeholder="Enter Email"
                value={email || config?.email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
                // error={!!errors.CategoryName}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <MTextField
                name="password"
                control={control}
                label="Password"
                placeholder="Enter your password"
                value={password ||config?.password}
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
                value={host || config?.smtp_host}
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
                value={port || config?.smtp_port}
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
                value={provider || config?.provider}
                onChange={(event) => {
                  setProvider(event.target.value);
                }}
              />
            </Grid>
          </Grid>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column-reverse", sm: "row" },
            justifyContent: "flex-end",
            gap: 1,
            marginTop: 1,
            marginRight: { xs: 0, sm: 1 },
          }}
        >
          <Button
            sx={{ width: { xs: "100%", sm: "100px" }, textTransform: "none" }}
            variant="outlined"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            sx={{ width: { xs: "100%", sm: "100px" }, textTransform: "none" }}
            variant="contained"
            onClick={handleUpdate}
            disabled={isSubmitting}
          >
            Save
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}
