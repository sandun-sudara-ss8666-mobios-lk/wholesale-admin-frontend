import { useState, useEffect, useCallback } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { ForumOutlined } from '@mui/icons-material';
import { apiPost } from '../../../api/apiManager';
import ChattingCustomers from '../../../components/HelpAndSupport/AdChattingCustomers';
import ChatBox from '../../../components/HelpAndSupport/AdChatBox';
import { useUserRole } from '../../../hooks/useUserData';

function AdInbox() {
  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [errorCustomers, setErrorCustomers] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [errorMessages, setErrorMessages] = useState(null);
  const [page, setPage] = useState(1); // Added state to track the current page
  const [customerPage, setCustomerPage] = useState(1);
  const [hasMoreCustomers, setHasMoreCustomers] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const userRole = useUserRole();

  const fetchCustomers = useCallback(async (page = 1, search = '') => {
    
    if (userRole !== 'Admin') return;

    try {
      const response = await apiPost({
        path: '/chats/admin-rooms',
        requestBody: { 
          page: page,
          name: search,
          limit: 10
        },
      });
    
      if (response.data.status === 200) {
        const newCustomers = response.data.data.data;
        
        // Filter customers with 'ADMIN' chat_type
        const filteredCustomers = newCustomers.filter(
          customer => customer.chat_type === 'ADMIN'
        );
        
        setCustomers(prev => page === 1 ? filteredCustomers : [...prev, ...filteredCustomers]);
        setHasMoreCustomers(filteredCustomers.length >= 10);
      }
    } catch (err) {
      setErrorCustomers(err.message);
    } finally {
      setLoadingCustomers(false);
    }
  }, [userRole]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCustomerPage(1);
    fetchCustomers(1, query);
  };

  const handleRefresh = () => {
    if (selectedCustomer) {
      setPage(1);
      fetchMessages(
        selectedCustomer.user.id,
        selectedCustomer.chat_type,
      );
    }
  };

  const handleLoadMoreCustomers = () => {
    if (!loadingCustomers && hasMoreCustomers) {
      const nextPage = customerPage + 1;
      setCustomerPage(nextPage);
      fetchCustomers(nextPage, searchQuery);
    }
  };

  useEffect(() => {
    if (selectedCustomer) {
      setCustomers(prevCustomers => 
        prevCustomers.map(customer => 
          customer.id === selectedCustomer.id  // Use chat room ID
            ? { ...customer, unread_msg_count: 0 } 
            : customer
        )
      );
    }
  }, [selectedCustomer]);

  useEffect(() => {
    if (userRole === 'Admin') {
      fetchCustomers(); // Fetch customers only after userId is available
    }
  }, [userRole, fetchCustomers]);

  const fetchMessages = useCallback(
    async (customerId, chatType, orderProductId, isPagination = false) => {
      setLoadingMessages(true);
      setErrorMessages(null);
  
      try {
        const requestBody = {
          userId: customerId,
          chatType: chatType,
          senderType: 'USER',
          page,
          limit: 10,
          ...(chatType === 'PRODUCT' && { orderProductId: orderProductId })
        };
        
        const response = await apiPost({
          path: '/chats/messages',
          requestBody
        });        

        if (response.data.status === 200 && Array.isArray(response.data.data.data)) {
          const newMessages = response.data.data.data.sort(
            (a, b) => new Date(a.created_datetime) - new Date(b.created_datetime)
          );

          setMessages((prevMessages) => {
            if (isPagination) {
              // Prepend new messages to the existing list when paginating
              return [...newMessages, ...prevMessages];
            }
            return newMessages;
          });

          // Mark messages as read (only for the initial fetch, not pagination)
          if (!isPagination) {
            await apiPost({
              path: '/chats/read',
              requestBody: { userId: customerId, viewerType: 'USER' },
            });
            setCustomers(prevCustomers =>
              prevCustomers.map(customer => 
                customer.user.id === customerId &&
                customer.chat_type === chatType &&
                (chatType !== 'PRODUCT' || customer.orderProduct?.id === orderProductId)
                  ? { ...customer, unread_msg_count: 0 }
                  : customer
              )
            );
          }
        } else {
          setErrorMessages('Failed to fetch messages.');
        }
      } catch (err) {
        setErrorMessages(err.message || 'An error occurred while fetching messages.');
      } finally {
        setLoadingMessages(false);
      }
    },
    [page]
  );

  const handleLoadMoreMessages = async () => {
    if (!selectedCustomer) return;
  
    setPage((prevPage) => prevPage + 1);
    await fetchMessages(
      selectedCustomer.user.id,
      selectedCustomer.chat_type,
      selectedCustomer.chat_type === 'PRODUCT' ? selectedCustomer.orderProduct?.id : undefined,
      true // isPagination
    );
  };

  const handleCustomerClick = (customer) => {
    setSelectedCustomer(customer);
    setPage(1);
    
    // Pass parameters directly from clicked customer
    fetchMessages(
      customer.user.id,
      customer.chat_type,
      customer.chat_type === 'PRODUCT' ? customer.orderProduct?.id : undefined
    );
  };  

  const handleNewMessage = (newMessage) => {
    setMessages((prevMessages) => {
      const updatedMessages = [...prevMessages, newMessage]; // Append the new message
      return updatedMessages.sort((a, b) => new Date(a.created_datetime) - new Date(b.created_datetime)); // Ensure correct order
    });
  };

  if (userRole !== 'Admin') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (errorCustomers) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)', p: 2 }}>
        <Typography color="error">{errorCustomers}</Typography>
      </Box>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <ForumOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Chatting List
        </Typography>
      </Box>

      {/* Grid Layout */}
      <Grid container spacing={2} style={{ height: '100%' }}>
        {/* Customer List */}
        <Grid item xs={12} md={4} style={{ display: 'flex', flexDirection: 'column' }}>
        <ChattingCustomers
          customers={customers}
          loading={loadingCustomers}
          error={errorCustomers}
          onSearch={handleSearch}
          onCustomerClick={handleCustomerClick}
          onLoadMore={handleLoadMoreCustomers}
          hasMore={hasMoreCustomers}
        />
        </Grid>

        {/* Chat Box */}
        <Grid item xs={12} md={8} style={{ display: 'flex', flexDirection: 'column' }}>
          <ChatBox
            selectedCustomer={selectedCustomer}
            messages={messages}
            loading={loadingMessages}
            error={errorMessages}
            onMessageSent={handleNewMessage}
            onRefresh={handleRefresh}
            onLoadMore={handleLoadMoreMessages}
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default AdInbox;
