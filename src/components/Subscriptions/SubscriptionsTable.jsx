import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Pagination,
  Switch,
  Typography,
  useTheme,
} from "@mui/material";
import { Edit as EditIcon } from "@mui/icons-material";
import NoData from "../../assets/images/nodata.png";
import { apiPost } from "../../api/apiManager";
import { confirmDialog, showAlterToast } from "../../utils/swalHelper.js";
import { formatLkrPrice } from "../Settings/BundlesAndSubscriptions/subscriptionPlanDisplay.js";
import { isEnabledValue } from "./subscriptionFeatureUtils";

const PAGE_SIZE = 20;

function SubscriptionsTable({ onEdit, refreshKey }) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const theme = useTheme();

  const fetchSubscriptionPlans = async (currentPage = 1) => {
    setLoading(true);
    try {
      const response = await apiPost({
        path: "/subscription-plan/list",
        requestBody: {
          page: currentPage,
          limit: PAGE_SIZE,
        },
      });

      if (response.status === 201) {
        setPackages(response.data.data.data);
        setTotalPages(response.data.data.totalPages || 1);
      } else {
        showAlterToast({
          icon: "error",
          title: "Failed to fetch subscription plans.",
        });
      }
    } catch {
      showAlterToast({
        icon: "error",
        title: "An error occurred while fetching subscription plans.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptionPlans(page);
  }, [page, refreshKey]);

  const handleToggleChange = async (newDefaultPkg) => {
    const currentDefaultPkg = packages.find((pkg) => pkg.is_default === "Y");

    if (currentDefaultPkg && currentDefaultPkg.id !== newDefaultPkg.id) {
      const result = await confirmDialog({
        title: "Change Default Subscription",
        text: "Only one default subscription can be set. Do you want to deactivate the current default and set this as the new default?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, change it!",
        cancelButtonText: "No, keep it",
      });

      if (!result.isConfirmed) {
        // Revert the switch if the user cancels
        return;
      }

      // Deactivate the old default
      await updateDefaultStatus(currentDefaultPkg.id, "N");
    }

    // Activate the new default
    await updateDefaultStatus(newDefaultPkg.id, "Y");
  };

  const updateDefaultStatus = async (pkgId, isDefault) => {
    setLoading(true);
    try {
      const response = await apiPost({
        path: "/subscription-plan/update/default",
        requestBody: {
          id: pkgId,
          is_default: isDefault,
        },
      });

      if (response.status === 201) {
        showAlterToast({
          icon: "success",
          title:
            isDefault === "Y"
              ? "New default subscription set."
              : "Default subscription deactivated.",
        });
        fetchSubscriptionPlans(page);
      } else {
        showAlterToast({
          icon: "error",
          title: "Failed to update default status.",
        });
      }
    } catch {
      showAlterToast({
        icon: "error",
        title: "An error occurred while updating default status.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 280,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        backgroundColor: "background.paper",
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
      }}
    >
      <Grid
        container
        alignItems="center"
        justifyContent="space-between"
        sx={{ marginBottom: 2 }}
      >
        <Grid item>
          <Typography variant="h6" color="textPrimary">
            Subscriptions List
          </Typography>
        </Grid>
      </Grid>
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: "auto", borderRadius: 1 }}>
          <table style={{ width: "100%", minWidth: "900px", borderCollapse: "collapse" }}>
            <thead style={{ backgroundColor: theme.palette.action.hover }}>
              <tr>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  SL
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "left",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Subscription Name
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Duration
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Monthly Price
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Setup Price
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Product Count
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Banner Count
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Default
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {packages.length === 0 ? (
                <tr>
                  <td
                    colSpan="10"
                    style={{ textAlign: "center", padding: "20px" }}
                  >
                    <Box sx={{ textAlign: "center" }}>
                      <img
                        src={NoData}
                        alt="No Data"
                        style={{
                          width: "135px",
                          marginBottom: "5px",
                          marginTop: "5px",
                        }}
                      />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                packages.map((pkg, index) => (
                  <tr key={pkg.id}>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {(page - 1) * PAGE_SIZE + index + 1}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {pkg.subscription_name}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {pkg.subscription_days} days
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {formatLkrPrice(pkg.monthly_price)}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {formatLkrPrice(pkg.setup_price)}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {pkg.features?.find(feature => feature.key === 'product_limit')?.value ?? 0}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {pkg.features?.find(feature => feature.key === 'banner_limit')?.value ?? 0}
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <Switch
                        checked={pkg.is_default === "Y"}
                        onChange={() => handleToggleChange(pkg)}
                        color="primary"
                      />
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <Chip
                        label={isEnabledValue(pkg.is_active) ? "Active" : "Inactive"}
                        color={isEnabledValue(pkg.is_active) ? "success" : "default"}
                        variant={isEnabledValue(pkg.is_active) ? "filled" : "outlined"}
                        size="small"
                      />
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <IconButton
                        color="primary"
                        onClick={() => onEdit(pkg)}
                        aria-label={`Edit ${pkg.subscription_name}`}
                        sx={{ "&:focus": { outline: "none" } }}
                      >
                        <EditIcon />
                      </IconButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>

      {/* Pagination Section */}
      {packages.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          size="large"
          sx={{
            marginTop: 2,
            display: "flex",
            justifyContent: "center",
            "& .MuiPagination-ul": { flexWrap: "wrap", justifyContent: "center" },
            "&:focus": { outline: "none" },
          }}
        />
      )}
    </Box>
  );
}

SubscriptionsTable.propTypes = {
  onEdit: PropTypes.func.isRequired,
  refreshKey: PropTypes.number,
};

SubscriptionsTable.defaultProps = {
  refreshKey: 0,
};

export default SubscriptionsTable;
