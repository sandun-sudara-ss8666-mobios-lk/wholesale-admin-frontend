import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, CircularProgress, List, ListItem, TextField, IconButton, Avatar, Divider, Chip, useTheme, Dialog } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { apiPost } from '../../../api/apiManager';
import { useOrderUserId, useMediaUserId } from '../../../hooks/useSpecialData';

const BASE_URL = import.meta.env.VITE_BASE_URL;

function QuotChat({ quotationProductId, quotationUserId, quotationProduct }) {
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoadingVendorId, setIsLoadingVendorId] = useState(true);
  const [imageToView, setImageToView] = useState(null);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const vendorId = useOrderUserId();
  const listRef = useRef(null);
  const theme = useTheme();
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [isLoadingmediaUserId, setIsLoadingmediaUserId] = useState(true);
  const mediaUserId = useMediaUserId();

  useEffect(() => {
    if (mediaUserId) {
      setIsLoadingmediaUserId(false);
    }
  }, [mediaUserId]);

  useEffect(() => {
    if (vendorId !== null) {
      setIsLoadingVendorId(false);
    }
  }, [vendorId]);

  useEffect(() => {
    if (quotationProductId && vendorId !== null) {
      fetchChatData(quotationProductId, page);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotationProductId, quotationUserId, vendorId, page]);

  const fetchChatData = async (quotationProductId, page) => {
    try {
      setLoading(true);
      const response = await apiPost({
        path: '/chats/messages',
        requestBody: {
          userId: quotationUserId,
          vendorId: vendorId,
          chatType: 'QUOTATION',
          senderType: vendorId ? 'USER' : 'ADMIN',
          quotationProductId,
          page,
          limit: 10,
        },
      });

      if (response.status === 200 || response.status === 201) {
        const newMessages = response.data?.data?.data || [];
        setMessages(prev => page === 1 ? newMessages : [...prev, ...newMessages]);
        setHasMore(newMessages.length === 10);
        if (page === 1) scrollToBottom();
      }
    } catch (error) {
      console.error('Error fetching chat data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = () => {
    if (listRef.current && !loading) {
      const { scrollTop } = listRef.current;
      if (scrollTop === 0 && hasMore) {
        setPage(prev => prev + 1);
      }
    }
  };

  const handleImageClick = (fileUrl) => {
    const fileExtension = fileUrl.split('.').pop().toLowerCase();

    if (fileExtension === 'pdf') {
      window.open(`${BASE_URL}/media/${fileUrl}?type=quatation-document`, '_blank');
    } else {
      const src = `${BASE_URL}/media/${fileUrl}?type=quatation-document`;
      setImageToView(src);
      setImageDialogOpen(true);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateString) => {
    const adjustedDate = new Date(dateString);
    adjustedDate.setHours(adjustedDate.getHours());
    return adjustedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const groupMessagesByDate = (messages) => {
    const grouped = {};
    messages.forEach((message) => {
      const date = new Date(message.created_datetime).toDateString();
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(message);
    });
    return grouped;
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      if (listRef.current) {
        listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
      }
    }, 100);
  };

  const handleSendMessage = async (file = null) => {
    if (!newMessage.trim() && !file) return;

    let fileName = "";

    if (file) {
      try {
        const uploadedFile = await uploadImage(file);
        fileName = uploadedFile;
      } catch (error) {
        console.error('Error uploading image:', error);
        return;
      }
    }

    const tempMessage = {
      id: Date.now(),
      message: newMessage,
      created_datetime: new Date().toISOString(),
      sender_type: 'VENDOR',
      sender_name: 'Vendor',
      isTemp: true,
      document: fileName,
    };

    setMessages(prev => [...prev, tempMessage]);
    //scrollToBottom();
    setNewMessage('');
    scrollToBottom();

    try {
      const response = await apiPost({
        path: '/chats/send',
        requestBody: {
          userId: quotationUserId,
          vendorId: vendorId,
          senderType: 'VENDOR',
          message: newMessage ? newMessage : fileName,
          chatType: 'QUOTATION',
          quotationProductId: quotationProductId,
          document: fileName,
        },
      });

      if (response.status === 200 || response.status === 201) {
        await fetchChatData(quotationProductId, 1); // fetch from page 1 to include newest
        scrollToBottom(); // scroll after refresh
      } else {
        console.error('Error sending message:', response.message);
        setMessages(prev => prev.filter(msg => msg.id !== tempMessage.id));
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.filter(msg => msg.id !== tempMessage.id));
    } finally {
      setFile(null);
      fileInputRef.current.value = '';
    }
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "quatation-document");

    try {
      const response = await apiPost({
        path: `/media/upload?vendor_id=${mediaUserId}`,
        requestBody: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 201) {
        return response.data.data;
      } else {
        throw new Error("Image upload failed");
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || "Error uploading image");
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    setPage(1);
    fetchChatData(quotationProductId, 1);
  };

  if (isLoadingVendorId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  const groupedMessages = groupMessagesByDate(messages);

  if (isLoadingmediaUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'background.paper', boxShadow: 2, borderRadius: 2, display: 'flex', flexDirection: 'column', height: '79vh', overflow: 'hidden', width: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, padding: 2, backgroundColor: theme.palette.primary.light, borderTopLeftRadius: 2, borderTopRightRadius: 2 }}>
        <Avatar sx={{ width: 40, height: 40, flexShrink: 0 }} src={quotationProduct.image} />
        <Typography variant="h6" color="primary.contrastText" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          {quotationProduct.variant ? `${quotationProduct.name} (${quotationProduct.variant})` : quotationProduct.name}
        </Typography>
        <IconButton sx={{ marginLeft: 'auto', flexShrink: 0, color: 'background.default' }} onClick={handleRefresh}>
          <RefreshIcon />
        </IconButton>
      </Box>
      <Divider />
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexGrow: 1 }}>
          <CircularProgress />
        </Box>
      ) : (
        <List
          ref={listRef}
          onScroll={handleScroll}
          sx={{ flexGrow: 1, overflowY: 'auto', padding: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}
        >
          {Object.entries(groupedMessages)
            .reverse()
            .map(([date, messagesForDate]) => (
              <Box key={date}>
                <Chip label={formatDate(messagesForDate[0].created_datetime)} sx={{ paddingTop: 0.7, width: 'fit-content', margin: '0 auto', display: 'block', marginBottom: 2, color: 'text.secondary' }} />
                {messagesForDate
                  .reverse()
                  .map((message) => (
                    <ListItem key={message.id} sx={{ justifyContent: message.sender_type === 'USER' ? 'flex-start' : 'flex-end', padding: 0 }}>
                      <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: message.sender_type === 'USER' ? 'flex-start' : 'flex-end',
                        maxWidth: '75%'
                      }}>
                        <Box sx={{
                          backgroundColor: message.sender_type === 'USER' ? theme.palette.action.hover : theme.palette.custom?.card?.setbg || 'lightgray',
                          color: 'text.primary',
                          borderRadius: 2,
                          padding: 1.5,
                          marginY: 0.8,
                          boxShadow: theme.shadows[1],
                          width: 'fit-content'
                        }}>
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
                                <>
                                  <img
                                    src={`${BASE_URL}/media/${message.document}?type=quatation-document`}
                                    alt="Uploaded Document"
                                    style={{
                                      width: '100%',
                                      maxHeight: '200px',
                                      objectFit: 'contain',
                                      borderRadius: '5px',
                                    }}
                                  />
                                </>
                              )}
                            </Box>
                          )}

                          {message.quotationRequestDocuments?.map((doc) => {
                            const isPDF = doc.fileName.endsWith('.pdf');
                            return (
                              <Box key={doc.fileName} sx={{ mb: 1, cursor: 'pointer' }} onClick={() => handleImageClick(doc.fileName)}>
                                {isPDF ? (
                                  <Box sx={{
                                    bgcolor: '#e0e0e0',
                                    borderRadius: '5px',
                                    padding: 1,
                                    textAlign: 'center'
                                  }}>
                                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12 }}>
                                      {doc.fileName}
                                    </Typography>
                                    <Typography variant="body2" color="primary" sx={{ fontSize: 12 }}>
                                      📄 Click to view PDF
                                    </Typography>
                                  </Box>
                                ) : (
                                  <>
                                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12, mb: 0.5 }}>
                                      {doc.fileName}
                                    </Typography>
                                    <img
                                      src={`${BASE_URL}/media/${doc.fileName}?type=quatation-document`}
                                      alt="Uploaded Document"
                                      style={{
                                        width: '100%',
                                        maxHeight: '200px',
                                        objectFit: 'contain',
                                        borderRadius: '5px',
                                      }}
                                    />
                                  </>
                                )}
                              </Box>
                            );
                          })}

                          {message.message && (
                            <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>
                              {message.message}
                            </Typography>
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
                      </Box>
                    </ListItem>
                  ))}
              </Box>
            ))}
        </List>
      )}
      <Divider />
      {file && (
        <Box
          sx={{
            backgroundColor: '#E6E6FA',
            padding: '8px',
            display: 'inline-flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            maxWidth: '100%',
          }}
        >
          <Typography variant="body2" component="span" sx={{ color: 'black', marginLeft: 1.5 }}>
            Selected document:
          </Typography>
          <Typography variant="body2" component="span" sx={{ color: '#800080', ml: 1, wordBreak: 'break-all' }}>
            {file.name}
          </Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', padding: 2, paddingRight: 1, borderTop: '1px solid', borderColor: 'divider' }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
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
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
          style={{ display: 'none' }}
          ref={fileInputRef}
        />

        <IconButton onClick={() => fileInputRef.current.click()}>
          <AttachFileIcon />
        </IconButton>

        <IconButton color="primary" onClick={() => handleSendMessage(file)} disabled={!newMessage.trim() && !file}>
          <SendIcon />
        </IconButton>
      </Box>
      <Dialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        {imageToView?.endsWith('.pdf') ? (
          <iframe
            src={imageToView}
            title="PDF Preview"
            width="100%"
            height="600px"
            style={{ border: 'none' }}
          ></iframe>
        ) : (
          <img
            src={imageToView}
            alt="Preview"
            style={{
              width: '100%',
              maxWidth: '100%',
              maxHeight: '85vh',
              objectFit: 'contain',
            }}
          />
        )}
      </Dialog>
    </Box>
  );
}

QuotChat.propTypes = {
  quotationProductId: PropTypes.number.isRequired,
  quotationUserId: PropTypes.number.isRequired,
  quotationProduct: PropTypes.object.isRequired,
};

export default QuotChat;
