import {useEffect, useState} from "react";
import {Box, CircularProgress, Container, Grid, Typography,} from "@mui/material";
import {OtherHousesOutlined} from "@mui/icons-material";
import RejectedBannersTable from "../../../components/VendorBanners/RejectedBannersTable";
import {apiPost} from "../../../api/apiManager";
import {useUserId, useUserRole, useUserType,} from "../../../hooks/useUserData";
import {useNavigate} from "react-router-dom";
import {showAlterToast} from "../../../utils/swalHelper.js";


function RejectedBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const userRole = useUserRole();
  const userId = useUserId();
  const userType = useUserType();
  const [limit] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBanners = async () => {
      setLoading(true);
      try {
        const vendorId = userRole === "Admin" ? "" : userId;
        const response = await apiPost({
          path: "/shop-banner/list",
          requestBody: {
            vendor_id: vendorId,
            is_approved: "REJECTED",
            page: page,
            limit: limit,
            sub_admin_id: userType === "Sub Admin" ? userId : "",
          },
        });

        if (response.status === 200 || response.status === 201) {
          setBanners(response.data.data.data || []);
          setTotalPages(response.data.data.totalPages || 1);
        }
      } catch (error) {
        console.error("Error fetching banners:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBanners();
  }, [userRole, userId, page, limit]);

  const handleApprove = async (bannerId) => {
    try {
      const response = await apiPost({
        path: "/shop-banner/approval",
        requestBody: {
          banner_id: bannerId,
          is_approved: "APPROVED",
        },
      });

      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: "success",
          title: "Banner approved successfully",
        });
        setBanners(banners.filter((banner) => banner.id !== bannerId));
        navigate("/approve-banners");
      } else {
        showAlterToast({
          icon: "error",
          title: response.data.message || "Failed to approve banner",
        });
      }
    } catch (error) {
      console.error("Error approving banner:", error);
      showAlterToast({
        icon: "error",
        title: "Failed to approve banner",
      });
    }
  };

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
        <OtherHousesOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Rejected Banners
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          {loading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "calc(100vh - 64px)",
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <RejectedBannersTable
              banners={banners}
              page={page}
              totalPages={totalPages}
              setPage={setPage}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              handleApprove={handleApprove}
            />
          )}
        </Grid>
      </Grid>
    </Container>
  );
}

export default RejectedBanners;
