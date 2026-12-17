import { Box, useTheme, Typography, Button, Table, TableHead, TableRow, TableCell, TableBody, alpha } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import MDropDown from '../../MarketDropDown/MDropDown';
import MSearchField from '../../MarketSearchField/MSearchField';
import NoData from '../../../assets/images/nodata.png';
import PropTypes from 'prop-types';

function TransactionTable({transaction}) {

    const theme = useTheme();
    const { control, handleSubmit } = useForm();

    const onSubmit = (data) => {
      console.log(data);
    };

    const statusOptions = [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
      { value: 'pending', label: 'Pending' },
    ];

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box
         sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'center',
          gap: { xs: 1.5, md: 0 },
        }}
      >
        <Typography
            sx={{
                fontSize: theme.typography.h6.fontSize,
                fontWeight: 600,
            }}
        >
            Transaction table
        </Typography>
        <Box sx={{ flex: 1, display: { xs: 'none', md: 'block' } }}/>
        <Box sx={{ width: { xs: '100%', md: '70%' }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: { xs: 1.5, md: 2 } }}>
          <MSearchField
            value=""
            onChange={(e) => console.log(e.target.value)}
            placeholder="Search"
            fullWidth={true}
          />
          <Controller
            name="status"
            control={control}
            render={() => (
              <MDropDown
                control={control}
                name="status"
                options={statusOptions}
                placeholder="Select Status"
                fullWidth={true}
                onChange={(value) => console.log(value)}
              />
            )}
          />
          <Button variant="contained" color="primary" onClick={handleSubmit(onSubmit)} sx={{ width: { xs: '100%', sm: 'auto' }, flexShrink: 0 }}>
            FILTER
          </Button>
        </Box>
      </Box>

      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box 
          sx={{
            overflowX: 'auto',
            borderRadius: 1,
            "&::-webkit-scrollbar": {
              width: 6,
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: alpha(theme.palette.primary.main, 0.5),
              borderRadius: 4,
            },
            "&::-webkit-scrollbar-thumb:hover": {
              backgroundColor: alpha(theme.palette.primary.main, 0.7),
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
            },
            "&::-webkit-scrollbar-corner": {
              backgroundColor: "transparent",
            },
            scrollbarWidth: "thin",
            scrollbarColor: `${alpha(theme.palette.primary.main, 0.5)} ${alpha(theme.palette.primary.main, 0.1)}`,
          }}
        > 
            <Table sx={{ width: '100%', borderCollapse: 'collapse', minWidth: 1200 }}>
                <TableHead sx={{ backgroundColor: '#f4f4f4' }}>
                    <TableRow>                            
                        <TableCell sx={{ minWidth: 50, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</TableCell>
                        <TableCell sx={{ minWidth: 150, padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Vendor Name</TableCell>
                        <TableCell sx={{ minWidth: 150, padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Customer Name</TableCell>
                        <TableCell sx={{ minWidth: 80, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Order Id</TableCell>
                        <TableCell sx={{ minWidth: 120, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Transaction Id</TableCell>
                        <TableCell sx={{ minWidth: 120, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Order amount</TableCell>
                        <TableCell sx={{ minWidth: 120, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Vendor amount</TableCell>
                        <TableCell sx={{ minWidth: 150, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Admin Commission</TableCell>
                        <TableCell sx={{ minWidth: 100, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Recieved by</TableCell>
                        <TableCell sx={{ minWidth: 120, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Delivery charge</TableCell>
                        <TableCell sx={{ minWidth: 150, padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Payment method</TableCell>
                        <TableCell sx={{ minWidth: 70, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Tax</TableCell>
                        <TableCell sx={{ minWidth: 70, padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>status</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                        {transaction.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan="13" sx={{ textAlign: 'center', padding: '20px' }}>
                                <Box>
                                    <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px' }} />
                                    <Typography variant="body2" color="textSecondary">
                                        No Data Found
                                    </Typography>
                                </Box>
                            </TableCell>
                        </TableRow>
                    ) : (
                      transaction.map((transaction, index) => (
                        <TableRow key={transaction.id}>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {index + 1}
                            </TableCell>
                            <TableCell
                                sx={{
                                    padding: '12px 16px',
                                    borderBottom: '1px solid #f0f0f0',
                                    fontSize: theme.typography.body2.fontSize,
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >
                                <span>{transaction.VendorName}</span>
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                                {transaction.CustomerName}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {transaction.OrderId}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {transaction.TransactionId}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {transaction.OrderAmount}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {transaction.VendorAmount}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {transaction.AdminCommission}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {transaction.ReceivedBy}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {transaction.DeliveryCharge}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                                {transaction.PaymentMethod}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                                {transaction.Tax}
                            </TableCell>
                            <TableCell sx={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, display: 'flex', justifyContent: 'center', }}>
                                {transaction.Status === 'Active' ? (
                                    <Typography
                                        sx={{
                                            paddingY: 0.3,
                                            paddingX: 1.5,
                                            width: 'fit-content',
                                            borderRadius: 1,
                                            backgroundColor: alpha(theme.palette.primary.main, 1),
                                            color: theme.palette.background.paper,
                                            fontSize: theme.typography.body2.fontSize,
                                        }}
                                    >
                                        Active
                                    </Typography>
                                ) : (
                                    <Typography
                                        sx={{
                                            paddingY: 0.3,
                                            paddingX: 1.5,
                                            width: 'fit-content',
                                            borderRadius: 1,
                                            backgroundColor: alpha(theme.palette.primary.main, .2),
                                            fontSize: theme.typography.body2.fontSize,
                                        }}
                                    >
                                        Inactive
                                    </Typography>
                                )}
                            </TableCell>
                        </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </Box>
      </Box>
    </Box>
  )
}
TransactionTable.propTypes = {
  transaction: PropTypes.array.isRequired,
};

export default TransactionTable
