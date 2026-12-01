import { useFieldArray, Controller } from 'react-hook-form';
import PropTypes from 'prop-types';
import { Box, Typography, Button, Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, useTheme } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import MTextField from '../../MarketTextField/MTextField';
import { useEffect } from 'react';

function ProductSpecification({ control, productDetails, id }) {
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'specifications',
  });

  // Derived state from fields array
  const showTable = fields.length > 0;
  const showButton = !showTable;
  const theme = useTheme();

  useEffect(() => {
    if (id !== undefined) { // Edit mode
      if (productDetails?.specifications?.length > 0) {
        // Map API data to form format
        const specs = productDetails.specifications.map(spec => ({
          specification: spec.name || '',
          details: spec.value || '',
        }));
        replace(specs);
      } else {
        // Clear fields if no specifications exist
        replace([]);
      }
    }
  }, [productDetails, id, replace]);

  const handleAddFields = () => {
    append({ specification: '', details: '' });
  };

  const handleAddRow = () => {
    append({ specification: '', details: '' });
  };


  return (
    <Box sx={{ backgroundColor: 'white',border:`1px solid ${theme.palette.primary.main}`, boxShadow: 3, borderRadius: 3, padding: 3 }}>
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 3 }}>
        Product Specification
      </Typography>

      {showButton && (
        <Grid container justifyContent="flex-end">
          <Button
            variant="contained"
            color="primary"
            onClick={handleAddFields}
            sx={{ borderRadius: 2 }}
          >
            Add Fields
          </Button>
        </Grid>
      )}

      {showTable && (
        <>
          <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 2, marginBottom: 3 }}>
            <Table>
              <TableHead sx={{ backgroundColor: 'primary.light' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', color: 'white', paddingX: 2 }}>Specification</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: 'white', paddingX: 2 }}>Details</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: 'white', paddingX: 2 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fields.map((field, index) => (
                  <TableRow key={field.id} sx={{ '&:nth-of-type(odd)': { backgroundColor: 'action.hover' } }}>
                    <TableCell sx={{ paddingY: 1, paddingX: 2 }}>
                      <Controller
                        name={`specifications.${index}.specification`}
                        control={control}
                        render={({ field }) => (
                          <MTextField {...field} fullWidth variant="outlined" multiline />
                        )}
                      />
                    </TableCell>
                    <TableCell sx={{ paddingY: 1, paddingX: 2 }}>
                      <Controller
                        name={`specifications.${index}.details`}
                        control={control}
                        render={({ field }) => (
                          <MTextField {...field} fullWidth variant="outlined" multiline />
                        )}
                      />
                    </TableCell>
                    <TableCell sx={{ paddingY: 1, paddingX: 2 }}>
                      <IconButton color="secondary" onClick={() => remove(index)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Grid container justifyContent="flex-end">
            <Button
              variant="contained"
              color="primary"
              onClick={handleAddRow}
              sx={{ borderRadius: 2 }}
            >
              Add Row
            </Button>
          </Grid>
        </>
      )}
    </Box>
  );
}

ProductSpecification.propTypes = {
  control: PropTypes.object.isRequired,
  productDetails: PropTypes.shape({
    specifications: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string,
        value: PropTypes.string,
      })
    ),
  }),
  id: PropTypes.string,
};

ProductSpecification.defaultProps = {
  productDetails: { specifications: [] },
};

export default ProductSpecification;