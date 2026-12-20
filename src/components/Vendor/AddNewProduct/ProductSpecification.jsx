import { useFieldArray, Controller } from 'react-hook-form';
import PropTypes from 'prop-types';
import { Box, Typography, Button, Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, useTheme } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import MTextField from '../../MarketTextField/MTextField';
import { useEffect } from 'react';

function ProductSpecification({ control, productDetails, id, masterLayout = false }) {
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

  if (masterLayout) {
    return (
      <Stack spacing={1.5}>
        {fields.length > 0 ? (
          <Stack spacing={1.25}>
            <Grid container spacing={1.5} sx={{ px: 0.5, display: { xs: 'none', sm: 'flex' } }}>
              <Grid item xs={5}>
                <Typography variant="caption" fontWeight={700} color="#64748B" textTransform="uppercase">
                  Specification
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" fontWeight={700} color="#64748B" textTransform="uppercase">
                  Details
                </Typography>
              </Grid>
            </Grid>

            {fields.map((field, index) => (
              <Grid container spacing={1.25} alignItems="center" key={field.id}>
                <Grid item xs={12} sm={5}>
                  <Controller
                    name={`specifications.${index}.specification`}
                    control={control}
                    render={({ field: inputField }) => (
                      <MTextField
                        {...inputField}
                        fullWidth
                        variant="outlined"
                        placeholder="e.g. Brand, Material"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={10} sm={6}>
                  <Controller
                    name={`specifications.${index}.details`}
                    control={control}
                    render={({ field: inputField }) => (
                      <MTextField
                        {...inputField}
                        fullWidth
                        variant="outlined"
                        placeholder="e.g. SoundMax, Bluetooth 5.3"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={2} sm={1} sx={{ display: 'flex', justifyContent: 'center' }}>
                  <IconButton
                    size="small"
                    aria-label="Remove specification"
                    onClick={() => remove(index)}
                    sx={{
                      minWidth: { xs: 36, sm: 'auto' },
                      minHeight: { xs: 36, sm: 'auto' },
                      color: '#64748B',
                      '&:hover': { color: '#DC2626', bgcolor: '#FEF2F2' },
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Grid>
              </Grid>
            ))}
          </Stack>
        ) : (
          <Typography variant="body2" color="#64748B">
            Add technical specs such as brand, connectivity, battery life, or dimensions.
          </Typography>
        )}

        <Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<AddIcon />}
            onClick={handleAddRow}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 1.5,
              borderColor: '#CBD5E1',
              color: '#0F172A',
              '&:hover': { borderColor: '#0284C7', color: '#0284C7', bgcolor: '#F0F9FF' },
            }}
          >
            Add Specification
          </Button>
        </Box>
      </Stack>
    );
  }


  return (
    <Box sx={{ backgroundColor: 'white', border: `1px solid ${theme.palette.primary.main}`, boxShadow: 3, borderRadius: 3, padding: { xs: 2, sm: 3 } }}>
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: { xs: 2, sm: 3 } }}>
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
          <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 2, marginBottom: 3, overflowX: 'auto' }}>
            <Table sx={{ minWidth: 480 }}>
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
  masterLayout: PropTypes.bool,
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