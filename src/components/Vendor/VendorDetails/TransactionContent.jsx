import { Box } from "@mui/material";
import ShopDetails from "./ShopDetails";
import TransactionTable from "./TransactionTable";
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

function TransactionContent({ vendorInfo }) {

  const [transaction, setTransaction] = useState([]);
  
  useEffect(() => {
    // Fetch the data from the product.json file
    fetch('../../../../mock-data/Transactions/Transactions.json')
      .then(response => response.json())
      .then(data => setTransaction(data))
      .catch(error => console.error('Error fetching product data:', error));
  }, []);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <ShopDetails vendorInfo={vendorInfo} />
      <TransactionTable transaction={transaction} />
    </Box>
  )
}

TransactionContent.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};

export default TransactionContent;
