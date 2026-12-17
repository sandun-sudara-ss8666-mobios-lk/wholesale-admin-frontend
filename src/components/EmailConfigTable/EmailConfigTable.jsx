import PropTypes from "prop-types";
import {Box, Grid, IconButton, Pagination, Typography, useTheme,} from "@mui/material";
import {Delete as DeleteIcon, Edit as EditIcon,} from "@mui/icons-material";
import NoData from "../../assets/images/nodata.png";
import {apiPost} from "../../api/apiManager";
import React, {useEffect, useState} from "react";
import EmailConfigModal from "./EmailConfigUpdate";
import {confirmDialog, showAlterToast} from '../../utils/swalHelper.js';


function EmailConfigTable({
  page,
  totalPages,
  setPage,
}) {
  const theme = useTheme();
  const [emailConfig, setEmailConfig] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedConfig, setSelectedConfig] = React.useState(null);

  const fetchEmailConfig = async () => {
    try {
      const response = await apiPost({
        path: "/email-config/list",
        requestBody: {},
      });
      console.log("Email API Response:", response.data.data);
      setEmailConfig(response.data.data);
    } catch (error) {
      console.error("Error fetching announcements:", error);
    }
  };

  useEffect(() => {
    fetchEmailConfig();
  }, []);



  const handleEditClick = (config) => {
    console.log("Edit Clicked:", config);
    setSelectedConfig(config);
    setIsModalOpen(true);
  };

  // Close the modal
  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedConfig(null);
  };

  const handleDeleteProduct = async (EmailId) => {
    confirmDialog({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiPost({
            path: "/email-config/delete",
            requestBody: { id: EmailId },
          });
          showAlterToast({icon: 'success', title: 'Email configuration deleted successfully!'});
          window.location.reload();
          //   fetchProducts();
        } catch {
          showAlterToast({icon: 'error', title: 'There was an error deleting the email configuration.'});
        }
      }
    });
    // window.location.reload();
  };

  return (
    <Box
      sx={{
        backgroundColor: "white",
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
        
      </Grid>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: "auto", borderRadius: 1 }}>
          <table style={{ width: "100%", minWidth: "700px", borderCollapse: "collapse" }}>
            <thead style={{ backgroundColor: "#f4f4f4" }}>
              <tr>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Email
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Password
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Host
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Port
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Provider
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {emailConfig.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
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
                emailConfig.map((emailCon) => (
                  <tr key={emailCon.id}>
                    <td
                      style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #f0f0f0",
                        fontSize: theme.typography.body2.fontSize,
                        textAlign: "center",
                      }}
                    >
                      {emailCon.email}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #f0f0f0",
                        fontSize: theme.typography.body2.fontSize,
                        textAlign: "center",
                      }}
                    >
                      {emailCon.password}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #f0f0f0",
                        fontSize: theme.typography.body2.fontSize,
                        textAlign: "center",
                      }}
                    >
                      {emailCon.smtp_host}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #f0f0f0",
                        fontSize: theme.typography.body2.fontSize,
                        textAlign: "center",
                      }}
                    >
                      {emailCon.smtp_port}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #f0f0f0",
                        fontSize: theme.typography.body2.fontSize,
                        textAlign: "center",
                      }}
                    >
                      {emailCon.provider}
                    </td>

                    <td
                      style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #f0f0f0",
                        textAlign: "center",
                      }}
                    >
                      <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1, whiteSpace: "nowrap" }}>
                        <IconButton
                          color="primary"
                          sx={{ "&:focus": { outline: "none" } }}
                          onClick={() => handleEditClick(emailCon)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          sx={{ "&:focus": { outline: "none" } }}
                          onClick={() => handleDeleteProduct(emailCon.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>

      {/* Pagination Section */}
      {emailConfig.length > 0 && (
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

      {/* Edit Category Modal */}
      <EmailConfigModal
        open={isModalOpen}
        onClose={handleModalClose}
        config={selectedConfig}
      />
    </Box>
  );
}

EmailConfigTable.propTypes = {
  products: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
};

export default EmailConfigTable;
