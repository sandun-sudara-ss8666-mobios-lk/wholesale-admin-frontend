import { Box } from "@mui/material";
import ShopDetails from "./ShopDetails";
import ReviewTable from "./ReviewTable";
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { apiPost } from '../../../api/apiManager';

function ReviewContent({ vendorInfo }) {

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() =>{
  const fetchReviews = async () => {
    try {
      const response = await apiPost({
        path: '/vendor-review/get',
        requestBody: {
          vendor_id: vendorInfo.id,
        },
      });
      if ((response.data.status === 201 || response.data.status === 200) && Array.isArray(response.data.data)){
        setReviews(response.data.data);
      } else {
        console.error(response.data.message || 'Failed to fetch products.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
    } finally {
      setLoading(false);
    }
  };
  fetchReviews();
});
  
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <ShopDetails vendorInfo={vendorInfo} />
      <ReviewTable reviews={reviews}  loading={loading} />
    </Box>
  )
}

ReviewContent.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};

export default ReviewContent;
