import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { useDispatch } from "react-redux"; // Import useDispatch for Redux dispatch
import { logoutAction } from "../../reducers/auth.reducer"; // Import logoutAction from your slice
import {
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Typography,
  Box,
  Avatar,
  useTheme,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import { Menu as MenuIcon } from "lucide-react";
import DownArrowIcon from "../../assets/icons/down-arrow.png";
import { Chat, ShoppingCart } from "@mui/icons-material";
import Logo from "../../assets/images/Logo.png";
import DropshipNotificationMenu from "./DropshipNotificationMenu";

// Import custom hooks for user role and user role ID
import {
  useUserRole,
  useUserName,
  useUserEmail,
  useUserImage,
  useIsSuperAdmin,
  useShopName,
} from "../../hooks/useUserData";
import { useOrderUserId } from "../../hooks/useSpecialData";
import { apiPost } from "../../api/apiManager";

/**
 * Obfuscate email address by replacing the last half of the local part with '*'.
 * @param {string} email - The email address to obfuscate.
 * @returns {string} The obfuscated email address.
 */

function obfuscateEmail(email) {
  const [localPart, domain] = email.split("@"); // Split into local part and domain
  const localLength = localPart.length;

  // Calculate number of characters to replace with '*'
  const obfuscateCount = Math.ceil(localLength / 2); // For odd numbers, round up
  const visiblePartLength = localLength - obfuscateCount;

  // Replace the last obfuscateCount characters with '*'
  const visiblePart = localPart.substring(0, visiblePartLength);
  const obfuscatedLocalPart = visiblePart + "*".repeat(obfuscateCount);

  return `${obfuscatedLocalPart}@${domain}`;
}

const BASE_URL = import.meta.env.VITE_BASE_URL;

export const Header = ({ onSidebarToggle }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [inboxCount, setInboxCount] = useState(0);
  const theme = useTheme();
  const navigate = useNavigate(); // Declare navigate
  const dispatch = useDispatch(); // Hook for dispatching actions
  const [avatarImage, setAvatarImage] = useState(""); // Default avatar image URL

  const userRole = useUserRole();
  const isSuperAdmin = useIsSuperAdmin();
  const userName = useUserName();
  const userEmail = useUserEmail();
  const userId = useOrderUserId();
  const userImage = useUserImage();
  const shopName = useShopName();

  const [obfuscatedEmail, setObfuscatedEmail] = useState("");

  const handleMessageClick = () => {
    if (userRole !== null) {
      if (userRole === "Admin") {
        navigate("/admin-inbox");
      } else if (userRole === "Vendor") {
        navigate("/inbox");
      }
    }
  };

  const MessageIconTitle = userRole === "Admin" ? "Inbox" : "Inbox";

  const handleCartClick = () => {
    navigate("/orders/pending");
  };

  const handleClickSettings = () => {
    navigate("/settings");
    setAnchorEl(null);
  };

  const fetchOrderCounts = async () => {
    try {
      if (userId !== null) {
        const response = await apiPost({
          path: "/order/count",
          requestBody: {
            vendor_id: userId,
            user_id: "",
            shop_id: "",
          },
        });
        if (response.data.status === 200) {
          setPendingOrders(
            parseInt(response.data.data.count.pendingCount, 10) || 0
          );
        } else {
          console.error(
            "Failed to fetch pending order count:",
            response.data.message
          );
        }
      }
    } catch (error) {
      console.error("Error fetching pending order count:", error);
    }
  };

  const fetchInboxCounts = async () => {
    try {
      if (userId !== null && userRole !== null) {
        let totalCount = 0;

        if (userRole === "Admin") {
          const response = await apiPost({
            path: "/chats/unread/count",
            requestBody: {
              chatType: "ADMIN",
              senderType: "USER",
            },
          });
          if (response.data.status === 200) {
            totalCount = parseInt(response.data.data.count, 10) || 0;
          } else {
            console.error(
              "Failed to fetch pending order count:",
              response.data.message
            );
          }
        } else if (userRole === "Vendor") {
          const requestBodies = [
            {
              vendorId: userId,
              chatType: "GENERAL",
              senderType: "USER",
            },
            {
              vendorId: userId,
              chatType: "PRODUCT",
              senderType: "USER",
            },
          ];

          for (const requestBody of requestBodies) {
            const response = await apiPost({
              path: "/chats/unread/count",
              requestBody,
            });
            if (response.data.status === 200) {
              totalCount += parseInt(response.data.data.count, 10) || 0;
            } else {
              console.error(
                "Failed to fetch pending order count:",
                response.data.message
              );
            }
          }
        }

        setInboxCount(totalCount);
      }
    } catch (error) {
      console.error("Error fetching pending order count:", error);
    }
  };

  useEffect(() => {
    // If userRole, userName, or userEmail is null, we are still waiting for the data to load
    if (userRole && userName && userEmail && userId !== null) {
      setLoading(false);
      if (isSuperAdmin) fetchOrderCounts();
      fetchInboxCounts();
      setObfuscatedEmail(obfuscateEmail(userEmail)); // Obfuscate the email
    }
    if (!isSuperAdmin) return;
    window.addEventListener('order-status-changed', fetchOrderCounts);
    return () => window.removeEventListener('order-status-changed', fetchOrderCounts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole, userName, userEmail, userId, isSuperAdmin]);

  useEffect(() => {
    if (userImage) {
      setAvatarImage(`${BASE_URL}/media/${userImage}?type=profile`);
    }
  }, [userImage]);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    // Temporarily store userRole before dispatching logout action
    const userRoleT = userRole;

    // Dispatch logout action to clear Redux state
    dispatch(logoutAction());

    // Clear localStorage (in case you store anything related to the session)
    localStorage.clear();

    // Redirect based on userRoleT
    if (userRoleT === "Admin") {
      navigate("/adminlogin");
    } else {
      navigate("/");
    }
  };

  Header.propTypes = {
    onSidebarToggle: PropTypes.func.isRequired, // Expecting the toggle function
  };

  // Show loading spinner until user data is loaded
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <AppBar
      position="fixed"
      sx={{
        bgcolor: theme.palette.custom.sidebar.background,
        color: theme.palette.custom.sidebar.textColor,
        zIndex: theme.zIndex.drawer + 1,
        transition: theme.transitions.create(["margin", "width"], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
      }}
    >
      <Toolbar sx={{ px: { xs: 1, sm: 3 }, minHeight: { xs: 56, sm: 64 } }}>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={onSidebarToggle} // Trigger the toggle
          sx={{
            mr: { xs: 0.5, sm: 2 },
            "&:focus": {
              outline: "none",
            },
          }}
        >
          <MenuIcon />
        </IconButton>
        <Box
          component="img"
          src={Logo}
          alt="Logo"
          sx={{ width: "auto", height: { xs: 40, sm: 50 }, flexShrink: 0 }}
        />{" "}
        {/* Display the logo */}
        {(isSuperAdmin || userRole === "Vendor") && (
          <Typography
            variant="subtitle1"
            sx={{
              ml: { xs: 1, sm: 1.5 },
              fontWeight: 600,
              color: "inherit",
              maxWidth: { xs: 150, sm: 280 },
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {isSuperAdmin ? "A2Z Master Catalog" : shopName}
          </Typography>
        )}
        <Box sx={{ flexGrow: 1 }} />
        <Box
          sx={{ display: "flex", alignItems: "center", gap: { xs: 0, sm: 2 }, minWidth: 0 }}
        >
          {/* Removed empty Tooltip (was causing children undefined warning). Re-enable by uncommenting IconButton */}
          <Tooltip
            title="Go to shop.bizbuddy.lk"
            placement="bottom"
            disableHoverListener
            disableFocusListener
            disableTouchListener
          >
            <span />
          </Tooltip>

          {userRole === "Vendor" && <DropshipNotificationMenu userRole={userRole} />}

          <Tooltip title={MessageIconTitle} placement="bottom">
            <IconButton
              onClick={handleMessageClick}
              color="inherit"
              aria-label="Open inbox"
              sx={{
                color: "common.white",
                "&:focus": {
                  outline: "none",
                },
              }}
            >
              <Badge badgeContent={inboxCount} color="error">
                <Chat />
              </Badge>
            </IconButton>
          </Tooltip>

          {isSuperAdmin && (
            <Tooltip title="Pending Orders" placement="bottom">
              <IconButton
                color="inherit"
                onClick={handleCartClick}
                sx={{
                  "&:focus": {
                    outline: "none",
                  },
                }}
              >
                <Badge badgeContent={pendingOrders} color="error">
                  <ShoppingCart />
                </Badge>
              </IconButton>
            </Tooltip>
          )}

          <IconButton
            edge="end"
            onClick={handleProfileMenuOpen}
            aria-label={`Account menu for ${userName}`}
            color="inherit"
            sx={{
              "&:focus": {
                outline: "none",
              },
              borderRadius: 10,
              minWidth: 0,
              px: { xs: 0.5, sm: 1 },
            }}
          >
            <Box
              component="img"
              src={DownArrowIcon}
              alt="Down Arrow"
              sx={{ width: 18, height: 18, mr: "5px", display: { xs: "none", sm: "block" } }}
            />
            <Box
              sx={{
                display: { xs: "none", sm: "flex" },
                minWidth: 0,
                maxWidth: { sm: 160, md: 260 },
                flexDirection: "column",
                alignItems: "flex-end",
                mr: { xs: 0, sm: 1 },
              }}
            >
              <Typography
                noWrap
                sx={{
                  maxWidth: "100%",
                  fontWeight: theme.typography.h2.fontWeight,
                  fontSize: theme.typography.subtitle1.fontSize,
                }}
              >
                {userName}
              </Typography>
              {/* <Typography
                sx={{
                  fontWeight: theme.typography.subtitle1.fontWeight,
                  fontSize: theme.typography.subtitle2.fontSize,
                  color: theme.palette.text.secondary,
                }}
              > */}
              {/* {userRole} */}
              {/* {userType} */}
              {/* </Typography> */}
            </Box>
            <Avatar
              alt="User Name"
              src={avatarImage}
              sx={{ width: 40, height: 40 }}
            />
          </IconButton>
        </Box>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleProfileMenuClose}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          sx={{
            marginTop: 1.5,
            "& .MuiPaper-root": {
              borderRadius: 2,
              boxShadow: 4,
            },
          }}
        >
          <MenuItem
            sx={{
              marginTop: 1,
              paddingY: 2,
              paddingX: 3,
            }}
          >
            <Avatar
              alt="User Name"
              src={avatarImage}
              sx={{ width: 40, height: 40 }}
            />
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                marginLeft: { xs: 0, sm: 1 },
              }}
            >
              <Typography
                sx={{
                  fontWeight: theme.typography.h2.fontWeight,
                  fontSize: theme.typography.subtitle1.fontSize,
                }}
              >
                {userName}
              </Typography>
              <Typography
                sx={{
                  fontWeight: theme.typography.subtitle1.fontWeight,
                  fontSize: theme.typography.subtitle2.fontSize,
                  color: theme.palette.text.secondary,
                }}
              >
                {obfuscatedEmail}
              </Typography>
            </Box>
          </MenuItem>
          {userRole !== "Admin" && (
            <MenuItem
              onClick={handleClickSettings}
              sx={{
                fontWeight: theme.typography.subtitle1.fontWeight,
                fontSize: theme.typography.subtitle1.fontSize,
                paddingY: 2,
                paddingX: 3,
              }}
            >
              Settings
            </MenuItem>
          )}
          <MenuItem
            onClick={handleLogout}
            sx={{
              fontWeight: theme.typography.subtitle1.fontWeight,
              fontSize: theme.typography.subtitle1.fontSize,
              paddingY: 2,
              paddingX: 3,
              marginBottom: 1,
            }}
          >
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};
