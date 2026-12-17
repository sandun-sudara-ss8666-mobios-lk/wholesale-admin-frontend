import {useEffect, useState} from 'react';
import PropTypes from 'prop-types';
import {Box, CircularProgress, Grid, IconButton, Typography} from '@mui/material';
import {Delete as DeleteIcon, Download as DownloadIcon, Edit as EditIcon} from '@mui/icons-material';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import {apiGet, apiPost} from '../../api/apiManager';
import EditAttributeModal from './EditAttributeModal';
import {confirmDialog, showAlterToast} from '../../utils/swalHelper.js';
import LoadingButton from "../Button/LoadingButton.jsx";
import {useUserId, useUserRole, useUserType} from "../../hooks/useUserData.js";

function AttributeListTable() {
  const [searchTerm, setSearchTerm] = useState('');
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [selectedAttribute, setSelectedAttribute] = useState(null);
  const userRole = useUserRole();
  const userType = useUserType();
  const userId = useUserId();
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchAttributes = async () => {
      try {
        const response = await apiGet({ path: '/attribute/all' });
        setAttributes(response.data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAttributes();
  }, []);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleEditClick = (attribute) => {
    setSelectedAttribute(attribute);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedAttribute(null);
  };

  const handleUpdateAttribute = (updatedAttribute) => {
    setAttributes(attributes.map(attr => (attr.id === updatedAttribute.id ? updatedAttribute : attr)));
  };

  const handleDeleteClick = async (attributeId) => {
    confirmDialog({
      title: 'Are you sure?',
      text: 'Delete this attribute?',
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({
            path: '/attribute/delete',
            requestBody: { id: attributeId },
          });

          if (response.status === 200 || response.status === 201) {
            setAttributes(attributes.filter(attr => attr.id !== attributeId));
            showAlterToast({icon: 'success', title: 'Attribute deleted successfully!'});
          } else {
            throw new Error('Unexpected response from server');
          }
        } catch (error) {
          console.error('Error deleting attribute:', error);
          showAlterToast({icon: 'error', title: 'Failed to delete attribute.'});
        }
      }
    });
  };

  const handleExport = async () => {
    try {
      setIsLoading(true)
      // Here we tell API we want a blob back
      const response = await apiPost({
        path: "/attribute/export",
        requestBody: {
          name: searchTerm || "",
          vendor_id: userRole === "Admin" ? "" : userId,
          sub_admin_id: userType === "Sub Admin" ? userId : "",
        },
        responseType: "blob",
      });

      // The blob is in `response.data`
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // Download it
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "exported_report.xlsx";
      a.click();

      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setIsLoading(false)
    }
  };


  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Typography variant="body1" color="error">
          Error loading attributes: {error}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" spacing={{ xs: 1.5, sm: 0 }} sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            Attribute List
          </Typography>
        </Grid>
        <Grid
          item
          xs={12}
          sm="auto"
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: { xs: 1.5, sm: 0 },
          }}
        >
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />

          <LoadingButton
              variant="outlined"
              isLoading={isLoading}
              text={"Export"}
              prefixIcon={DownloadIcon}
              onClick={handleExport}
              sx={{
                marginLeft: { xs: 0, sm: 2 },
                width: { xs: '100%', sm: '130px' },
              }}
          />
        </Grid>
      </Grid>
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '480px', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center' }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left' }}>Attribute Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {attributes.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                attributes.map((attribute, index) => (
                  <tr key={attribute.id}>
                    <td style={{ padding: '12px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>{index + 1}</td>
                    <td style={{ padding: '12px 16px' }}>{attribute.name}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <IconButton color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none'}}} onClick={() => handleEditClick(attribute)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        sx={{ marginRight: 1, '&:focus': { outline: 'none'}}}
                        onClick={() => handleDeleteClick(attribute.id)}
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
      </Box>
      <EditAttributeModal
        open={openModal}
        handleClose={handleCloseModal}
        attribute={selectedAttribute}
        onUpdate={handleUpdateAttribute}
      />
    </Box>
  );
}

AttributeListTable.propTypes = {
  attributes: PropTypes.array,
};

export default AttributeListTable;
