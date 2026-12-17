import PropTypes from 'prop-types';
import { Box, Typography, Grid, Button, useTheme, Pagination, Table, TableHead, TableBody, TableRow, TableCell, CircularProgress } from '@mui/material';
import { Download as DownloadIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';

function QuotationListTable({ quotations = [], page, totalPages, setPage, searchTerm, setSearchTerm, role, isLoading }) {

  const navigate = useNavigate();
  const theme = useTheme();

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  // const getStatusChip = (status) => {
  //   const formatStatus = (status) =>
  //     status
  //       .replace(/_/g, ' ')
  //       .toLowerCase()
  //       .replace(/\b\w/g, (char) => char.toUpperCase());

  //   let color;
  //   switch (status) {
  //     case 'PENDING':
  //       color = theme.palette.warning.light;
  //       break;
  //     case 'COMPLETED':
  //       color = theme.palette.success.light;
  //       break;
  //     case 'CANCELED':
  //       color = theme.palette.warning.dark;
  //       break;
  //     default:
  //       color = 'default';
  //       break;
  //   }

  //   return (
  //     <Chip
  //       label={formatStatus(status)}
  //       size="small"
  //       sx={{ textTransform: 'none', color: 'white', bgcolor: `${color}` }}
  //     />
  //   );
  // };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0]; // Extracts only the date part
  };


  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Box sx={{ flex: 1, display: { xs: 'none', sm: 'block' } }}/>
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
            placeholder="Search by name"
            fullWidth
          />
          <Button
            variant="outlined"
            sx={{
              marginLeft: { xs: 0, sm: 2 },
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '130px' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
          >
            <DownloadIcon sx={{ fontSize: '16px', marginRight: 0.5 }} />
            Export
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <Table style={{ width: '100%', minWidth: '680px', borderCollapse: 'collapse' }}>
            <TableHead style={{ backgroundColor: '#f4f4f4' }}>
              <TableRow>
                <TableCell style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</TableCell>
                <TableCell style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Quotation ID</TableCell>
                <TableCell style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Customer Name</TableCell>
                {/* <TableCell style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Status</TableCell> */}
                <TableCell style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Create Date</TableCell>
                <TableCell style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>End Date</TableCell>
                <TableCell style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : quotations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                quotations.map((quotation, index) => (
                  <TableRow key={quotation.id}>
                    <TableCell style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {index + 1}
                    </TableCell>
                    <TableCell style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                      {quotation.order_id}
                    </TableCell>
                    <TableCell   style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                      <span title='View Customer Details' style={{textDecoration: 'underline', cursor: 'pointer', color: theme.palette.primary.main }} onClick={() => navigate(`/customers/customer-list/customer-detail-view/${quotation.user.id}`)}>{quotation.user.f_name} {quotation.user.l_name}</span>
                    </TableCell>
                    {/* <TableCell style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                      {getStatusChip(quotation.status)}
                    </TableCell> */}
                    <TableCell style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                      {formatDate(quotation.created_datetime)}
                    </TableCell>
                       <TableCell style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                      {formatDate(quotation.end_date)}
                    </TableCell>
                    <TableCell style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      <Button
                        sx={{
                          '&:focus': { outline: 'none' },
                          fontWeight: theme.typography.button.fontWeight,
                          fontSize: theme.typography.button.fontSize,
                        }}
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={() => navigate(`/QuotationList/QuotationOverview/${quotation.id}`)}
                        disabled={role === 'Admin'} // Disable the button if the role is 'Admin'
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Box>
      </Box>

      {quotations.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          size="large"
          sx={{
            marginTop: 2,
            display: 'flex',
            justifyContent: 'center',
            '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' },
            '&:focus': { outline: 'none' },
          }}
        />
      )}
    </Box>
  );
}

QuotationListTable.propTypes = {
  quotations: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired,
  role: PropTypes.string.isRequired,
};

export default QuotationListTable;
