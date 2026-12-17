import {useState} from "react";
import PropTypes from 'prop-types';
import {Box, Chip, IconButton, TablePagination, Typography, useTheme} from '@mui/material';
import {Delete as DeleteIcon, Edit as EditIcon} from '@mui/icons-material';
import NoData from '../../assets/images/nodata.png';
import DeliveryEmergencyEditModal from './DeliveryEmergencyEditModal'
import {useForm} from 'react-hook-form';

function DeliveryEmergencyTable({ deliveryEmergencyCon }) {
  const theme = useTheme();
  const [selectedEmergencyDetails, setSelectedEmergencyDetails] = useState(null); // To store the selected deliveryEmergencyCon's data
  const [openModal, setOpenModal] = useState(false); // Modal state
  const [page, setPage] = useState(0); // Current page
  const [rowsPerPage, setRowsPerPage] = useState(5); // Rows per page

  const { control, formState: { errors } } = useForm();
  const [formData, setFormData] = useState({
    ContactName: '',
    Phone: '',
  });


    const handleEditEmergencyDetails = (deliveryEmergencyCon) => {
    setSelectedEmergencyDetails(deliveryEmergencyCon);
    setOpenModal(true); // Open the modal
    console.log('Selected EmergencyDetailskkkkkkkkkkk:', deliveryEmergencyCon);
  };

  // Close modal
  const handleCloseModal = () => {
    setOpenModal(false);
  };



  // Handle pagination page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset to first page
  };

  const getStatusChip = (status) => {
    let color;
    switch(status) {
      case 'Active':
        color = 'success';
        break;
      case 'Inactive':
        color = 'warning';
        break;
      case 'Pending':
        color = 'primary';
        break;
      case 'Rejected':
        color = 'error';
        break;
      default:
        color = 'default';
        break;
    }
    return (
      <Chip label={status} color={color} size="small" sx={{ textTransform: 'capitalize' }} />
    );
  };
  const paginatedData = deliveryEmergencyCon.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);


  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      {/* Table */}
      <Box>
      <Box sx={{ overflowX: "auto", borderRadius: 1 }}>
        <table style={{ width: "100%", minWidth: "560px", borderCollapse: "collapse" }}>
          <thead style={{ backgroundColor: "#f4f4f4" }}>
            <tr>
              <th
                style={{
                  padding: "10px",
                  width: "60px",
                  fontWeight: "bold",
                  textAlign: "center",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                SL
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "left",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Name
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "left",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Phone
              </th>
              <th
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  textAlign: "left",
                  fontSize: theme.typography.body2.fontSize,
                }}
              >
                Status
              </th>
              <th
                style={{
                  padding: "10px",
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
            {deliveryEmergencyCon.length === 0 ? (
              <tr>
                <td colSpan="10" style={{ textAlign: "center", padding: "20px" }}>
                  <Box sx={{ textAlign: "center" }}>
                    <img
                      src={NoData}
                      alt="No Data"
                      style={{ width: "135px", marginBottom: "5px", marginTop: "5px" }}
                    />
                    <Typography variant="body2" color="textSecondary">
                      No Data Found
                    </Typography>
                  </Box>
                </td>
              </tr>
            ) : (
              paginatedData.map((deliveryEmergencyCon, index) => (
                <tr key={deliveryEmergencyCon.id} style={{ "&:hover": { backgroundColor: "#f5f5f5" } }}>
                  <td
                    style={{
                      padding: "12px",
                      width: "60px",
                      textAlign: "center",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {page * rowsPerPage + index + 1}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {deliveryEmergencyCon.Name}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {deliveryEmergencyCon.Phone}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: theme.typography.body2.fontSize,
                    }}
                  >
                    {getStatusChip(deliveryEmergencyCon.Status)}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      textAlign: "center",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, whiteSpace: 'nowrap' }}>
                        <IconButton color="primary" onClick={() => handleEditEmergencyDetails(deliveryEmergencyCon)} sx={{ '&:focus': { outline: 'none'} }}>
                          <EditIcon />
                          {/*This is the edit button */}
                        </IconButton>
                        <IconButton  color="error" sx={{ '&:focus': { outline: 'none'}}}>
                          {/*This is the delete button */}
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
      {/* Pagination Component */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={deliveryEmergencyCon.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Box>
    <DeliveryEmergencyEditModal
  openModal={openModal}
  handleCloseModal={handleCloseModal}
  page={page}
  control={control}
  formData={formData}
  setFormData={setFormData}
  errors={errors}
  //handleSave={handleSave}
  deliveryEmergencyCon={selectedEmergencyDetails} // Pass the selected brand to the modal
/>
    </Box>
  );
}

DeliveryEmergencyTable.propTypes = {
  deliveryEmergencyCon: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      Name: PropTypes.string.isRequired,
      Phone: PropTypes.string.isRequired,
      Status: PropTypes.string.isRequired,
      Action: PropTypes.string.isRequired,

    })
  ).isRequired,
};

export default DeliveryEmergencyTable;
