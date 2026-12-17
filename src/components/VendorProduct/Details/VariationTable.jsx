import PropTypes from 'prop-types';
import { Box, Typography, useTheme } from '@mui/material';
import NoData from '../../../assets/images/nodata.png';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function VariationTable({ product = [] }) {
  const theme = useTheme();

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      {/* Table */}
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: '480px', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th
                  style={{
                    padding: '12px 16px',
                    fontWeight: 'bold',
                    textAlign: 'left',
                    fontSize: theme.typography.body2.fontSize,
                    width: '40%',
                  }}
                >
                  Variation
                </th>
                <th
                  style={{
                    padding: '12px 16px',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    fontSize: theme.typography.body2.fontSize,
                    width: '30%',
                  }}
                >
                  Price
                </th>
                <th
                  style={{
                    padding: '12px 16px',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    fontSize: theme.typography.body2.fontSize,
                    width: '30%',
                  }}
                >
                  Stock
                </th>
              </tr>
            </thead>
            <tbody>
              {product.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img
                        src={NoData}
                        alt="No Data"
                        style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }}
                      />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                product.map((combination) => (
                  <tr key={combination.id}>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f0f0f0',
                        fontSize: theme.typography.body2.fontSize,
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <img
                        src={`${BASE_URL}/media/${combination.image}?type=brand`}
                        alt={combination.image}
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          marginRight: '10px',
                          verticalAlign: 'middle',
                        }}
                      />
                      <span>{combination.variation}</span>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f0f0f0',
                        fontSize: theme.typography.body2.fontSize,
                        textAlign: 'center',
                      }}
                    >
                      {formatPrice(combination.price)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f0f0f0',
                        fontSize: theme.typography.body2.fontSize,
                        textAlign: 'center',
                      }}
                    >
                      {combination.stock}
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

VariationTable.propTypes = {
  product: PropTypes.array,
};

export default VariationTable;
