// import { Box } from "@mui/material";

// import VendorPassChange from "./VendorPassChange";
// import VendorEmailChange from "./VendorEmailChange";
// import PropTypes from "prop-types";

// function VenderUsers({ vendorInfo }) {
//   return (
//     <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
//       <ShopDetails vendorInfo={vendorInfo} />
//       <Box
//         sx={{
//           display: "flex",
//           flexDirection: "space-between",
//           gap: 2,
//         }}
//       >
//         <VendorPassChange vendorInfo={vendorInfo} />
//         <VendorEmailChange vendorInfo={vendorInfo} />
//       </Box>
//       <Box
//         sx={{
//           display: "flex",
//           flexDirection: "space-between",
//           gap: 2,
//           width: "50%",
//         }}
//       ></Box>
//     </Box>
//   );
// }

// VenderUsers.propTypes = {
//   vendorInfo: PropTypes.object.isRequired,
// };

// export default VenderUsers;

import {useEffect, useState} from "react";
import {Box, Container, Grid} from "@mui/material";
import AddStaff from "../../../components/Employees/EmployeeRoleSetup/AddStaff";
import EmployeeListTable from "../../../components/Employees/EmployeeListTable";
import EditStaffModal from "../../../components/Employees/EmployeeRoleSetup/EditStaffModal";
import ShopDetails from "./ShopDetails";
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";
import {apiPost} from "../../../api/apiManager";
import PropTypes from "prop-types";
import {useParams} from "react-router-dom";


function VenderUsers({ vendorInfo }) {
  const [employeeList, setEmployeeList] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const { vendorParamId: urlVendorId } = useParams();
  const vendorId = vendorInfo?.id ?? urlVendorId;

  const fetchEmployees = async (currentPage = 1) => {
    const requestBody = {
      name: searchTerm || "",
      main_vendor_id: vendorId,
      role: "",
      page: currentPage,
      limit: 10,
    };

    try {
      const response = await apiPost({
        path: "/sub-vendors/list",
        requestBody,
      });
      if (response.status === 200 || response.status === 201) {
        setEmployeeList(response.data.data.data);
        setTotalPages(response.data.data.totalPages);
        setPage(response.data.data.currentPage);
      } else {
        showAlterToast({
          icon: "error",
          title: "Failed to fetch employees",
        });
      }
    } catch (error) {
      showAlterToast({
        icon: "error",
        title: "An error occurred",
        text: error.message || "Please try again later",
      });
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [searchTerm]);

  const handleAddStaff = async (data) => {
    const requestBody = {
      name: data.fullName,
      email: data.userEmail,
      password: data.password,
      role_name: data.userLevel,
      main_vendor_id: vendorId,
      phone: data.mobileNumber,
      property: {
        is_dashboard: data.userPriority.Dashboard ? "Y" : "N",
        is_order_management: data.userPriority["Order Management"] ? "Y" : "N",
        is_product_management: data.userPriority["Product Management"]
          ? "Y"
          : "N",
        is_quotation_management: data.userPriority["Quotation Management"]
          ? "Y"
          : "N",
        is_promotion_management: data.userPriority["Promotion Management"]
          ? "Y"
          : "N",
        is_help_and_support: data.userPriority["Help & Support"] ? "Y" : "N",
        is_reports_and_analysis: data.userPriority["Reports & Analysis"]
          ? "Y"
          : "N",
        is_user_management: data.userPriority["User Management"] ? "Y" : "N",
        is_system_settings: data.userPriority["System Settings"] ? "Y" : "N",
      },
    };

    try {
      const response = await apiPost({
        path: "/sub-vendors/create",
        requestBody,
      });
      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: "success",
          title: "Vendor Staff added successfully",
        });
        fetchEmployees();
        return true;
      } else {
        showAlterToast({
          icon: "error",
          title: "Failed to add staff",
        });
      }
    } catch (error) {
      showAlterToast({
        icon: "error",
        title: error.response.data.message || "An error occurred",
      });
    }
    return false;
  };

  const handleEditStaff = async (data) => {
    const requestBody = {
      id: selectedEmployee.id,
      name: data.fullName,
      email: data.userEmail,
      password: data.password,
      role_name: data.userLevel,
      phone: data.mobileNumber,
      property: {
        is_dashboard: data.userPriority.Dashboard ? "Y" : "N",
        is_order_management: data.userPriority["Order Management"] ? "Y" : "N",
        is_product_management: data.userPriority["Product Management"]
          ? "Y"
          : "N",
        is_quotation_management: data.userPriority["Quotation Management"]
          ? "Y"
          : "N",
        is_promotion_management: data.userPriority["Promotion Management"]
          ? "Y"
          : "N",
        is_help_and_support: data.userPriority["Help & Support"] ? "Y" : "N",
        is_reports_and_analysis: data.userPriority["Reports & Analysis"]
          ? "Y"
          : "N",
        is_user_management: data.userPriority["User Management"] ? "Y" : "N",
        is_system_settings: data.userPriority["System Settings"] ? "Y" : "N",
      },
    };

    try {
      const response = await apiPost({
        path: "sub-vendors/update",
        requestBody,
      });
      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: "success",
          title: "Staff updated successfully",
        });
        fetchEmployees();
        setEditModalOpen(false);
        return true;
      } else {
        showAlterToast({
          icon: "error",
          title: "Failed to update staff",
        });
      }
    } catch (error) {
      showAlterToast({
        icon: "error",
        title: "An error occurred",
        text: error.message || "Please try again later",
      });
    }
    return false;
  };

  const handleStatusToggle = async (employeeId,currentStatus) => {
    const statusValue = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE"
    const requestBody = {
      "id": employeeId,
      "status": statusValue};

    try {
      const response = await apiPost({
        path: "sub-vendors/status/update",
        requestBody,
      });
      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: "success",
          title: "Status updated successfully",
        });
        fetchEmployees();
        setEditModalOpen(false);
        return true;
      } else {
        showAlterToast({
          icon: "error",
          title: "Failed to update status",
        });
      }
    } catch (error) {
      showAlterToast({
        icon: "error",
        title: "An error occurred",
        text: error.message || "Please try again later",
      });
    }
  };

  const handleEditClick = async (employee) => {
    try {
      const response = await apiPost({
        path: "/sub-vendors/view",
        requestBody: { id: employee.id },
      });
      if (response.status === 200 || response.status === 201) {
        const employeeData = response.data.data;
        const formattedData = {
          id: employeeData.id,
          fullName: employeeData.name,
          userEmail: employeeData.email,
          userLevel: employeeData.role_name,
          mobileNumber: employeeData.phone || "",
          userPriority: {
            Dashboard: employeeData.property.is_dashboard === "Y",
            "Order Management":
              employeeData.property.is_order_management === "Y",
            "Product Management":
              employeeData.property.is_product_management === "Y",
            "Quotation Management":
              employeeData.property.is_quotation_management === "Y",
            "Promotion Management":
              employeeData.property.is_promotion_management === "Y",
            "Help & Support": employeeData.property.is_help_and_support === "Y",
            "Reports & Analysis":
              employeeData.property.is_reports_and_analysis === "Y",
            "User Management": employeeData.property.is_user_management === "Y",
            "System Settings": employeeData.property.is_system_settings === "Y",
          },
        };
        setSelectedEmployee(formattedData);
        setEditModalOpen(true);
      } else {
        showAlterToast({
          icon: "error",
          title: "Failed to fetch employee details",
        });
      }
    } catch (error) {
      showAlterToast({
        icon: "error",
        title: "An error occurred",
        text: error.message || "Please try again later",
      });
    }
  };

  const handleDeleteEmployee = async (employeeId) => {
    confirmDialog({
      title: "Are you sure?",
      text: "You will not be able to recover this employee!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No, keep it",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({
            path: "/sub-vendors/delete",
            requestBody: { id: employeeId },
          });
          if (response.status === 200 || response.status === 201) {
            showAlterToast({
              icon: "success",
              title: "Employee deleted successfully",
            });
            fetchEmployees();
          } else {
            showAlterToast({
              icon: "error",
              title: "Failed to delete employee",
            });
          }
        } catch (error) {
          showAlterToast({
            icon: "error",
            title: "An error occurred",
            text: error.message || "Please try again later",
          });
        }
      }
    });
  };

  const userLevels = [
    {value: "VENDOR_ADMIN", label: "Vendor Admin"},
    // { value: "PRODUCT_MANAGER", label: "Product Manager" },
    // { value: "DATA_ENTRY_OPERATOR", label: "Data Entry Operator" },
  ]

  return (
    <Container
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
      }}
    >
      {/* Top Section with Icon and Title */}
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: 2 }}
      >
        <ShopDetails vendorInfo={vendorInfo} />
      </Box>

      {/* Grid Layout */}
      <Grid container spacing={2} style={{ height: "100%" }}>
        {/* First Row */}
        <Grid item xs={12} sx={{ minWidth: 0 }} style={{ display: "flex", flexDirection: "column" }}>
          <AddStaff
            onSubmit={handleAddStaff}
            userLevels={userLevels}
            componentTitle="Create Vendor User"
          />
        </Grid>
        <Grid item xs={12} sx={{ minWidth: 0 }} style={{ display: "flex", flexDirection: "column" }}>
          <EmployeeListTable
            employeeList={employeeList}
            handleStatusToggle={handleStatusToggle}
            fetchEmployees={fetchEmployees}
            totalPages={totalPages}
            page={page}
            setPage={setPage}
            setSearchTerm={setSearchTerm}
            onEditClick={handleEditClick}
            onDeleteClick={handleDeleteEmployee}
            componentTitle="Vendor User List"
          />
        </Grid>
      </Grid>
      <EditStaffModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSubmit={handleEditStaff}
        initialData={selectedEmployee}
        userLevels={userLevels}
      />
    </Container>
  );
}

VenderUsers.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};
export default VenderUsers;
