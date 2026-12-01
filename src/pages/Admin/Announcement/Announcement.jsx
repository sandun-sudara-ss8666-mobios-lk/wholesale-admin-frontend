import {AnnouncementOutlined} from "@mui/icons-material";
import {Box, Button, CircularProgress, Container, Grid, Typography,} from "@mui/material";
import MTextField from "../../../components/MarketTextField/MTextField";
import {useForm} from "react-hook-form";
import {useTheme} from "@emotion/react";
import {useEffect, useState} from "react";
import {apiPost} from "../../../api/apiManager";
import {showAlterToast} from "../../../utils/swalHelper.js";
import {useUserId, useUserRole} from "../../../hooks/useUserData"; // Import the useUserId hook

function Announcement() {
  const theme = useTheme();
  const { control, setValue, handleSubmit } = useForm();
  const [announcement, setAnnouncement] = useState("");
  const [description, setDescription] = useState("");
  const [initialAnnouncement, setInitialAnnouncement] = useState("");
  const [initialDescription, setInitialDescription] = useState("");
  const [isChanged, setIsChanged] = useState(false);
  const vendorId = useUserId(); // Get the vendor ID using the hook
  const [loading, setLoading] = useState(true); // Add loading state
  const userRole = useUserRole();

  const fetchAnnouncements = async () => {
    try {
      const response = await apiPost({
        path: "/announcement/view",
        requestBody: { vendor_id: vendorId }, // Include vendor_id in the request body, use empty string if null
      });
      const fetchedAnnouncement = response.data.data.announcement || "";
      const fetchedDescription = response.data.data.description || "";

      setAnnouncement(fetchedAnnouncement);
      setDescription(fetchedDescription);
      setInitialAnnouncement(fetchedAnnouncement);
      setInitialDescription(fetchedDescription);
      setValue("Announcement", fetchedAnnouncement);
      setValue("Description", fetchedDescription);
    } catch (error) {
      console.error("Error fetching announcements:", error);
    } finally {
      setLoading(false); // Set loading to false after fetching data
    }
  };

  useEffect(() => {
    if (vendorId !== undefined) {
      // Ensure vendorId is defined before fetching announcements
      fetchAnnouncements();
    }
  }, [vendorId]);

  useEffect(() => {
    setIsChanged(
      announcement !== initialAnnouncement || description !== initialDescription
    );
  }, [announcement, description, initialAnnouncement, initialDescription]);

  const handleUpdate = async () => {
    try {
      const requestBody = {
        announcement,
        description,
        vendor_id: userRole === "Admin" ? null : vendorId, // Include vendor_id in the request body, use empty string if null
        //vendor_id: vendorId, // Include vendor_id in the request body, use empty string if null
      };

      const response = await apiPost({
        path: "/announcement/upsert",
        requestBody,
      });
      console.log("Update Response:", response);


      showAlterToast({
        icon: "success",
        title: "Announcement updated successfully",
      });
      setInitialAnnouncement(announcement);
      setInitialDescription(description);
    } catch (error) {
      console.error("Error updating announcement:", error);

      showAlterToast({
        icon: "error",
        title:
          error?.response?.data?.message || "Failed to update announcement.",
      });
    }
  };

  if (loading) {
    return <CircularProgress />; // Show circular progress until vendorId is received
  }

  return (
    <Container
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
      }}
    >
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 1, marginBottom: 2 }}
      >
        <AnnouncementOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Announcement
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Box
            sx={{
              backgroundColor: "white",
              boxShadow: 1,
              borderRadius: 2,
              padding: 2,
            }}
          >
            <Grid container spacing={2} flexDirection={"column"}>
              <Grid item>
                <MTextField
                  control={control}
                  name="Announcement"
                  label="Announcement"
                  placeholder="Enter Announcement"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                />
              </Grid>

              <Grid item>
                <MTextField
                  control={control}
                  name="Description"
                  label="Description"
                  placeholder="Enter Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Grid>
            </Grid>

            {/* {isChanged && (
              <Grid
                item
                xs={12}
                container
                justifyContent="flex-end"
                spacing={2}
              >
                <Grid item>
                  <Button
                    variant="contained"
                    color="primary"
                    sx={{
                      marginTop: 2,
                      width: "100px",
                      fontWeight: theme.typography.button.fontWeight,
                      fontSize: theme.typography.button.fontSize,
                    }}
                    onClick={handleUpdate}
                  >
                    Update
                  </Button>
                </Grid>
              </Grid>
            )} */}
            <Grid item xs={12} container justifyContent="flex-end" spacing={2}>
              <Grid item>
                <Button
                  variant="contained"
                  color="primary"
                  sx={{
                    marginTop: 2,
                    width: "100px",
                    fontWeight: theme.typography.button.fontWeight,
                    fontSize: theme.typography.button.fontSize,
                  }}
                  onClick={handleUpdate}
                  disabled={!isChanged} // Disable if no changes
                >
                  Update
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Announcement;
