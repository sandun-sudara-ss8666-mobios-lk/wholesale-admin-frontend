import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  TextField,
  IconButton,
  Avatar,
  Divider,
  Chip,
  useTheme,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SendIcon from '@mui/icons-material/Send';
import PropTypes from 'prop-types';
import { apiPost } from '../../api/apiManager';
import { useOrderUserId } from '../../hooks/useSpecialData';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function AdChatBox({ selectedCustomer, messages, loading, error, onMessageSent, onLoadMore, onRefresh }) {
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessageId, setSendingMessageId] = useState(null);
  const [messageStatus, setMessageStatus] = useState({});
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const userId = useOrderUserId();
  const listRef = useRef(null);

  const theme = useTheme();

  useEffect(() => {
      if (userId !== null) {
        setIsLoadingUserId(false);
      }
    }, [userId]);

    useEffect(() => {
      if (selectedCustomer) {
        handleRefresh(); // Auto-refresh when customer changes
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCustomer?.id]);

  // Add refresh handler
  const handleRefresh = () => {
    if (onRefresh) onRefresh();
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedCustomer) return;
  
    const tempId = Date.now();
    setSendingMessageId(tempId);
    setMessageStatus((prev) => ({ ...prev, [tempId]: 'sending' }));
  
    try {
      const response = await apiPost({
        path: '/chats/send',
        requestBody: {
          userId: selectedCustomer.user.id,
          senderType: 'ADMIN',
          chatType: selectedCustomer.chat_type, // Directly use current chat_type
          message: newMessage,
        },
      });

      if (response.data.status === 201) {
        setMessageStatus((prev) => ({ ...prev, [tempId]: 'sent' }));
        onMessageSent({
          id: tempId,
          message: newMessage,
          created_datetime: new Date(new Date().setHours(new Date().getHours())).toISOString(),
          sender_type: 'ADMIN',
        });
        setNewMessage('');
        setTimeout(() => {
          if (listRef.current) {
            listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
          }
        }, 100); // Delay ensures the DOM updates
      } else {
        setMessageStatus((prev) => ({ ...prev, [tempId]: 'failed' }));
      }
    } catch (err) {
      setMessageStatus((prev) => ({ ...prev, [tempId]: 'failed' }));
      console.error(err);
    } finally {
      setSendingMessageId(null);
    }
  };

  const handleScroll = async () => {
    if (!listRef.current || isFetchingMore || loading) return;

    const { scrollTop } = listRef.current;

    // If the user scrolls to the top, load more messages
    if (scrollTop === 0 && onLoadMore) {
      setIsFetchingMore(true);
      await onLoadMore(); // Trigger the callback to load more messages
      setIsFetchingMore(false);
    }
  };

  const formatTime = (dateString) => {
    const adjustedDate = new Date(dateString);
    adjustedDate.setHours(adjustedDate.getHours());
    return adjustedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });

  const groupMessagesByDate = (messages) => {
    const grouped = {};
    messages.forEach((message) => {
      const date = new Date(message.created_datetime).toDateString();
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(message);
    });
    return grouped;
  };

  const groupedMessages = groupMessagesByDate(messages);

  if (isLoadingUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        backgroundColor: 'background.paper',
        boxShadow: 2,
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        height: { xs: '65vh', md: '79vh' },
        minHeight: { xs: 380, md: 0 },
        overflow: 'hidden',
      }}
    >
      {!selectedCustomer && (
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'text.secondary',
            opacity: 0.5,
            px: 2,
            textAlign: 'center',
          }}
        >
          <img
            src="https://cdn3d.iconscout.com/3d/premium/thumb/no-chat-3d-icon-download-in-png-blend-fbx-gltf-file-formats--messaging-message-communication-alert-empty-states-pack-seo-web-icons-8102460.png?f=webp"
            alt="No chat selected"
            style={{ width: '185px', maxWidth: '100%', height: 'auto', marginBottom: '16px' }}
          />
          <Typography variant="h6">Select a chat to view the conversation</Typography>
        </Box>
      )}

      {selectedCustomer && (
        <>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              padding: 2,
              backgroundColor: theme.palette.primary.light,
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
            }}
          >
            <Avatar
              src={`${BASE_URL}/media/${selectedCustomer.user.image}?type=profile`}
              alt={selectedCustomer.user.name}
              sx={{
                width: 56,
                height: 56,
                marginRight: 2,
                boxShadow: theme.shadows[2],
              }}
            />
            <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="h6"
              color="primary.contrastText"
              sx={{ fontWeight: 'bold', overflowWrap: 'anywhere' }}
            >
              {selectedCustomer.chat_type === 'PRODUCT'
                ? `${selectedCustomer.user.f_name} ${selectedCustomer.user.l_name} (${selectedCustomer.orderProduct.product.name}${selectedCustomer.orderProduct.productAttributeCombination ? ` - ${selectedCustomer.orderProduct.productAttributeCombination.variation}` : ''})`
                : `${selectedCustomer.user.f_name} ${selectedCustomer.user.l_name}`}
            </Typography>
              <Typography variant="caption" color="background.default">
                +94{selectedCustomer.user.phone}
              </Typography>
              <Typography
                variant="caption"
                color="background.default"
                sx={{ display: 'block', marginTop: -0.5, overflowWrap: 'anywhere' }}
              >
                {selectedCustomer.user.email}
              </Typography>
            </Box>
            <IconButton
              onClick={handleRefresh}
              disabled={loading}
              sx={{ marginLeft: 'auto', color: 'background.default' }}
            >
              <RefreshIcon />
            </IconButton>
          </Box>

          <Divider />

          {error && (
            <Typography color="error" sx={{ margin: 2, textAlign: 'center' }}>
              {error}
            </Typography>
          )}

          {loading ? (
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <>
              <List
                ref={listRef}
                onScroll={handleScroll} // Trigger handleScroll on scroll
                sx={{
                  flexGrow: 1,
                  overflowY: 'auto',
                  padding: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                }}
              >
                {isFetchingMore && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', padding: 1 }}>
                    <CircularProgress size={20} />
                  </Box>
                )}
                {Object.entries(groupedMessages).map(([date, messagesForDate]) => (
                  <Box key={date}>
                    <Chip
                      label={formatDate(messagesForDate[0].created_datetime)}
                      sx={{
                        width: 'fit-content',
                        paddingTop: 0.7,
                        margin: '0 auto',
                        display: 'block',
                        marginBottom: 2,
                        color: 'text.secondary',
                      }}
                    />
                    {messagesForDate.map((message) => (
                      <ListItem
                        key={message.id}
                        sx={{
                          justifyContent:
                            message.sender_type === 'USER' ? 'flex-start' : 'flex-end',
                          padding: 0,
                        }}
                      >
                        {message.sender_type === 'USER' && (
                          <Avatar
                            src={`${BASE_URL}/media/${selectedCustomer.user.image}?type=profile`}
                            alt={selectedCustomer.user.name}
                            sx={{
                              width: 32,
                              height: 32,
                              marginRight: 1,
                            }}
                          />
                        )}
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems:
                              message.sender_type === 'USER' ? 'flex-start' : 'flex-end',
                            maxWidth: { xs: '85%', sm: '75%' },
                            minWidth: 0,
                          }}
                        >
                          <ListItemText
                            primary={message.message}
                            secondary={formatTime(message.created_datetime)}
                            sx={{
                              backgroundColor:
                                message.sender_type === 'USER'
                                  ? theme.palette.action.hover
                                  : theme.palette.custom.card.setbg,
                              color: 'text.primary',
                              borderRadius: 2,
                              padding: 1.5,
                              boxShadow: theme.shadows[1],
                              overflowWrap: 'anywhere',
                              '& .MuiTypography-body2': {
                                fontSize: '0.7rem',
                              },
                            }}
                          />

                          {message.sender_type === 'VENDOR' && (
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                marginTop: 0.5,
                                gap: 0.5,
                              }}
                            >
                              {messageStatus[message.id] === 'sending' && (
                                <Typography variant="caption" color="text.secondary">
                                  sending...
                                </Typography>
                              )}
                              {messageStatus[message.id] === 'failed' && (
                                <Typography variant="caption" color="error">
                                  failed
                                </Typography>
                              )}
                            </Box>
                          )}
                        </Box>
                      </ListItem>
                    ))}
                  </Box>
                ))}
              </List>

              <Divider />

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: 2,
                  paddingRight: 1,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault(); // Prevent newline
                      handleSendMessage();
                    }
                  }}
                  disabled={sendingMessageId !== null}
                  sx={{
                    '.MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      color: 'black',
                      height: '36px',
                      marginRight: '5px',
                      fontSize: '0.875rem',
                    },
                  }}
                />
                <IconButton
                  color="primary"
                  onClick={handleSendMessage}
                  disabled={sendingMessageId !== null || !newMessage.trim()}
                >
                  <SendIcon />
                </IconButton>
              </Box>
            </>
          )}
        </>
      )}
    </Box>
  );
}

AdChatBox.propTypes = {
  selectedCustomer: PropTypes.object,
  messages: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      message: PropTypes.string.isRequired,
      created_datetime: PropTypes.string.isRequired,
      sender_type: PropTypes.string.isRequired,
    })
  ).isRequired,
  loading: PropTypes.bool,
  error: PropTypes.string,
  onMessageSent: PropTypes.func.isRequired,
  onLoadMore: PropTypes.func,
  onRefresh: PropTypes.func,
};

export default AdChatBox;
