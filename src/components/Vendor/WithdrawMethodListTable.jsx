// import { Box, Typography, Button } from '@mui/material';
// import PropTypes from 'prop-types';
// import { useTheme } from '@mui/material/styles';
// import MSearchField from '../MarketSearchField/MSearchField';
// import NoData from '../../assets/images/nodata.png';

// function WithdrawMethodListTable({ WithdrawMethods }) {

//     const theme = useTheme();

//   return (
//     <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
//         <Box
//             sx={{
//             display: 'flex',
//             alignItems: 'center',
//             }}
//         >
//             <Typography
//                 sx={{
//                     fontSize: theme.typography.h6.fontSize,
//                     fontWeight: 600,
//                 }}
//             >
//                 Methods
//             </Typography>
//             <Box sx={{ flex: 1, }}/>
//             {/* Search Field */}
//             <MSearchField
//                 placeholder="Search"
//             />  
//         </Box>
//         {/* Table */}
//         <Box sx={{ marginTop: 2 }}>
//             <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
//                 <table style={{ width: '100%', borderCollapse: 'collapse' }}>
//                     <thead style={{ backgroundColor: '#f4f4f4' }}>
//                         <tr>
//                             <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
//                             <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Method Name</th>
//                             <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Method Field</th>
//                             <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Active Status</th>
//                             <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Default Method</th>
//                             <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {WithdrawMethods.length === 0 ? (
//                             <tr>
//                             <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
//                                 <Box sx={{ textAlign: 'center' }}>
//                                 <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
//                                 <Typography variant="body2" color="textSecondary">
//                                     No Data Found
//                                 </Typography>
//                                 </Box>
//                             </td>
//                             </tr>
//                         ) : (
//                             WithdrawMethods.map((methods, index) => (
//                             <tr key={methods.id}>
//                                 <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
//                                 {index + 1}
//                                 </td>
//                                 <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
//                                     {methods.name}
//                                 </td>
//                                 <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
//                                     {methods.fields.map((field, fieldIndex) => (
//                                         <Box key={fieldIndex}
//                                             sx={{
//                                                 paddingY: 0.2,
//                                                 paddingX: 1,
//                                                 borderRadius: 1,
//                                                 backgroundColor: theme.palette.success.main,
//                                                 color: theme.palette.background.paper,
//                                                 marginY: 0.2,
//                                             }}
//                                         >
//                                         Name: {field.label} | Type: {field.type} | Placeholder: {field.placeholder} | isRequired: {field.isRequired ? 'Yes' : 'No'}
//                                         </Box>
//                                     ))}
//                                 </td>
//                                 <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
//                                     {methods.activeStatus === 'active' ? (
//                                         <Typography
//                                         sx={{
//                                             paddingY: 0.3,
//                                             paddingX: 1.5,
//                                             width: 'fit-content',
//                                             borderRadius: 1,
//                                             backgroundColor: 'rgba(69, 119, 198, 1)',
//                                             color: theme.palette.background.paper,
//                                             fontSize: theme.typography.body2.fontSize,
//                                         }}
//                                         >
//                                         Active
//                                         </Typography>
//                                     ) : (
//                                         <Typography
//                                         sx={{
//                                             paddingY: 0.3,
//                                             paddingX: 1.5,
//                                             width: 'fit-content',
//                                             borderRadius: 1,
//                                             backgroundColor: 'rgba(69, 119, 198, 0.3)',
//                                             fontSize: theme.typography.body2.fontSize,
//                                         }}
//                                         >
//                                         Inactive
//                                         </Typography>
//                                     )}
//                                 </td>
//                                 <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center', }}>
//                                     <Typography
//                                         sx={{
//                                             paddingY: 0.3,
//                                             paddingX: 1.5,
//                                             width: 'fit-content',
//                                             borderRadius: 1,
//                                             backgroundColor: 'rgba(69, 119, 198, 0.3)',
//                                             fontSize: theme.typography.body2.fontSize,
//                                         }}
//                                     >
//                                         {methods.defaultMethod ? 'Yes' : 'No'}
//                                     </Typography>
//                                 </td>
//                                 <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
//                                     <Button color="primary" variant='contained' sx={{ 
//                                         backgroundColor: 'rgba(69, 119, 198, 0.3)', // Blue color with 50% opacity
//                                         '&:hover': {
//                                         backgroundColor: 'rgba(69, 119, 198, 1)', // Blue color with 70% opacity on hover
//                                         color: theme.palette.background.paper,
//                                         },
//                                         marginRight: 1, color: theme.palette.text.primary, '&:focus': { outline: 'none'} }}
//                                     >
//                                         View
//                                     </Button>
//                                 </td>
//                             </tr>
//                             ))
//                         )}
//                     </tbody>
//                 </table>
//             </Box>
//         </Box>
//     </Box>
//   )
// }
// WithdrawMethodListTable.propTypes = {
//     WithdrawMethods: PropTypes.arrayOf(PropTypes.shape({
//         id: PropTypes.number.isRequired,
//         imageUrl: PropTypes.string.isRequired,
//         shopName: PropTypes.string.isRequired,
//         name: PropTypes.string.isRequired,
//         contactInfo: PropTypes.string.isRequired,
//         status: PropTypes.string.isRequired,
//         totalProduct: PropTypes.number.isRequired,
//         totalOrders: PropTypes.number.isRequired,
//     })).isRequired,
// };

// export default WithdrawMethodListTable;

import { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';

function WithdrawMethodListTable({ WithdrawMethods }) {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const filteredMethods = WithdrawMethods.filter((method) =>
    method.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: { xs: 1.5, sm: 0 } }}>
        <Typography sx={{ fontSize: theme.typography.h6.fontSize, fontWeight: 600 }}>
          Method
        </Typography>
        <Box sx={{ flex: 1, display: { xs: 'none', sm: 'block' } }} />
        {/* Search Field */}
        <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <MSearchField fullWidth placeholder="Search" value={searchQuery} onChange={handleSearchChange} />
        </Box>
      </Box>
      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '750px', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Method Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Method Field</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Active Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Default Method</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMethods.length === 0 ? (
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
                filteredMethods.map((method, index) => (
                  <tr key={method.id}>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {index + 1}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                      {method.name}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'left' }}>
                      {method.fields.map((field, fieldIndex) => (
                        <Box key={fieldIndex}
                          sx={{
                            paddingY: 0.2,
                            paddingX: 1,
                            borderRadius: 1,
                            backgroundColor: theme.palette.success.main,
                            color: theme.palette.background.paper,
                            marginY: 0.2,
                          }}
                        >
                          Name: {field.label} | Type: {field.type} | Placeholder: {field.placeholder} | isRequired: {field.isRequired ? 'Yes' : 'No'}
                        </Box>
                      ))}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {method.activeStatus === 'active' ? (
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
                          Active
                        </Typography>
                      ) : (
                        <Typography
                          sx={{
                            paddingY: 0.3,
                            paddingX: 1.5,
                            width: 'fit-content',
                            borderRadius: 1,
                            backgroundColor: 'rgba(69, 119, 198, 0.3)',
                            fontSize: theme.typography.body2.fontSize,
                          }}
                        >
                          Inactive
                        </Typography>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      <Typography
                        sx={{
                          paddingY: 0.3,
                          paddingX: 1.5,
                          width: 'fit-content',
                          borderRadius: 1,
                          backgroundColor: method.defaultMethod ? 'rgba(69, 119, 198, 1)' : 'rgba(69, 119, 198, 0.3)',
                          fontSize: theme.typography.body2.fontSize,
                        }}
                      >
                        {method.defaultMethod ? 'Yes' : 'No'}
                      </Typography>
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      <Button
                        color="primary"
                        variant="contained"
                        sx={{
                          backgroundColor: 'rgba(69, 119, 198, 0.3)',
                          '&:hover': {
                            backgroundColor: 'rgba(69, 119, 198, 1)',
                            color: theme.palette.background.paper,
                          },
                          marginRight: 1,
                          color: theme.palette.text.primary,
                          '&:focus': { outline: 'none' }
                        }}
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

WithdrawMethodListTable.propTypes = {
  WithdrawMethods: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      fields: PropTypes.arrayOf(
        PropTypes.shape({
          label: PropTypes.string.isRequired,
          type: PropTypes.string.isRequired,
          placeholder: PropTypes.string.isRequired,
          isRequired: PropTypes.bool.isRequired,
        })
      ).isRequired,
      activeStatus: PropTypes.string.isRequired,
      defaultMethod: PropTypes.bool.isRequired,
    })
  ).isRequired,
};

export default WithdrawMethodListTable;