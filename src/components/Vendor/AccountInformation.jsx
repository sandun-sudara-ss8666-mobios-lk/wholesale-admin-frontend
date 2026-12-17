import {Box, Container, Typography} from '@mui/material';
import PropTypes from 'prop-types';
import MTextField from '../MarketTextField/MTextField';
import MPasswordField from '../MarketPasswordField/MPasswordField';

function AccountInformation({control, errors}) {
  const handleCopy = (event) => {
    event.preventDefault();
  };

  return (
    <Container
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        columnGap: 3,
        backgroundColor: 'white',
        boxShadow: 1,
        borderRadius: 2,
        padding: 3,
        minWidth: '100%',
      }}
    >
      <Typography sx={{ fontWeight: 600 }}>Account Information</Typography>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
          <MTextField
              name={"email"}
              control={control}
              required
              label="Email"
              placeholder="Enter your email"
              autoComplete="off"
              error={errors.email}
              InputProps={{
                  readOnly: true,
                  onFocus: (e) => {
                      e.target.readOnly = false;
                  },
              }}
          />

          <MPasswordField
              control={control}
              name="password"
              required
              label="Password"
              placeholder="Password minimum 8 characters"
              autoComplete="new-password"
              onCopy={handleCopy}
              error={errors.password}
          />

          <MPasswordField
              name={"confirmPassword"}
              control={control}
              required
              label="Confirm Password"
              placeholder="Confirm Password"
              autoComplete="new-password"
              onCopy={handleCopy}
              error={errors.confirmPassword}
          />
      </Box>
    </Container>
  );
}

AccountInformation.propTypes = {
  control: PropTypes.object.isRequired,
  errors: PropTypes.object.isRequired,
};

export default AccountInformation;
