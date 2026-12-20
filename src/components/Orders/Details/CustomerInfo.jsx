import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  Grid,
  Avatar,
  Chip,
  useTheme,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  PersonOutlined,
  PhoneOutlined,
  EmailOutlined,
  BadgeOutlined,
} from '@mui/icons-material';

function CustomerInfo({ customerData }) {
  const theme = useTheme();

  const isGuest =
    customerData.isGuest ||
    customerData.userType === 'GUEST' ||
    customerData.checkoutType === 'GUEST';

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const displayName = customerData.name?.trim() || (isGuest ? 'Guest Customer' : 'Customer');

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: { xs: 2, sm: 2.5 },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header with User Type Chip */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          marginBottom: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PersonOutlined color="primary" sx={{ fontSize: 22 }} />
          <Typography
            variant="h6"
            color={theme.palette.text.primary}
            sx={{ fontWeight: 600 }}
          >
            Customer Information
          </Typography>
        </Box>

        <Chip
          size="small"
          icon={<BadgeOutlined fontSize="small" />}
          label={isGuest ? 'Guest User' : 'Registered Customer'}
          color={isGuest ? 'default' : 'primary'}
          sx={{
            fontWeight: 600,
            fontSize: '0.72rem',
            backgroundColor: isGuest
              ? theme.palette.mode === 'dark'
                ? '#334155'
                : '#f1f5f9'
              : undefined,
            color: isGuest
              ? theme.palette.mode === 'dark'
                ? '#cbd5e1'
                : '#475569'
              : undefined,
          }}
        />
      </Box>

      <Grid container spacing={2} alignItems="center">
        {/* Customer Avatar / Fallback */}
        <Grid item xs="auto" sm={2.5}>
          {customerData.image ? (
            <Avatar
              src={customerData.image}
              alt={displayName}
              sx={{
                width: 72,
                height: 72,
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
              }}
            />
          ) : (
            <Avatar
              sx={{
                width: 72,
                height: 72,
                borderRadius: 2,
                bgcolor: isGuest
                  ? theme.palette.secondary?.main || '#64748b'
                  : theme.palette.primary.main,
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '1.4rem',
                boxShadow: 1,
              }}
            >
              {getInitials(displayName)}
            </Avatar>
          )}
        </Grid>

        {/* Customer Details */}
        <Grid item xs sm={6.5} sx={{ minWidth: 0 }}>
          <Stack spacing={0.6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
              <Typography
                variant="subtitle1"
                color={theme.palette.text.primary}
                sx={{ fontWeight: 600, lineHeight: 1.2 }}
              >
                {displayName}
              </Typography>
              {customerData.userId && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontFamily: 'monospace',
                    backgroundColor: theme.palette.action.hover,
                    px: 0.6,
                    py: 0.1,
                    borderRadius: 0.5,
                  }}
                >
                  ID: #{customerData.userId}
                </Typography>
              )}
            </Box>

            {customerData.phone && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                <PhoneOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography
                  component="a"
                  href={`tel:${customerData.phone}`}
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    textDecoration: 'none',
                    '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                  }}
                >
                  {customerData.phone}
                </Typography>
              </Box>
            )}

            {customerData.email && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, minWidth: 0 }}>
                <EmailOutlined sx={{ fontSize: 16, color: 'text.secondary', flexShrink: 0 }} />
                <Tooltip title={customerData.email}>
                  <Typography
                    component="a"
                    href={`mailto:${customerData.email}`}
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      textDecoration: 'none',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: { xs: '100%', sm: 190 },
                      '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                    }}
                  >
                    {customerData.email}
                  </Typography>
                </Tooltip>
              </Box>
            )}
          </Stack>
        </Grid>

        {/* Orders Count Stat */}
        <Grid item xs={12} sm={3} container direction="column" alignItems="center" justifyContent="center">
          <Box
            sx={{
              textAlign: 'center',
              p: 1,
              borderRadius: 1.5,
              backgroundColor: theme.palette.action.hover,
              width: '100%',
            }}
          >
            <Typography
              variant="h5"
              color={theme.palette.primary.main}
              sx={{ fontWeight: 700, lineHeight: 1 }}
            >
              {customerData.ordersCount ?? 1}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600, display: 'block', mt: 0.4 }}
            >
              {(customerData.ordersCount === 1) ? 'Order' : 'Orders'}
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

CustomerInfo.propTypes = {
  customerData: PropTypes.shape({
    image: PropTypes.string,
    name: PropTypes.string,
    phone: PropTypes.string,
    email: PropTypes.string,
    ordersCount: PropTypes.number,
    userType: PropTypes.string,
    isGuest: PropTypes.bool,
    checkoutType: PropTypes.string,
    userId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
};

export default CustomerInfo;
