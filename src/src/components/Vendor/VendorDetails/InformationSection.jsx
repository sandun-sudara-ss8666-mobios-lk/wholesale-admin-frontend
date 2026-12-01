import { Box, Typography, Chip, Table, TableBody, TableRow, TableCell } from "@mui/material";
import PropTypes from 'prop-types';

function InformationSection({ vendorData }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' }, gap: 3 }}>
      {/* Shop Information */}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Shop Information
        </Typography>
        <Table sx={{ borderCollapse: 'collapse', tableLayout: 'fixed', '& .MuiTableCell-root': { px: 0, overflowWrap: 'anywhere' } }} >
          <TableBody>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '29%' }}>
                <Typography variant="body2" color="text.secondary">Shop name</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '70%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.shop?.name || "Shop Name"}</Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '29%' }}>
                <Typography variant="body2" color="text.secondary">Subdomain</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '70%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.shop?.slug || "-"}</Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '29%' }}>
                <Typography variant="body2" color="text.secondary">Phone Number</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '70%' }}>
              <Typography variant="body2" color="text.secondary">
                {
                  vendorData?.shop?.contact || vendorData?.shop?.contact2
                    ? [vendorData?.shop?.contact, vendorData?.shop?.contact2].filter(Boolean).join(' / ')
                    : "Shop Contact Number"
                }
              </Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '29%' }}>
                <Typography variant="body2" color="text.secondary">WhatsApp Number</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '70%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.shop?.whatsapp_number || "-"}</Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '29%' }}>
                <Typography variant="body2" color="text.secondary">Address</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '70%' }}>
                <Typography component="div" variant="body2" color="text.secondary">
                  <Box>{vendorData?.shop?.address_line1 || ""}, {vendorData?.shop?.address_line2 || ""},</Box>
                  <Box>{vendorData?.shop?.city || ""}, {vendorData?.shop?.zip_code || ""}</Box>
                </Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '29%' }}>
                <Typography variant="body2" color="text.secondary">Status</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '70%' }}>
                <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                <Chip
                  label={vendorData?.status || ""}
                  color={vendorData?.status === 'ACTIVE' ? 'primary' : 'error'}
                  size="small"
                />
                </Typography>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Box>

      {/* Vendor Information */}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Vendor Information
        </Typography>
        <Table sx={{ borderCollapse: 'collapse', tableLayout: 'fixed', '& .MuiTableCell-root': { px: 0, overflowWrap: 'anywhere' } }} >
          <TableBody>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '39%' }}>
                <Typography variant="body2" color="text.secondary">Name</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '60%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.f_name} {vendorData?.l_name}</Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '39%' }}>
                <Typography variant="body2" color="text.secondary">Email</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '60%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.email}</Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '39%' }}>
                <Typography variant="body2" color="text.secondary">Phone Number</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '60%' }}>
                <Typography variant="body2" color="text.secondary">+{vendorData?.phone}</Typography>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Box>

      {/* Bank Information */}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Bank Information
        </Typography>
        <Table sx={{ borderCollapse: 'collapse', tableLayout: 'fixed', '& .MuiTableCell-root': { px: 0, overflowWrap: 'anywhere' } }} >
          <TableBody>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '39%' }}>
                <Typography variant="body2" color="text.secondary">Bank Name</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '60%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.bankDetails?.bank_name}</Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '39%' }}>
                <Typography variant="body2" color="text.secondary">Branch</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '60%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.bankDetails?.branch}</Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '39%' }}>
                <Typography variant="body2" color="text.secondary">Holder Name</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '60%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.bankDetails?.holder_name}</Typography>
              </TableCell>
            </TableRow>
            <TableRow sx={{ border: 'none', py: 0.5, width: '100%' }}>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '39%' }}>
                <Typography variant="body2" color="text.secondary">Account Number</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '1%' }}>
                <Typography variant="body2" color="text.secondary">:</Typography>
              </TableCell>
              <TableCell sx={{ border: 'none', py: 0.5, verticalAlign: 'top', width: '60%' }}>
                <Typography variant="body2" color="text.secondary">{vendorData?.bankDetails?.account_no}</Typography>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Box>
    </Box>
  )
}

InformationSection.propTypes = {
  vendorData: PropTypes.object,
};

export default InformationSection;