import { useState, useEffect, useCallback } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { ForumOutlined } from '@mui/icons-material';
import { apiPost } from '../../../api/apiManager';
import ChattingCustomers from '../../../components/HelpAndSupport/ChattingCustomers';
import ChatBox from '../../../components/HelpAndSupport/ChatBox';
import { useOrderUserId } from '../../../hooks/useSpecialData';

function Inbox() {
  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [errorCustomers, setErrorCustomers] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [errorMessages, setErrorMessages] = useState(null);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const [page, setPage] = useState(1);
  const userId = useOrderUserId();
  const [customerPage, setCustomerPage] = useState(1);
  const [hasMoreCustomers, setHasMoreCustomers] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState('GENERAL'); // State for selected tab

  useEffect(() => {
    if (userId !== null) {
      setIsLoadingUserId(false);
    }
  }, [userId]);

  const fetchCustomers = useCallback(async (page = 1, search = '', chatType = 'GENERAL') => {
    if (!userId) return;
    setLoadingCustomers(true);

    try {
      const response = await apiPost({
        path: '/chats/vendor-rooms',
        requestBody: {
          vendorId: userId,
          page: page,
          name: search,
          limit: 10,
          chatType: chatType, // Pass chatType based on selected tab
        },
      });

      if (response.data.status === 200) {
        const newCustomers = response.data.data.data;

        // Filter customers with 'GENERAL' or 'PRODUCT' chat_type
        const filteredCustomers = newCustomers.filter(
          customer => customer.chat_type === chatType
        );

        setCustomers(prev => page === 1 ? filteredCustomers : [...prev, ...filteredCustomers]);
        setHasMoreCustomers(filteredCustomers.length >= 10);
      }
    } catch (err) {
      setErrorCustomers(err.message);
    } finally {
      setLoadingCustomers(false);
    }
  }, [userId]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCustomerPage(1);
    fetchCustomers(1, query, selectedTab);
  };

  const handleRefresh = () => {
    if (selectedCustomer) {
      setPage(1);
      fetchMessages(
        selectedCustomer.user.id,
        selectedCustomer.chat_type,
        selectedCustomer.chat_type === 'PRODUCT' ? selectedCustomer.orderProduct?.id : undefined
      );
    }
  };

  const handleLoadMoreCustomers = () => {
    if (!loadingCustomers && hasMoreCustomers) {
      const nextPage = customerPage + 1;
      setCustomerPage(nextPage);
      fetchCustomers(nextPage, searchQuery, selectedTab);
    }
  };

  useEffect(() => {
    if (selectedCustomer) {
      setCustomers(prevCustomers =>
        prevCustomers.map(customer =>
          customer.id === selectedCustomer.id
            ? { ...customer, unread_msg_count: 0 }
            : customer
        )
      );
    }
  }, [selectedCustomer]);

  const fetchMessages = useCallback(
    async (customerId, chatType, orderProductId, isPagination = false) => {
      if (!userId) return;
      setLoadingMessages(true);
      setErrorMessages(null);

      try {
        const requestBody = {
          userId: customerId,
          vendorId: userId,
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
              return [...newMessages, ...prevMessages];
            }
            return newMessages;
          });

          if (!isPagination) {
            await apiPost({
              path: '/chats/read',
              requestBody: { userId: customerId, vendorId: userId, viewerType: 'USER' },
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
    [userId, page]
  );

  const handleLoadMoreMessages = async () => {
    if (!selectedCustomer) return;

    setPage((prevPage) => prevPage + 1);
    await fetchMessages(
      selectedCustomer.user.id,
      selectedCustomer.chat_type,
      selectedCustomer.chat_type === 'PRODUCT' ? selectedCustomer.orderProduct?.id : undefined,
      true
    );
  };

  useEffect(() => {
    if (userId) {
      fetchCustomers(1, '', selectedTab); // Fetch customers based on selected tab
    }
  }, [userId, selectedTab, fetchCustomers]);

  const handleCustomerClick = (customer) => {
    setSelectedCustomer(customer);
    setPage(1);

    fetchMessages(
      customer.user.id,
      customer.chat_type,
      customer.chat_type === 'PRODUCT' ? customer.orderProduct?.id : undefined
    );
  };

  const handleNewMessage = (newMessage) => {
    setMessages((prevMessages) => {
      const updatedMessages = [...prevMessages, newMessage];
      return updatedMessages.sort((a, b) => new Date(a.created_datetime) - new Date(b.created_datetime));
    });
  };

  if (isLoadingUserId) {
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
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <ForumOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Chatting List
        </Typography>
      </Box>

      <Grid container spacing={2} style={{ height: '100%' }}>
        <Grid item xs={12} md={4} style={{ display: 'flex', flexDirection: 'column' }}>
          <ChattingCustomers
            customers={customers}
            loading={loadingCustomers}
            error={errorCustomers}
            onSearch={handleSearch}
            onCustomerClick={handleCustomerClick}
            onLoadMore={handleLoadMoreCustomers}
            hasMore={hasMoreCustomers}
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
          />
        </Grid>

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

export default Inbox;
