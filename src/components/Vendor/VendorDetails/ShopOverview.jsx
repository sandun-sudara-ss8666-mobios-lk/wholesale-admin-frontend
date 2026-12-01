import { Box } from "@mui/material";
import ShopDetails from "./ShopDetails";
import PropTypes from 'prop-types';
// import VendorWallet from "./VendorWallet";

function ShopOverview({ vendorInfo }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <ShopDetails vendorInfo={vendorInfo} showInformationSection={true} />
      {/* <VendorWallet /> */}
    </Box>
  )
}

ShopOverview.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};

export default ShopOverview
