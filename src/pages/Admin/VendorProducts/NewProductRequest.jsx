import { useEffect, useState, useCallback } from "react";
import {
  Container,
  Box,
  Typography,
  Grid,
  CircularProgress,
} from "@mui/material";
import { OtherHousesOutlined } from "@mui/icons-material";
import NewProductRequestTable from "../../../components/VendorProduct/NewProductRequestTable";
import { apiPost } from "../../../api/apiManager";
import {
  useUserId,
  useUserRole,
  useUserType,
} from "../../../hooks/useUserData";

function NewProductRequest() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const userId = useUserId();
  const userRole = useUserRole();
  const userType = useUserType();
  const [isUserIdReady, setIsUserIdReady] = useState(false);

  useEffect(() => {
    if (userId) {
      setIsUserIdReady(true);
    }
  }, [userId]);
  console.log("userType", userType);
  const fetchProducts = useCallback(async () => {
    try {
      const requestBody = {
        name: searchTerm || "",
        is_approved: "PENDING",
        status: "ALL",
        sort_by: "LATEST",
        page: page.toString(),
        limit: "10",
        vendor_id: userRole === "Admin" ? "" : userId,
        sub_admin_id: userType === "Sub Admin" ? userId : "",
      };

      const response = await apiPost({
        path: "/products/list",
        requestBody,
      });

      setProducts(response.data.data.data);
      setTotalPages(response.data.data.totalPages);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching products:", err);
      setError(err);
      setLoading(false);
    }
  }, [page, searchTerm, userId, userRole]);

  useEffect(() => {
    if (isUserIdReady) {
      fetchProducts();
    }
  }, [page, searchTerm, isUserIdReady, userRole, fetchProducts]);

  if (!isUserIdReady) {
    return <Typography>Loading user data...</Typography>;
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Typography variant="h6" color="error">
          {error}
        </Typography>
      </Box>
    );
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
        <OtherHousesOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          New Product Request
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <NewProductRequestTable
            products={products}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default NewProductRequest;
