import { Box, Typography, List, ListItem, Avatar, ListItemText, CircularProgress, Tabs, Tab } from '@mui/material';
import MSearchField from '../MarketSearchField/MSearchField';
import PropTypes from 'prop-types';
import { useState } from 'react';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function ChattingCustomers({
  customers,
  loading,
  error,
  onCustomerClick,
  onSearch,
  onLoadMore,
  hasMore,
  selectedTab,
  setSelectedTab
}) {
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  const handleCustomerClick = (customer) => {
    setSelectedCustomerId(customer.id);
    onCustomerClick(customer);
  };

  const handleScroll = (e) => {
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight * 1.2 && !loading && hasMore) {
      onLoadMore();
    }
  };

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  return (
    <Box sx={{
      height: { xs: '46vh', md: '79vh' },
      minHeight: { xs: 300, md: 0 },
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      backgroundColor: 'background.paper',
      boxShadow: 1,
      borderRadius: 2,
      padding: 2,
      paddingTop: 1,
    }}>
      <Tabs value={selectedTab} onChange={handleTabChange} variant="fullWidth" sx={{ marginBottom: 2.5 }}>
        <Tab label="General" value="GENERAL" />
        <Tab label="Product" value="PRODUCT" />
      </Tabs>

      <MSearchField
        placeholder="Search by name"
        onChange={(e) => onSearch(e.target.value)}
        fullWidth
      />

      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          mt: 1,
          '&::-webkit-scrollbar': {
            width: '6px',
            height: '6px',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#888',
            borderRadius: '3px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: '#555',
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: 'transparent',
          },
          scrollbarWidth: 'thin',
        }}
        onScroll={handleScroll}
      >
        {error && (
          <Typography color="error" sx={{ marginBottom: 2 }}>
            {error}
          </Typography>
        )}

        <List>
          {customers.map((customer) => (
            <ListItem
              key={customer.id}
              sx={{
                width: '98.5%',
                marginBottom: 1,
                cursor: 'pointer',
                borderRadius: 2,
                backgroundColor: selectedCustomerId === customer.id ? '#EDE7F3' : 'transparent',
                transition: 'background-color 0.3s',
                '&:hover': {
                  backgroundColor: '#f4f0f7',
                },
              }}
              onClick={() => handleCustomerClick(customer)}
            >
              <Avatar
                src={`${BASE_URL}/media/${customer.user.image}?type=profile`}
                alt={customer.user.name}
              />
              <ListItemText
                primary={
                  <>
                    {[customer.user.f_name, customer.user.l_name].filter(Boolean).join(' ').trim() || customer.user.name || customer.user.email || 'Customer'}
                    {customer.chat_type === 'PRODUCT' && <span style={{ color: 'rgba(227, 14, 82, 0.6)' }}> (product)</span>}
                    {customer.unread_msg_count > 0 && (
                      <span style={{
                        backgroundColor: '#f44336',
                        color: 'white',
                        borderRadius: '12px',
                        padding: '1px 6px',
                        fontSize: '12px',
                        marginLeft: '10px',
                      }}>
                        {customer.unread_msg_count}
                      </span>
                    )}
                  </>
                }
                secondary={
                  customer.chat_type === 'PRODUCT'
                    ? customer.orderProduct.productAttributeCombination
                      ? `${customer.orderProduct.product.name} - ${customer.orderProduct.productAttributeCombination.variation}`
                      : customer.orderProduct.product.name
                    : customer.user.email
                }
                sx={{
                  marginLeft: 2,
                  minWidth: 0,
                  '& .MuiListItemText-primary, & .MuiListItemText-secondary': {
                    overflowWrap: 'anywhere',
                  },
                }}
              />
            </ListItem>
          ))}
        </List>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}
      </Box>
    </Box>
  );
}

ChattingCustomers.propTypes = {
  customers: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      user: PropTypes.shape({
        image: PropTypes.string,
        name: PropTypes.string,
        f_name: PropTypes.string,
        l_name: PropTypes.string,
        email: PropTypes.string,
      }).isRequired,
    })
  ).isRequired,
  loading: PropTypes.bool,
  error: PropTypes.string,
  onCustomerClick: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
  onLoadMore: PropTypes.func.isRequired,
  hasMore: PropTypes.bool,
  selectedTab: PropTypes.string.isRequired,
  setSelectedTab: PropTypes.func.isRequired,
};

export default ChattingCustomers;
