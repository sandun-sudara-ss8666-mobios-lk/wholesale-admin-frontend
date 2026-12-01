import {Box, Button, Grid, useTheme} from '@mui/material';
import {useForm} from 'react-hook-form';
import {showAlterToast} from '../../utils/swalHelper.js';
import MTextField from '../MarketTextField/MTextField';
import {apiPost} from '../../api/apiManager';
import {useEffect} from 'react';

function AddAttributes() {
  // React Hook Form control initialization
  const { control, handleSubmit, reset } = useForm();

  const theme = useTheme();

  // Handle form submission
  const onSubmit = async (data) => {
    try {
      await apiPost({
        path: '/attribute/create',
        requestBody: { name: data.attributeName },
      });

      localStorage.setItem('attributeCreated', 'true'); 
      window.location.reload(); 
    } catch {
      showAlterToast({
        icon: 'error',
        title: 'Failed to create attribute!',
      });
    }
  };

  const handleReset = () => {
    reset({
      attributeName: "",
    });
  };

  useEffect(() => {
    const attributeCreated = localStorage.getItem('attributeCreated');
    if (attributeCreated) {
      showAlterToast({
        icon: 'success',
        title: 'Attribute created successfully!',
      });
      localStorage.removeItem('attributeCreated'); 
    }
  }, []);

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          <Grid item xs={12}>
            <MTextField
              control={control}
              name="attributeName"
              label={
                <>
                  Attribute Name <span style={{ color: 'red' }}>*</span>
                </>
              }
              rules={{ required: 'Attribute Name is required' }}
            />
          </Grid>
        </Grid>

        {/* Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            sx={{
              marginRight: 2,
              width: '100px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            color="primary"
            sx={{
              width: '100px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            type="submit"
          >
            Submit
          </Button>
        </Box>
      </form>
    </Box>
  );
}

export default AddAttributes;
