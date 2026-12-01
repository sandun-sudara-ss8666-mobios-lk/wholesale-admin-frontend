import { Box, Paper, Typography, Avatar } from '@mui/material';
import PropTypes from 'prop-types';

const TopItem = ({ title, subtitle, imageSrc, amount }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
      {imageSrc && (
        <Avatar src={imageSrc} alt={title} sx={{ width: 40, height: 40 }} />
      )}
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2" fontWeight={600}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {amount && (
        <Typography variant="subtitle2" fontWeight={600}>
          {amount}
        </Typography>
      )}
    </Box>
  );
};


const TopSection = ({ title, items }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
        {title}
      </Typography>
      {items.map((item, index) => (
        <TopItem key={index} {...item} />
      ))}
    </Paper>
  );
};

TopItem.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  imageSrc: PropTypes.string,
  amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

TopSection.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      subtitle: PropTypes.string,
      imageSrc: PropTypes.string,
      amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    })
  )
};

export { TopSection };
