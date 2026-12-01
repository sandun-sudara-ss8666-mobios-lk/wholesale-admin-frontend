import { Box } from "@mui/material"
import ShopDetails from "./ShopDetails"
import PropTypes from 'prop-types';
import InboxMessages from "./InboxMessages";

function InboxContent({ vendorInfo }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <ShopDetails vendorInfo={vendorInfo} />
      <InboxMessages/>
    </Box>
  )
}

InboxContent.propTypes = {
  vendorInfo: PropTypes.object.isRequired,
};

export default InboxContent
