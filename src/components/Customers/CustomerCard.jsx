import {Box, Button, Typography, useTheme} from '@mui/material';
import PropTypes from 'prop-types';
import PersonImg from '../../assets/images/person.jpg';
import {apiPost} from "../../api/apiManager";
import {useState} from 'react';
import {showAlterToast} from "../../utils/swalHelper.js";

function CustomerCard({ customer }) {
  const theme = useTheme();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  if (!customer) {
    return null; 
  }

  // Function to format the date as DD/MM/YYYY
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); 
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

    const handleStatusChange = async (data) => {
      const newStatus = data.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      setIsUpdatingStatus(true);
      try {
        const response = await apiPost({
          path: "/user/status/update",
          requestBody: {
            id: data?.id,
            status: newStatus,
            // ...(newStatus === "INACTIVE" && { reason: data.reason }),
          },
        });
        if (response.data.status === 200 || response.data.status === 201) {
         // setCurrentStatus(newStatus);
            showAlterToast({
            icon: "success",
            title: "Customer status changed successfully",
          }).then(() => {
            window.location.reload();
          });
        } else {
          console.error("Failed to update status:", response.data.message);
        }
      } catch (err) {
        console.error("API Error:", err);
      } finally {
        setIsUpdatingStatus(false);
       // setOpenModal(false);
       // reset();
      }
    };
  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        width: '100%',
        minWidth: 0,
      }}
    >
      {/* Image */}
      <Box
        component="img"
        src={customer.image || PersonImg}
        onError={(e) => (e.target.src = PersonImg)}
        alt="Customer"
        sx={{
          width: 63,
          height: 63,
          borderRadius: '50%',
          objectFit: 'cover',
          backgroundColor: theme.palette.grey[200],
          marginBottom: 1,
        }}
      />

      {/* Title */}
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 1, overflowWrap: 'anywhere', maxWidth: '100%' }}
      >
        {customer.name}
      </Typography>

      {/* Contact */}
      <Box sx={{ marginBottom: 0.5, maxWidth: '100%' }}>
        <Typography
          variant="body2"
          sx={{
            fontSize: theme.typography.fontSize.h6,
            color: theme.palette.text.primary,
            overflowWrap: 'anywhere',
          }}
        >
          Contact : {customer.phone}
        </Typography>
        {/* <Typography
          variant="body2"
          sx={{
            color: theme.palette.text.secondary,
          }}
        >
          : {customer.phone}
        </Typography> */}
      </Box>

      {/* Email */}
      <Box sx={{ marginBottom: 0.5, maxWidth: '100%' }}>
        <Typography
          variant="body2"
          sx={{
            fontSize: theme.typography.fontSize.h6,
            color: theme.palette.text.primary,
            overflowWrap: 'anywhere',
          }}
        >
          Email : {customer.email}
        </Typography>
        {/* <Typography
          variant="body2"
          sx={{
            color: theme.palette.text.secondary,
          }}
        >
          : {customer.email}
        </Typography> */}
      </Box>

      {/* Date */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            fontSize: theme.typography.fontSize.h6,
            color: theme.palette.text.primary,
          }}
        >
         Customer Type : {customer.user_type == 'CORPORATE' ? 'Corporate' : 'Non-Corporate' }
        </Typography>
        {/* <Typography
          variant="body2"
          sx={{
            color: theme.palette.text.secondary,
          }}
        >
          : {formatDate(customer.created_datetime)}
        </Typography> */}
      </Box>
      <Box>
        <Typography
          variant="body2"
          sx={{
            fontSize: theme.typography.fontSize.h6,
            color: theme.palette.text.primary,
          }}
        >
         Created Date : {formatDate(customer.created_datetime)}
        </Typography>
        {/* <Typography
          variant="body2"
          sx={{
            color: theme.palette.text.secondary,
          }}
        >
          : {formatDate(customer.created_datetime)}
        </Typography> */}
      </Box>
       <Box sx={{ display: "flex", flexDirection: "row", gap: 0 ,paddingTop: 2}}>
                  <Box sx={{ flex: 1 }} />
                  <Button
                    variant="contained"
                    color={customer?.customer_status === "INACTIVE" ? "primary" : "error"}
                    onClick={
                      () => handleStatusChange({status:customer?.customer_status, id: customer?.customer_id})
                    }
                    //disabled={isUpdatingStatus}
                    sx={{
                      fontSize: theme.typography.button.fontSize,
                      fontWeight: theme.typography.button.fontWeight,
                    }}
                  >
                    {/* {vendorInfo?.status === 'ACTIVE' ? 'Suspend this Vendor' */}
                    {customer?.customer_status === "ACTIVE"
                      ? "Deactivate this Customer"
                      : "Activate this Customer"} 
                  </Button>
    
                </Box>
    </Box>
    
  );
}

CustomerCard.propTypes = {
  customer: PropTypes.shape({
    name: PropTypes.string.isRequired,
    phone: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    image: PropTypes.string,
    created_datetime: PropTypes.string.isRequired,
  }),
};

export default CustomerCard;
