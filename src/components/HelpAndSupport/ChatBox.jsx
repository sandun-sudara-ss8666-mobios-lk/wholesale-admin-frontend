import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  List,
  ListItem,
  TextField,
  IconButton,
  Avatar,
  Divider,
  Chip,
  useTheme,
  Dialog,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloseIcon from '@mui/icons-material/Close';
import PropTypes from 'prop-types';
import { apiPost } from '../../api/apiManager';
import { useOrderUserId, useMediaUserId } from '../../hooks/useSpecialData';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function ChatBox({ selectedCustomer, messages, loading, error, onMessageSent, onLoadMore, onRefresh }) {
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessageId, setSendingMessageId] = useState(null);
  const [messageStatus, setMessageStatus] = useState({});
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageName, setImageName] = useState(null);
  const userId = useOrderUserId();
  const [isLoadingmediaUserId, setIsLoadingmediaUserId] = useState(true);
  const mediaUserId = useMediaUserId();
  const [imageToView, setImageToView] = useState(null);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const listRef = useRef(null);
  const theme = useTheme();
  const customerName = [selectedCustomer?.user?.f_name, selectedCustomer?.user?.l_name]
    .filter(Boolean).join(' ').trim() || selectedCustomer?.user?.name || selectedCustomer?.user?.email || 'Customer';
  const [lastAction, setLastAction] = useState(null); // Add this line

  useEffect(() => {
    if (mediaUserId) {
      setIsLoadingmediaUserId(false);
    }
  }, [mediaUserId]);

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

  // Modify handleRefresh to set lastAction
  const handleRefresh = () => {
    setLastAction('refresh');
    if (onRefresh) onRefresh();
  };

  // Add this useEffect to handle scrolling after messages update due to refresh
  useEffect(() => {
    if (lastAction === 'refresh') {
      onScrollToBottom();
      setLastAction(null);
    }
  }, [messages]); // eslint-disable-line react-hooks/exhaustive-deps

  const onScrollToBottom = () => {
    if (listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }
  };

  const handleSendMessage = async () => {
    if ((!newMessage.trim() && !imageUrl) || !selectedCustomer) return;

    const tempId = Date.now();
    setSendingMessageId(tempId);
    setMessageStatus((prev) => ({ ...prev, [tempId]: 'sending' }));

    try {
      const response = await apiPost({
        path: '/chats/send',
        requestBody: {
          userId: selectedCustomer.user.id,
          vendorId: userId,
          senderType: 'VENDOR',
          chatType: selectedCustomer.chat_type,
          orderProductId: selectedCustomer.chat_type === 'PRODUCT'
            ? selectedCustomer.orderProduct?.id
            : undefined,
          message: newMessage,
          document: imageUrl,
        },
      });

      if (response.data.status === 201) {
        setMessageStatus((prev) => ({ ...prev, [tempId]: 'sent' }));
        onMessageSent({
          id: tempId,
          message: newMessage,
          image: imageUrl,
          created_datetime: new Date().toISOString(),
          sender_type: 'VENDOR',
        });

        // Refresh only if image/PDF was sent
        if (imageUrl) {
          handleRefresh(); // Trigger refresh for media messages
        }

        setNewMessage('');
        setSelectedImage(null);
        setImageUrl(null);
        setImageName(null);

        setTimeout(() => {
          if (listRef.current) {
            listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
          }
        }, 100);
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

  const handleImageClick = (fileUrl) => {
    const fileExtension = fileUrl.split('.').pop().toLowerCase();
    if (fileExtension === 'pdf') {
      window.open(`${BASE_URL}/media/${fileUrl}?type=chat-document`, '_blank');
    } else {
      const src = `${BASE_URL}/media/${fileUrl}?type=chat-document`;
      setImageToView(src);
      setImageDialogOpen(true);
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

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      setImageName(file.name);
      const formData = new FormData();
      formData.append('file', file);
      formData.append("type", "chat-document");

      try {
        const response = await apiPost({
          path: `/media/upload?vendor_id=${mediaUserId}`,
          requestBody: formData,
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (response.data.status === 201) {
          setImageUrl(response.data.data);
        } else {
          console.error('Image upload failed');
        }
      } catch (err) {
        console.error('Error uploading image:', err);
      }
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImageUrl(null);
    setImageName(null);
  };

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

  if (isLoadingmediaUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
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
                  ? `${customerName} (${selectedCustomer.orderProduct.product.name}${selectedCustomer.orderProduct.productAttributeCombination ? ` - ${selectedCustomer.orderProduct.productAttributeCombination.variation}` : ''})`
                  : customerName}
              </Typography>
              {selectedCustomer.user.phone && (
                <Typography variant="caption" color="background.default">
                  {selectedCustomer.user.phone}
                </Typography>
              )}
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
                            backgroundColor: message.sender_type === 'USER'
                              ? theme.palette.action.hover
                              : theme.palette.custom?.card?.setbg || 'lightgray',
                            color: 'text.primary',
                            borderRadius: 2,
                            padding: 1.3,
                            marginY: 0.8,
                            boxShadow: theme.shadows[1],
                            width: 'fit-content',
                            maxWidth: { xs: '85%', sm: '75%' },
                            minWidth: 0,
                          }}
                        >
                          {message.message && (
                            <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>
                              {message.message}
                            </Typography>
                          )}

                          {message.document && (
                            <Box sx={{ mb: 1, cursor: 'pointer' }} onClick={() => handleImageClick(message.document)}>
                              {message.document.endsWith('.pdf') ? (
                                <Box sx={{
                                  bgcolor: '#e0e0e0',
                                  borderRadius: '5px',
                                  padding: 1,
                                  textAlign: 'center'
                                }}>
                                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12 }}>
                                    {message.document.split('/').pop()}
                                  </Typography>
                                  <Typography variant="body2" color="primary" sx={{ fontSize: 12 }}>
                                    📄 Click to view PDF
                                  </Typography>
                                </Box>
                              ) : (
                                <img
                                  src={`${BASE_URL}/media/${message.document}?type=chat-document`}
                                  alt="Uploaded Document"
                                  style={{
                                    width: '100%',
                                    maxHeight: '200px',
                                    objectFit: 'contain',
                                    borderRadius: '5px',
                                  }}
                                />
                              )}
                            </Box>
                          )}

                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              textAlign: 'right',
                              color: 'text.secondary',
                              mt: 0.5,
                              fontSize: '0.75rem'
                            }}
                          >
                            {formatTime(message.created_datetime)}
                          </Typography>
                        </Box>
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
                      </ListItem>
                    ))}
                  </Box>
                ))}
              </List>

              <Divider />

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 2,
                  paddingRight: 1,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                }}
              >
                {imageName && (
                  <Box
                    sx={{
                      backgroundColor: '#E6E6FA',
                      padding: '8px',
                      marginBottom: 2,
                      display: 'inline-flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 0.5,
                      maxWidth: '100%',
                    }}
                  >
                    <Typography variant="body2" component="span" sx={{ color: 'black', marginLeft: 1.5 }}>
                      Selected document:
                    </Typography>
                    <Typography variant="body2" component="span" sx={{ color: '#800080', ml: 1, overflowWrap: 'anywhere' }}>
                      {imageName}
                    </Typography>
                    <IconButton size="small" onClick={handleRemoveImage} sx={{ ml: 'auto' }}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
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

                  {selectedCustomer?.chat_type === 'PRODUCT' && (
                    <>
                      <input
                        accept="image/*,application/pdf"
                        style={{ display: 'none' }}
                        id="image-upload"
                        type="file"
                        onChange={handleImageChange}
                      />
                      <label htmlFor="image-upload">
                        <IconButton component="span" color="primary">
                          <AttachFileIcon />
                        </IconButton>
                      </label>
                    </>
                  )}

                  <IconButton
                    color="primary"
                    onClick={handleSendMessage}
                    disabled={sendingMessageId !== null || (!newMessage.trim() && !imageUrl)}
                  >
                    <SendIcon />
                  </IconButton>
                </Box>
              </Box>
            </>
          )}
        </>
      )}

      <Dialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <img
          src={imageToView}
          alt="Preview"
          style={{
            width: '100%',
            maxWidth: '90vw',
            maxHeight: '90vh',
            objectFit: 'contain',
          }}
        />
      </Dialog>
    </Box>
  );
}

ChatBox.propTypes = {
  selectedCustomer: PropTypes.object,
  messages: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      message: PropTypes.string.isRequired,
      created_datetime: PropTypes.string.isRequired,
      sender_type: PropTypes.string.isRequired,
      document: PropTypes.string, // Add document prop
    })
  ).isRequired,
  loading: PropTypes.bool,
  error: PropTypes.string,
  onMessageSent: PropTypes.func.isRequired,
  onLoadMore: PropTypes.func,
  onRefresh: PropTypes.func,
};

export default ChatBox;
