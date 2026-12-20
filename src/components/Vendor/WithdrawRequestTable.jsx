import { Box, Button, Typography } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { useTheme } from '@mui/material/styles';
import MDropDown from '../MarketDropDown/MDropDown';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import NoData from '../../assets/images/nodata.png';
import { useState, useEffect } from 'react';

function WithdrawRequestTable({ WithdrawRequestList }) {
  const theme = useTheme();
  const { control, watch } = useForm({
    defaultValues: {
      withdrawType: 'all'
    }
  });

  const [filteredList, setFilteredList] = useState(WithdrawRequestList);
  const withdrawType = watch('withdrawType');

  useEffect(() => {
    if (withdrawType === 'all') {
      setFilteredList(WithdrawRequestList);
    } else {
      setFilteredList(WithdrawRequestList.filter(item => item.status === withdrawType));
    }
  }, [withdrawType, WithdrawRequestList]);

  const WithdrawTypeOptions = [
    { value: 'all', label: 'All' },
    { value: 'approved', label: 'Approved' },
    { value: 'denied', label: 'Denied' },
    { value: 'pending', label: 'Pending' }
  ];

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'center' },
          gap: { xs: 1.5, md: 0 },
        }}
      >
        <Typography
          sx={{
            fontSize: theme.typography.h6.fontSize,
            fontWeight: 600,
          }}
        >
          Withdraw Request Table
        </Typography>
        <Box sx={{ flex: 1, display: { xs: 'none', md: 'block' } }} />
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: { xs: 1.5, sm: 0 } }}>
          <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
            <MDropDown
              control={control}
              label=""
              name="withdrawType"
              options={WithdrawTypeOptions}
              placeholder=""
              fullWidth
            />
          </Box>
          <Button
            variant="outlined"
            sx={{
              marginLeft: { xs: 0, sm: 2 },
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '150px' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
          >
            <DownloadIcon sx={{ fontSize: '16px', marginRight: 0.5 }} />
            Export
          </Button>
        </Box>
      </Box>
      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Amount</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Request Time</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                filteredList.map((item, index) => (
                  <tr key={item.id}>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {index + 1}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center', }}>
                      {item.amount}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {item.name}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {item.requestTime}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f0f0f0',
                        fontSize: theme.typography.body2.fontSize,
                        display: 'flex',
                        justifyContent: 'center',
                      }}
                    >
                      {item.status === 'approved' ? (
                        <Typography
                          sx={{
                            paddingY: 0.3,
                            paddingX: 1.5,
                            width: 'fit-content',
                            borderRadius: 1,
                            backgroundColor: 'rgba(69, 119, 198, 1)',
                            color: theme.palette.background.paper,
                            fontSize: theme.typography.body2.fontSize,
                          }}
                        >
                          Approved
                        </Typography>
                      ) : item.status === 'denied' ? (
                        <Typography
                          sx={{
                            paddingY: 0.3,
                            paddingX: 1.5,
                            width: 'fit-content',
                            borderRadius: 1,
                            backgroundColor: theme.palette.error.main,
                            color: theme.palette.background.paper,
                            fontSize: theme.typography.body2.fontSize,
                          }}
                        >
                          Denied
                        </Typography>
                      ) : item.status === 'pending' ? (
                        <Typography
                          sx={{
                            paddingY: 0.3,
                            paddingX: 1.5,
                            width: 'fit-content',
                            borderRadius: 1,
                            backgroundColor: theme.palette.warning.main,
                            color: theme.palette.background.paper,
                            fontSize: theme.typography.body2.fontSize,
                          }}
                        >
                          Pending
                        </Typography>
                      ) : null}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      <Button color="primary" variant='contained' sx={{
                        backgroundColor: 'rgba(69, 119, 198, 0.3)', // Blue color with 50% opacity
                        '&:hover': {
                          backgroundColor: 'rgba(69, 119, 198, 1)', // Blue color with 70% opacity on hover
                          color: theme.palette.background.paper,
                        },
                        marginRight: 1, color: theme.palette.text.primary, '&:focus': { outline: 'none' } }}
                      >
                        View
                      </Button>
                    </td>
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

WithdrawRequestTable.propTypes = {
  WithdrawRequestList: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      amount: PropTypes.number.isRequired,
      requestTime: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default WithdrawRequestTable;