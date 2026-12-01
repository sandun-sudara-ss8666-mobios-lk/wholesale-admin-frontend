import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Box, CssBaseline, useMediaQuery, CircularProgress, useTheme } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { menuItems as initialMenuItems } from '../../config/menuItems';
import { createAppTheme } from '../../theme';
import { apiPost } from '../../api/apiManager';
import { useOrderUserId } from '../../hooks/useSpecialData';

export const Layout = ({ children }) => {
  const [menuItems, setMenuItems] = useState(initialMenuItems);
  const [open, setOpen] = useState(true); // Sidebar open state
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const customTheme = createAppTheme();
  const [loading, setLoading] = useState(true);

  const userId = useOrderUserId();

  useEffect(() => {
    const fetchOrderCounts = async () => {
      try {
        if (userId !== null) {
          const response = await apiPost({
            path: '/order/count',
            requestBody: {
              vendor_id: userId,
              user_id: '',
              shop_id: '',
            },
          });

          if (response.data.status === 200) {
            const counts = response.data.data.count;
            setMenuItems((prevMenuItems) =>
              prevMenuItems.map((item) => {
                if (item.id === 'orders') {
                  const updatedChildren = item.children.map((child) => {
                    switch (child.id) {
                      case 'all-orders':
                        return { ...child, count: counts.totalOrderCount };
                      case 'pending-orders':
                        return { ...child, count: counts.pendingCount };
                      case 'packaging-orders':
                        return { ...child, count: counts.packagingCount };
                      case 'out-of-delivery-orders':
                        return { ...child, count: counts.outOfDeliveryCount };
                      case 'failed-to-deliver-orders':
                        return { ...child, count: counts.failedToDeliverCount };
                      case 'returned-orders':
                        return { ...child, count: counts.returnCount };
                      case 'canceled-orders':
                        return { ...child, count: counts.canceledCount };
                      case 'delivered-orders':
                        return { ...child, count: counts.deliveredCount };
                      case 'completed-orders':
                        return { ...child, count: counts.completedCount };
                      default:
                        return child;
                    }
                  });
                  return { ...item, children: updatedChildren };
                }
                return item;
              })
            );
          } else {
            console.error('Failed to fetch order counts:', response.data.message);
          }
        }
      } catch (error) {
        console.error('Error fetching order counts:', error);
      }
    };

    if (userId !== null) {
      setLoading(false);
      fetchOrderCounts();
    }
    setOpen(!isMobile); // Adjust open state based on screen size
  }, [isMobile, userId]);

  // Function to toggle the sidebar
  const handleSidebarToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  // Show loading spinner until user data is loaded
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <ThemeProvider theme={customTheme}>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <CssBaseline />
        <Header onSidebarToggle={handleSidebarToggle} />
        <Sidebar open={open} items={menuItems} userRole="admin" />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            mt: 8,
            width: { sm: `calc(100% - ${open ? '270px' : '64px'})` },
            backgroundColor: customTheme.palette.background.default,
            transition: customTheme.transitions.create(['margin', 'width'], {
              easing: customTheme.transitions.easing.sharp,
              duration: customTheme.transitions.duration.leavingScreen,
            }),
          }}
        >
          {children}
        </Box>
      </Box>
    </ThemeProvider>
  );
};

Layout.propTypes = {
  children: PropTypes.node.isRequired,
};
