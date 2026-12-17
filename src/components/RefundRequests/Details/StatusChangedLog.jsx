import PropTypes from 'prop-types';
import { Box, Grid, useTheme, Typography } from '@mui/material';

function StatusChangedLog({ data }) {
  const theme = useTheme();

  return (
    <Box sx={{ backgroundColor: 'white',boxShadow: 1,borderRadius: 2, padding: 2 }}>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item sx={{ display: 'flex', alignItems: 'center' }}>
      {/* Header */}
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 2 }}
      >
        Refund status changed log
      </Typography>
        </Grid>
        <Grid item sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
        </Grid>
      </Grid>

      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: 600, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Changed by</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Date</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Status</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Approved / rejected note</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                data.map((data, index) => (
                  <tr key={data.id} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{index + 1}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{data.changedby}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{data.date}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{data.status}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{data.approved_rejected_note}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>
    </Box>
  );
}

StatusChangedLog.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      refundId: PropTypes.string.isRequired,
      orderId: PropTypes.string.isRequired,
      productInfo: PropTypes.string.isRequired,
      customerInfo: PropTypes.shape({
        name: PropTypes.string.isRequired,
        phone: PropTypes.string.isRequired,
      }).isRequired,
      totalAmount: PropTypes.string.isRequired,
    })
  ),
};

export default StatusChangedLog;
