import { Box, Grid, Button} from '@mui/material';
import PropTypes from 'prop-types';
import MTextField from '../MarketTextField/MTextField';
import MDescription from '../MarketDescription/MDescription';
import MDateField from '../MarketDateField/MDateField';
//import MSearchableDropdown from '../MarketDropDown/MSearchableDropdown';
import MDropDown from '../MarketDropDown/MDropDown';

function CustomerWalletBonusDetails({ control, handleSubmit ,formData}) {
  const onSubmit = (data) => {
    console.log('CustomerWalletBonusDetails Form Submitted:', data);
  };

  //const [categoryOptions, setCategoryOptions] = useState([]);

  const categoryOptions = [
    { value: 'one', label: 'Percentage(%)' },
    { value: 'two', label: 'Fixed Amount' },
  ];

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          <Grid item xs={12}>
            <MTextField
              control={control}
              name="Bonus_Title"
              label="Bonus Title"
              rules={{ required: 'Bonus Title is required' }}
              value={formData.Bonus_Title}
              required
              placeholder='Enter Bonus Title'
            />
          </Grid>
          <Grid item xs={12}>
            <MDescription
              name="description"
              control={control}
              value={formData.description}
              label="Description"
              placeholder='Enter Description'
            />
          </Grid>

          <Grid container item xs={12} flexDirection="row" spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <MDropDown
              control={control}
              label="Bonus Type"
              name="bonus_type"
              options={categoryOptions}
              placeholder="%  "
              fullWidth
              required
              //onChange={(value) => setSelectedCategory(value?.value || null)}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <MTextField
              control={control}
              name="bonus_amount" // Update the name to make it unique
              label="Bonus amount (%)"
              value={formData.bonus_amount}
              placeholder="0"
              required
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <MTextField
              control={control}
              name="minimum_add_amount" // Update the name to make it unique
              label="Minimum add amount ($)"
              placeholder="0"
              value={formData.minimum_add_amount}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <MTextField
              control={control}
              name="maximum_bonus" // Update the name to make it unique
              label="Maximum bonus ($)"
              placeholder="0"
              value={formData.maximum_bonus}
              required
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <MDateField
                control={control}
                value={formData.start_date}
                name="start_date" // Update the name to make it unique
                label="Start Date"
                fullWidth
               // error={!!errors.reviewDate}
                //helperText={errors.reviewDate ? errors.reviewDate.message : ''}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
          <MDateField
                control={control}
                value={formData.end_date}
                name="end_date" // Update the name to make it unique
                label="End Date"
                fullWidth
               // error={!!errors.reviewDate}
                //helperText={errors.reviewDate ? errors.reviewDate.message : ''}
            />
          </Grid>
        </Grid>

        </Grid>
                {/* Buttons */}
                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap', py: 2, px: { xs: 0, sm: 2 } }}>
          <Button
            variant="outlined"
            onClick={() => window.location.reload()}
            sx={{ minWidth: 100, textTransform: 'uppercase', fontWeight: 'bold' }}
          >
            Reset
          </Button>

          <Button
            type="submit"
            variant="contained"
            sx={{ minWidth: 100, textTransform: 'uppercase', fontWeight: 'bold' }}
          //  disabled={isSubmitting}
           // onClick={handleSubmit(handleSubmitData)}
          > Submit
            {/* {isSubmitting ? (
              <CircularProgress size={24} sx={{ color: 'white' }} />
            ) : (
              'Submit'
            )} */}
          </Button>
        </Box>
      </form>
    </Box>
  );
}

CustomerWalletBonusDetails.propTypes = {
  control: PropTypes.object.isRequired,
  handleSubmit: PropTypes.func.isRequired,
};

export default CustomerWalletBonusDetails;
