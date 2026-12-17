import { Box } from "@mui/material";
import ShopDetails from "./ShopDetails";
import VendorPassChange from "./VendorPassChange";
import VendorEmailChange from "./VendorEmailChange";
import PropTypes from 'prop-types';

function SettingsContent({ vendorInfo }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <ShopDetails vendorInfo={vendorInfo} />
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
        }}
      >
        <VendorPassChange vendorInfo={vendorInfo}/>
        <VendorEmailChange vendorInfo={vendorInfo}/>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
          width: { xs: '100%', md: '50%' },
        }}
      >
      </Box>
    </Box>
  )
}

SettingsContent.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};

export default SettingsContent
