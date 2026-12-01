import {useCallback, useEffect, useState} from 'react';
import {Box, Container, Grid, Typography} from '@mui/material';
import {CurrencyExchangeOutlined} from '@mui/icons-material';
import AddStaff from '../../../components/Employees/EmployeeRoleSetup/AddStaff';
import EmployeeListTable from '../../../components/Employees/EmployeeListTable';
import EditStaffModal from '../../../components/Employees/EmployeeRoleSetup/EditStaffModal';
import {apiPost} from '../../../api/apiManager';
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";
import {isValidEmail} from "../../../utils/validationHelper.js";


function EmployeeRoleSetup() {
  const [employeeList, setEmployeeList] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const normalizeStatus = (s) => String(s || '').toUpperCase();

  const fetchEmployees = useCallback(async (currentPage = 1) => {
    const requestBody = {
      name: searchTerm || '',
      page: currentPage,
      limit: 10,
    };

    try {
      const response = await apiPost({ path: '/sub-admin/list', requestBody });
      if (response.status === 200 || response.status === 201) {
        setEmployeeList(response.data.data.data);
        setTotalPages(response.data.data.totalPages);
        setPage(response.data.data.currentPage);
      } else {
        showAlterToast({
          icon: 'error',
          title: 'Failed to fetch employees',
        });
      }
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: 'An error occurred',
        text: error.message || 'Please try again later',
      });
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleAddStaff = async (data) => {
    if (!isValidEmail(data.userEmail)) {
      showAlterToast({
        icon: 'error',
        title: 'Invalid Email',
        text: 'Please enter a valid email address',
      });
      return false;
    }

    const requestBody = {
      name: data.fullName,
      email: data.userEmail,
      password: data.password,
      role_name: data.userLevel,
      phone: data.mobileNumber,
      property: {
        is_dashboard: data.userPriority.Dashboard ? 'Y' : 'N',
        is_order_management: data.userPriority['Order Management'] ? 'Y' : 'N',
        is_product_management: data.userPriority['Product Management'] ? 'Y' : 'N',
        is_quotation_management: data.userPriority['Quotation Management'] ? 'Y' : 'N',
        is_promotion_management: data.userPriority['Promotion Management'] ? 'Y' : 'N',
        is_help_and_support: data.userPriority['Help & Support'] ? 'Y' : 'N',
        is_reports_and_analysis: data.userPriority['Reports & Analysis'] ? 'Y' : 'N',
        is_user_management: data.userPriority['User Management'] ? 'Y' : 'N',
        is_system_settings: data.userPriority['System Settings'] ? 'Y' : 'N',
      },
    };

    try {
      const response = await apiPost({ path: '/sub-admin/create', requestBody });
      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: 'success',
          title: 'Staff added successfully',
        });
        fetchEmployees();
        return true;
      } else {
        showAlterToast({
          icon: 'error',
          title: 'Failed to add staff',
        });
      }
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: 'An error occurred',
        text: error.message || 'Please try again later',
      });
    }
    return false;
  };

  const handleEditStaff = async (data) => {
    if (!isValidEmail(data.userEmail)) {
      showAlterToast({
        icon: 'error',
        title: 'Invalid Email',
        text: 'Please enter a valid email address',
      });
      return false;
    }

    const requestBody = {
      id: selectedEmployee.id,
      name: data.fullName,
      email: data.userEmail,
      password: data.password,
      role_name: data.userLevel,
      phone: data.mobileNumber,
      property: {
        is_dashboard: data.userPriority.Dashboard ? 'Y' : 'N',
        is_order_management: data.userPriority['Order Management'] ? 'Y' : 'N',
        is_product_management: data.userPriority['Product Management'] ? 'Y' : 'N',
        is_quotation_management: data.userPriority['Quotation Management'] ? 'Y' : 'N',
        is_promotion_management: data.userPriority['Promotion Management'] ? 'Y' : 'N',
        is_help_and_support: data.userPriority['Help & Support'] ? 'Y' : 'N',
        is_reports_and_analysis: data.userPriority['Reports & Analysis'] ? 'Y' : 'N',
        is_user_management: data.userPriority['User Management'] ? 'Y' : 'N',
        is_system_settings: data.userPriority['System Settings'] ? 'Y' : 'N',
      },
    };

    try {
      const response = await apiPost({ path: '/sub-admin/update', requestBody });
      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: 'success',
          title: 'Staff updated successfully',
        });
        fetchEmployees();
        setEditModalOpen(false);
        return true;
      } else {
        showAlterToast({
          icon: 'error',
          title: 'Failed to update staff',
        });
      }
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: 'An error occurred',
        text: error.message || 'Please try again later',
      });
    }
    return false;
  };

  const handleStatusToggle = useCallback(
      async (employeeId, currentStatus) => {
        const isActive = normalizeStatus(currentStatus) === 'ACTIVE';
        const nextStatus = isActive ? 'INACTIVE' : 'ACTIVE';

        const requestBody = { id: employeeId, status: nextStatus };

        try {
          const response = await apiPost({
            path: '/sub-admin/status/update', // ensure leading slash
            requestBody,
          });
          if (response.status === 200 || response.status === 201) {
            showAlterToast({icon: 'success', title: 'Status updated successfully'});
            await fetchEmployees(); // refresh list, keep same page
            return true;
          } else {
            showAlterToast({icon: 'error', title: 'Failed to update status'});
          }
        } catch (error) {
          showAlterToast({
            icon: 'error',
            title: 'An error occurred',
            text: error.message || 'Please try again later',
          });
        }
        return false;
      },
      [fetchEmployees]
  );

  const handleEditClick = async (employee) => {
    try {
      const response = await apiPost({ path: '/sub-admin/view', requestBody: { id: employee.id } });
      if (response.status === 200 || response.status === 201) {
        const employeeData = response.data.data;
        const formattedData = {
          id: employeeData.id,
          fullName: employeeData.name,
          userEmail: employeeData.email,
          userLevel: employeeData.role_name,
          mobileNumber: employeeData.phone || '',
          userPriority: {
            Dashboard: employeeData.property.is_dashboard === 'Y',
            'Order Management': employeeData.property.is_order_management === 'Y',
            'Product Management': employeeData.property.is_product_management === 'Y',
            'Quotation Management': employeeData.property.is_quotation_management === 'Y',
            'Promotion Management': employeeData.property.is_promotion_management === 'Y',
            'Help & Support': employeeData.property.is_help_and_support === 'Y',
            'Reports & Analysis': employeeData.property.is_reports_and_analysis === 'Y',
            'User Management': employeeData.property.is_user_management === 'Y',
            'System Settings': employeeData.property.is_system_settings === 'Y',
          },
        };
        setSelectedEmployee(formattedData);
        setEditModalOpen(true);
      } else {
        showAlterToast({
          icon: 'error',
          title: 'Failed to fetch employee details',
        });
      }
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: 'An error occurred',
        text: error.message || 'Please try again later',
      });
    }
  };

  const handleDeleteEmployee = async (employeeId) => {
    confirmDialog({
      title: 'Are you sure?',
      text: 'You will not be able to recover this employee!',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, keep it',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({ path: '/sub-admin/delete', requestBody: { id: employeeId } });
          if (response.status === 200 || response.status === 201) {
            showAlterToast({
              icon: 'success',
              title: 'Employee deleted successfully',
            });
            fetchEmployees();
          } else {
            showAlterToast({
              icon: 'error',
              title: 'Failed to delete employee',
            });
          }
        } catch (error) {
          showAlterToast({
            icon: 'error',
            title: 'An error occurred',
            text: error.message || 'Please try again later',
          });
        }
      }
    });
  };

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <CurrencyExchangeOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Create Staff Role
        </Typography>
      </Box>

      {/* Grid Layout */}
      <Grid container spacing={2} style={{ height: '100%' }}>
        {/* First Row */}
        <Grid item xs={12} style={{ display: 'flex', flexDirection: 'column' }}>
          <AddStaff onSubmit={handleAddStaff} />
        </Grid>
        <Grid item xs={12} style={{ display: 'flex', flexDirection: 'column' }}>
          <EmployeeListTable
             employeeList={employeeList}
             handleStatusToggle={handleStatusToggle}
             fetchEmployees={fetchEmployees}
             totalPages={totalPages}
             page={page}
             setPage={setPage}
             setSearchTerm={setSearchTerm}
             searchTerm={searchTerm}
             onEditClick={handleEditClick}
             onDeleteClick={handleDeleteEmployee}
           />
        </Grid>
      </Grid>
      <EditStaffModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSubmit={handleEditStaff}
        initialData={selectedEmployee}
      />
    </Container>
  );
}

export default EmployeeRoleSetup;
