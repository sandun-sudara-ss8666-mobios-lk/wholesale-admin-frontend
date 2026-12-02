import React, { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Menu,
  Stack,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  NotificationsOutlined as BellIcon,
  NotificationsActive as BellActiveIcon,
  Inventory2Outlined as ProductIcon,
  StorefrontOutlined as StoreIcon,
  DoneAll as DoneAllIcon,
  DeleteOutline as DeleteIcon,
  Circle as CircleIcon,
  NotificationsNone as EmptyBellIcon,
} from "@mui/icons-material";
import DropshipNotificationService from "../../service/DropshipNotificationService";

/**
 * Format relative time (e.g., "5m ago", "2h ago", "1d ago").
 */
function formatTimeAgo(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  const now = new Date();
  const diffSec = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDays = Math.floor(diffHour / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export default function DropshipNotificationMenu({ userRole }) {
  const theme = useTheme();
  const navigate = useNavigate();

  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const open = Boolean(anchorEl);

  // Load notifications for current role
  const loadNotifications = useCallback(() => {
    if (!userRole) return;
    const items = DropshipNotificationService.getNotificationsByRole(userRole);
    const count = DropshipNotificationService.getUnreadCount(userRole);
    setNotifications(items);
    setUnreadCount(count);
  }, [userRole]);

  useEffect(() => {
    loadNotifications();
    DropshipNotificationService.syncFromBackend();
    const timer = setInterval(() => DropshipNotificationService.syncFromBackend(), 60000);

    // Subscribe to real-time notification events
    const unsubscribe = DropshipNotificationService.subscribe(() => {
      loadNotifications();
    });

    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  }, [loadNotifications]);

  const handleOpen = (event) => {
    DropshipNotificationService.syncFromBackend();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = (notif) => {
    // Mark as read
    if (!notif.read) {
      DropshipNotificationService.markAsRead(notif.id);
    }
    handleClose();

    // Navigate to target route
    if (notif.targetUrl) {
      navigate(notif.targetUrl);
    }
  };

  const handleMarkAllRead = () => {
    DropshipNotificationService.markAllAsRead(userRole);
  };

  const handleClearAll = () => {
    DropshipNotificationService.clearAll(userRole);
  };

  const handleDeleteItem = (e, notifId) => {
    e.stopPropagation();
    DropshipNotificationService.deleteNotification(notifId);
  };

  const isSubVendor = userRole === "Vendor";

  return (
    <>
      <Tooltip title="Dropship Notifications" placement="bottom">
        <IconButton
          color="inherit"
          onClick={handleOpen}
          sx={{
            "&:focus": { outline: "none" },
            p: 1,
            color: open ? theme.palette.primary.main : "inherit",
          }}
        >
          <Badge badgeContent={unreadCount} color="error" max={99}>
            {unreadCount > 0 ? (
              <BellActiveIcon sx={{ width: 24, height: 24, color: theme.palette.warning.main }} />
            ) : (
              <BellIcon sx={{ width: 24, height: 24 }} />
            )}
          </Badge>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        MenuListProps={{ disablePadding: true }}
        slotProps={{
          backdrop: {
            sx: {
              bgcolor: "rgba(15, 23, 42, 0.08)",
            },
          },
          paper: {
            elevation: 4,
            sx: {
              width: { xs: 320, sm: 390 },
              maxHeight: 520,
              borderRadius: 2.5,
              mt: 1.5,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              bgcolor: "#FFFFFF",
              border: "1px solid #CBD5E1",
              boxShadow:
                "0 20px 44px -10px rgba(15, 23, 42, 0.24), 0 8px 18px -6px rgba(15, 23, 42, 0.14)",
            },
          },
        }}
      >
        {/* Header Bar */}
        <Box
          sx={{
            px: 2.5,
            py: 1.8,
            bgcolor: "#F8FAFC",
            borderBottom: "1px solid #E2E8F0",
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Notifications
              </Typography>
              {unreadCount > 0 && (
                <Chip
                  label={`${unreadCount} New`}
                  size="small"
                  color="primary"
                  sx={{ height: 20, fontSize: "0.72rem", fontWeight: 700 }}
                />
              )}
            </Stack>

            {notifications.length > 0 && (
              <Stack direction="row" spacing={0.5}>
                {unreadCount > 0 && (
                  <Tooltip title="Mark all as read">
                    <IconButton size="small" onClick={handleMarkAllRead} color="primary">
                      <DoneAllIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Clear all">
                  <IconButton size="small" onClick={handleClearAll} color="default">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            )}
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {isSubVendor
              ? "New Central Catalog updates & broadcasts"
              : "Sub-vendor store publishing alerts & live activity"}
          </Typography>
        </Box>

        {/* Notification Items List */}
        <Box sx={{ overflowY: "auto", flexGrow: 1, maxHeight: 380 }}>
          {notifications.length === 0 ? (
            <Box sx={{ py: 6, px: 3, textAlign: "center" }}>
              <EmptyBellIcon sx={{ fontSize: 44, color: "text.disabled", mb: 1.5 }} />
              <Typography variant="body2" sx={{ fontWeight: 600, color: "text.secondary" }}>
                No notifications right now
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                {isSubVendor
                  ? "You will be alerted here when the wholesaler adds new products to the catalog."
                  : "You will be alerted here when sub-vendors publish catalog products."}
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {notifications.map((notif, index) => {
                const isNewProduct = notif.type === "CATALOG_NEW_PRODUCT";
                const isUnread = !notif.read;

                return (
                  <React.Fragment key={notif.id || index}>
                    <ListItem
                      disablePadding
                      secondaryAction={
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={(e) => handleDeleteItem(e, notif.id)}
                          sx={{ opacity: 0.5, "&:hover": { opacity: 1, color: "error.main" }, mr: 0.5 }}
                        >
                          <DeleteIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      }
                      sx={{
                        bgcolor: isUnread ? alpha(theme.palette.primary.main, 0.06) : "transparent",
                        transition: "background-color 0.2s",
                        "&:hover": {
                          bgcolor: isUnread
                            ? alpha(theme.palette.primary.main, 0.12)
                            : alpha(theme.palette.action.hover, 0.06),
                        },
                      }}
                    >
                      <ListItemButton
                        onClick={() => handleNotificationClick(notif)}
                        sx={{
                          m: 0,
                          borderRadius: 0,
                          py: 1.5,
                          pl: 2,
                          pr: 5,
                          alignItems: "flex-start",
                        }}
                      >
                        <ListItemAvatar sx={{ minWidth: 46, mt: 0.5 }}>
                          {notif.metadata?.image ? (
                            <Avatar
                              src={notif.metadata.image}
                              variant="rounded"
                              sx={{ width: 38, height: 38, borderRadius: 1.5 }}
                            />
                          ) : (
                            <Avatar
                              sx={{
                                width: 38,
                                height: 38,
                                bgcolor: isNewProduct
                                  ? alpha(theme.palette.primary.main, 0.12)
                                  : alpha(theme.palette.success.main, 0.12),
                                color: isNewProduct
                                  ? theme.palette.primary.main
                                  : theme.palette.success.main,
                                borderRadius: 1.5,
                              }}
                            >
                              {isNewProduct ? <ProductIcon fontSize="small" /> : <StoreIcon fontSize="small" />}
                            </Avatar>
                          )}
                        </ListItemAvatar>

                        <ListItemText
                          primary={
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ pr: 2 }}>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: isUnread ? 700 : 500,
                                  fontSize: "0.85rem",
                                  lineHeight: 1.3,
                                  color: theme.palette.text.primary,
                                }}
                              >
                                {notif.title}
                              </Typography>
                              {isUnread && (
                                <CircleIcon sx={{ fontSize: 8, color: theme.palette.primary.main }} />
                              )}
                            </Stack>
                          }
                          secondary={
                            <Box sx={{ mt: 0.5 }}>
                              <Typography
                                variant="caption"
                                sx={{
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  color: "text.secondary",
                                  lineHeight: 1.35,
                                }}
                              >
                                {notif.message}
                              </Typography>
                              <Typography
                                variant="caption"
                                sx={{
                                  display: "block",
                                  mt: 0.5,
                                  fontSize: "0.7rem",
                                  color: "text.disabled",
                                  fontWeight: 600,
                                }}
                              >
                                {formatTimeAgo(notif.timestamp)}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItemButton>
                    </ListItem>
                    {index < notifications.length - 1 && <Divider component="li" />}
                  </React.Fragment>
                );
              })}
            </List>
          )}
        </Box>

        {/* Footer Quick Action */}
        <Box
          sx={{
            p: 1.2,
            textAlign: "center",
            bgcolor: "#F8FAFC",
            borderTop: "1px solid #E2E8F0",
          }}
        >
          <Button
            size="small"
            fullWidth
            onClick={() => {
              handleClose();
              if (isSubVendor) {
                navigate("/catalog/browse");
              } else {
                navigate("/admin/dropship-activity");
              }
            }}
            sx={{ textTransform: "none", fontWeight: 600, fontSize: "0.8rem" }}
          >
            {isSubVendor ? "Explore All Central Catalog Products" : "View All Sub-Vendor Publishing Logs"}
          </Button>
        </Box>
      </Menu>
    </>
  );
}

DropshipNotificationMenu.propTypes = {
  userRole: PropTypes.string,
};
