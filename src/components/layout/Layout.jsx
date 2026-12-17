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

function updateOrderCounts(items, counts) {
  return items.map((item) => {
    const field = item.countField;
    if (field) return { ...item, count: counts[field] ?? 0 };
    if (item.children) return { ...item, children: updateOrderCounts(item.children, counts) };
    return item;
  });
}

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
            setMenuItems((previous) => updateOrderCounts(previous, counts));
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
    window.addEventListener('order-status-changed', fetchOrderCounts);
    setOpen(!isMobile);
    return () => window.removeEventListener('order-status-changed', fetchOrderCounts); // Adjust open state based on screen size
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
      <Box sx={{ display: 'flex', height: '100dvh', overflow: 'hidden', bgcolor: customTheme.palette.custom.sidebar.background }}>
        <CssBaseline />
        <Header onSidebarToggle={handleSidebarToggle} />
        <Sidebar open={open} items={menuItems} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            mt: { xs: 7, sm: 8 },
            borderTopLeftRadius: { xs: 0, sm: 3 },
            // minWidth: 0 stops wide children (tables, forms) from stretching <main> past the viewport,
            // which made mobile browsers zoom the whole page out.
            minWidth: 0,
            maxWidth: '100%',
            overflowX: 'auto',
            width: { xs: '100%', sm: `calc(100% - ${open ? '270px' : '64px'})` },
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
