import { Box, Grid } from '@mui/material';
import { useForm } from 'react-hook-form';
import MTextField from '../MarketTextField/MTextField';

function AddProducts() {
  // React Hook Form control initialization
  const { control, handleSubmit } = useForm();

  // Handle form submission
  const onSubmit = (data) => {
    console.log(data); // Here you can handle the form submission logic
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          <Grid item xs={12}>
            <MTextField
              control={control}
              name="productName"
              label={ <> Product Name <span style={{ color: 'red' }}>*</span> </> }
              rules={{ required: 'Product Name is required' }}
            />
          </Grid>
          <Grid item xs={12}>
            <MTextField
              control={control}
              name="description"
              label= "Description"
              multiline={true} 
              rows={4}
            />
          </Grid>
        </Grid>
      </form>
    </Box>
  );
}

export default AddProducts;
