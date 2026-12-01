import React from 'react';
import { Container, Box, Typography, Grid } from '@mui/material';
import SwipeDownOutlinedIcon from '@mui/icons-material/SwipeDownOutlined';
import EmployeeListTable from "../../../components/Employees/EmployeeListTable"


// Importing mock data from JSON file
import Employeelist from '../../../../mock-data/Employee/Employeelist.json';


function EmployeeList() {

  const [setEmployeeList] = React.useState(null);

const handleStatusToggle = (id) => {
  setEmployeeList((prevList) =>
    prevList.map((employee) =>
      employee.id === id
        ? { ...employee, Status: employee.Status === 'Active' ? 'Inactive' : 'Active' }
        : employee
    )
  );
};
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <SwipeDownOutlinedIcon sx={{ fontSize: 30 }} />  {/* Icon for All Orders */}
        <Typography variant="h5" color="textPrimary">
        Employee List
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
          <EmployeeListTable employeeList={Employeelist} handleStatusToggle={handleStatusToggle} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default EmployeeList