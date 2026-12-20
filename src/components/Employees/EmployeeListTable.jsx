import PropTypes from "prop-types";
import {Box, Grid, IconButton, Pagination, Switch, Typography, useTheme,} from "@mui/material";
import {Delete as DeleteIcon, Edit as EditIcon} from "@mui/icons-material";
import MSearchField from "../MarketSearchField/MSearchField";
import NoData from "../../assets/images/nodata.png";

function EmployeeListTable({
  employeeList,
  handleStatusToggle,
  fetchEmployees,
  totalPages,
  page,
  setPage,
  searchTerm,
  setSearchTerm,
  onEditClick,
  onDeleteClick,
  componentTitle = "Employee List",
}) {
  const theme = useTheme();

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
    fetchEmployees(newPage);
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
        spacing={1.5}
        alignItems="center"
        justifyContent="space-between"
        sx={{ marginBottom: 2 }}
      >
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            {componentTitle}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={4}>
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
        </Grid>
      </Grid>
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: "auto", borderRadius: 1 }}>
          <table style={{ width: "100%", minWidth: "680px", borderCollapse: "collapse" }}>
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
                  Name
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "left",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Email
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "left",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Phone
                </th>
                <th
                  style={{
                    padding: "12px 16px",
                    fontWeight: "bold",
                    textAlign: "left",
                    fontSize: theme.typography.body2.fontSize,
                  }}
                >
                  Role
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
              {employeeList.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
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
                employeeList.map((employee, index) => (
                  <tr key={employee.id}>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "center",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {(page - 1) * 10 + index + 1}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {employee.name}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {employee.email}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      +{employee.phone || "N/A"}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: theme.typography.body2.fontSize,
                      }}
                    >
                      {employee.role_name}
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <Switch
                          checked={employee.status === "ACTIVE"}
                          onChange={() => handleStatusToggle(employee.id, employee.status)}
                        color="primary"
                      />
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <IconButton
                        color="primary"
                        sx={{ "&:focus": { outline: "none" } }}
                        onClick={() => onEditClick(employee)} // Handle edit click
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        sx={{ "&:focus": { outline: "none" } }}
                        onClick={() => onDeleteClick(employee.id)} // Handle delete click
                      >
                        <DeleteIcon />
                      </IconButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
        <Pagination
          count={totalPages}
          page={page}
          onChange={handlePageChange}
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
      </Box>
    </Box>
  );
}

EmployeeListTable.propTypes = {
  employeeList: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      email: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      phone: PropTypes.string,
      role_name: PropTypes.string.isRequired,
      is_deleted: PropTypes.string.isRequired,
    })
  ).isRequired,
  handleStatusToggle: PropTypes.func.isRequired,
  fetchEmployees: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  searchTerm: PropTypes.func.isRequired,
  onEditClick: PropTypes.func.isRequired,
  onDeleteClick: PropTypes.func.isRequired,
};

export default EmployeeListTable;
