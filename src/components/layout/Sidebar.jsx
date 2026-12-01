import React, {useCallback, useEffect, useMemo, useState} from "react";
import {
    alpha,
    Box,
    Chip,
    Collapse,
    Drawer,
    InputBase,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Tooltip,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {ChevronRight, Search} from "lucide-react";
import PropTypes from "prop-types";
import {useLocation, useNavigate} from "react-router-dom";
import {
  useSideProperty,
  useUserRole,
  useIsSuperAdmin,
  useIsWholesaleManager,
  useIsVendorAdmin,
  useIsSubVendor,
} from "../../hooks/useUserData";

const DRAWER_WIDTH = "270px";
const COLLAPSED_WIDTH = 64;

export const Sidebar = ({ open, items, onClose }) => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const userRole = useUserRole();
  const sideProperty = useSideProperty();
  const isSuperAdmin = useIsSuperAdmin();
  const isWholesaleManager = useIsWholesaleManager();
  const isVendorAdmin = useIsVendorAdmin();
  const isSubVendor = useIsSubVendor();

  const [expandedItems, setExpandedItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState(items);
  const [searchQuery, setSearchQuery] = useState("");


  const handleExpand = (itemId) => {
    setExpandedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleItemClick = (item) => {
    if (item.children && !searchQuery) {
      const wasExpanded = expandedItems.includes(item.id);
      handleExpand(item.id);

      // Navigate to first child when expanding
      if (!wasExpanded) {
        const firstChild = item.children.find((child) => child.path);
        if (firstChild) {
          navigate(firstChild.path);
          if (isMobile && onClose) onClose(); // Close drawer on mobile
        }
      }
    } else if (item.path) {
      navigate(item.path);
      setSearchQuery("");
      if (isMobile && onClose) onClose(); // Close drawer on mobile
    }
  };

  const isItemVisible = (item) => {
    if (item.id === "central-catalog") return isSuperAdmin;
    if (!item.roles) return true;

    // Sub-vendors have no wholesale catalog access per contract Section 2
    if (isSubVendor && (item.id === "dropship-catalog" || item.id === "central-catalog")) {
      return false;
    }

    // Super Admin and MainVendor have the same wholesale management capabilities
    if (
      isWholesaleManager &&
      (item.roles.includes("Admin") ||
        item.roles.includes("MainVendor") ||
        item.roles.includes("WholesaleManager"))
    ) {
      return true;
    }

    // Regular Vendor Admin access
    if (
      isVendorAdmin &&
      (item.roles.includes("Vendor") || item.roles.includes("VendorAdmin"))
    ) {
      return true;
    }

    return item.roles.includes(userRole);
  };

  const isItemActive = (item) => {
    if (item.path === location.pathname) return true;
    if (item.children) {
      return item.children.some((child) => isItemActive(child));
    }
    return false;
  };

  const filterItems = useCallback((items, query, expanded) => {
    return items.reduce((acc, item) => {
      if (item.title.toLowerCase().includes(query.toLowerCase())) {
        acc.push(item);
        if (item.children) {
          expanded.add(item.id);
        }
      } else if (item.children) {
        const filteredChildren = filterItems(item.children, query, expanded);
        if (filteredChildren.length) {
          acc.push({ ...item, children: filteredChildren });
          expanded.add(item.id);
        }
      }
      return acc;
    }, []);
  }, []);

  // Step 1: Create filteredMenuItems based on sideProperty and roles
  const filteredMenuItems = useMemo(() => {
    // If sideProperty is empty, return original items
    if (Object.keys(sideProperty).length === 0) {
      return items;
    }

    let currentSectionVisible = false;
    const sectionToPropertyMap = {
      DASHBOARD: "is_dashboard",
      // 'POS' : 'is_pos',
      TEMPLATES: "is_templates",
      "ORDER MANAGEMENT": "is_order_management",
      "PRODUCT MANAGEMENT": "is_product_management",
      // 'QUOTATION MANAGEMENT': 'is_quotation_management',
      "PROMOTION MANAGEMENT": "is_promotion_management",
      "HELP & SUPPORT": "is_help_and_support",
      "REPORTS & ANALYSIS": "is_reports_and_analysis",
      "USER MANAGEMENT": "is_user_management",
      "SYSTEM SETTINGS": "is_system_settings",
    };

    return items.reduce((acc, item) => {
      if (item.id === "dropship-catalog" && userRole === "Vendor" && !isSubVendor) return [...acc, item];
      // Handle Dashboard
      if (item.id === "dashboard") {
        if (sideProperty.is_dashboard === "Y") {
          acc.push(item);
        }
        return acc;
      }

      // Handle Pos
      if (item.id === "pos") {
        if (sideProperty.is_pos === "Y") {
          acc.push(item);
        }
        return acc;
      }

      //Handle Templates
      if (item.id === "templates") {
        if (sideProperty.is_templates === "Y") {
          acc.push(item);
        }
      }

      // Handle section titles
      if (item.isTitle) {
        const propertyKey = sectionToPropertyMap[item.title];
        const isSectionEnabled = sideProperty[propertyKey] === "Y";
        const userHasRole =
          !item.roles ||
          item.roles.includes(userRole) ||
          (isWholesaleManager &&
            (item.roles.includes("Admin") || item.roles.includes("MainVendor"))) ||
          (isVendorAdmin && item.roles.includes("Vendor"));
        currentSectionVisible = isSectionEnabled && userHasRole;

        if (currentSectionVisible) {
          acc.push(item);
        }
        return acc;
      }

      // Handle other items in the current section
      if (currentSectionVisible) {
        acc.push(item);
      }

      return acc;
    }, []);
  }, [items, sideProperty, userRole, isWholesaleManager, isVendorAdmin, isSubVendor]);

  // Step 2: Update useEffect to use filteredMenuItems for search
  useEffect(() => {
    if (searchQuery) {
      const expanded = new Set();
      const result = filterItems(filteredMenuItems, searchQuery, expanded);
      setExpandedItems([...expanded]);
      setFilteredItems(result);
    } else {
      setFilteredItems(filteredMenuItems);
      setExpandedItems([]);
    }
  }, [searchQuery, filteredMenuItems, filterItems]);

  const renderMenuItem = (item, level = 0, isSearchMode = false) => {
    if (!isItemVisible(item)) return null;

    const isExpanded = expandedItems.includes(item.id);
    const isActive = isItemActive(item);

    const selectedColor = theme.palette.primary.main;

    // In the renderMenuItem function where you handle titles:
    if (item.isTitle) {
      return (
        <ListItem
          key={item.id}
          disablePadding
          sx={{
            pl: open ? level * 2 : 0,
            py: 1,
            px: open ? 2.5 : 2,
            justifyContent: open ? "initial" : "center",
          }}
        >
          <ListItemText
            primary={open ? item.title.toUpperCase() : "..."}
            primaryTypographyProps={{
              variant: "body2",
              color: theme.palette.custom.sidebar.textColor,
              style: {
                fontWeight: theme.typography.h2.fontWeight,
                textAlign: open ? "left" : "center",
              },
            }}
            sx={{
              opacity: open ? 1 : 1, // Keep opacity 1 even when closed
              px: open ? 0 : 1, // Add some padding when collapsed
            }}
          />
        </ListItem>
      );
    }

    // Render as a regular clickable item
    return (
      <React.Fragment key={item.id}>
        <ListItem
          disablePadding
          sx={{
            display: "block",
            pl: open ? level * 2 : 0,
          }}
        >
          <Tooltip
            title={!open ? item.title : ""}
            placement="right"
            arrow
            disableHoverListener={open}
          >
            <ListItemButton
              // selected={isActive}
              onClick={() => handleItemClick(item)}
              sx={{
                minHeight: 40,
                px: open ? 2.5 : 2,
                justifyContent: open ? "initial" : "center",
                transition: theme.transitions.create(
                  ["background-color", "color"],
                  {
                    duration: theme.transitions.duration.shorter,
                  }
                ),

                "&.Mui-selected": {
                  backgroundColor: "transparent",
                },
                "&:hover": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.08),
                },
              }}
            >
              {item.icon && (
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 1 : "auto",
                    justifyContent: "center",
                    color: isActive
                      ? selectedColor
                      : theme.palette.custom.sidebar.textColor,
                  }}
                >
                  {typeof item.icon === "string" ? (
                    <img
                      src={item.icon}
                      alt={`${item.title} icon`}
                      style={{ width: 24, height: 24 }}
                    />
                  ) : (
                    <item.icon style={{ fontSize: 24 }} />
                  )}
                </ListItemIcon>
              )}
              {open && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flex: 1,
                  }}
                >
                  <ListItemText
                    primary={item.title}
                    primaryTypographyProps={{
                      style: {
                        fontSize: theme.typography.body2.fontSize,
                      },
                    }}
                    sx={{
                      opacity: open ? 1 : 0,
                      color: isActive
                        ? selectedColor
                        : theme.palette.custom.sidebar.textColor,
                    }}
                  />
                  {item.count !== undefined && (
                    <Chip
                      label={item.count}
                      size="small"
                      sx={{
                        ml: 1,
                        backgroundColor: alpha(
                          theme.palette.custom.sidebar.textColor,
                          0.08
                        ),
                        color: theme.palette.custom.sidebar.textColor,
                      }}
                    />
                  )}
                </Box>
              )}

              {open && item.children && (
                <ChevronRight
                  size={18}
                  style={{
                    color: theme.palette.custom.sidebar.textColor,
                    transform: isExpanded ? "rotate(90deg)" : "none",
                    transition: "transform 0.3s",
                  }}
                />
              )}
            </ListItemButton>
          </Tooltip>
        </ListItem>
        {item.children && open && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children.map((child) =>
                renderMenuItem(child, level + 1, isSearchMode)
              )}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  return (
    <Drawer
      variant={isMobile ? "temporary" : "permanent"}
      open={open}
      onClose={onClose} // Add close handler for mobile
      sx={{
        width: open ? DRAWER_WIDTH : COLLAPSED_WIDTH,
        flexShrink: 0,
        whiteSpace: "nowrap",
        boxSizing: "border-box",
        "& .MuiDrawer-paper": {
          width: open ? DRAWER_WIDTH : COLLAPSED_WIDTH,
          transition: theme.transitions.create("width", {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: "hidden",
          borderRight: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.custom.background,
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <Box sx={{ height: theme.spacing(8) }} /> {/* Toolbar spacer */}
      {open && (
        <Box
          sx={{
            px: 2,
            py: 3,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              backgroundColor: theme.palette.custom.sidebar.textColor,
              borderRadius: 1,
              p: "4px 8px",
            }}
          >
            <Search size={20} style={{ marginRight: 8, opacity: 0.5 }} />
            <InputBase
              placeholder="Search menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoComplete="off"
              sx={{
                flex: 1,
                fontSize: "0.875rem",
                "& .MuiInputBase-input": {
                  padding: "4px 0",
                },
              }}
            />
          </Box>
        </Box>
      )}
      {/* Menu List */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          "&::-webkit-scrollbar": {
            width: 6,
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: alpha(theme.palette.custom.sidebar.textColor, 0.5),
            borderRadius: 4,
          },
          "&::-webkit-scrollbar-thumb:hover": {
            backgroundColor: alpha(theme.palette.custom.sidebar.textColor, 0.7),
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: alpha(theme.palette.custom.sidebar.textColor, 0.1),
          },
          "&::-webkit-scrollbar-corner": {
            backgroundColor: "transparent",
          },
          scrollbarWidth: "thin",
          scrollbarColor: `${alpha(
            theme.palette.custom.sidebar.textColor,
            0.5
          )} ${alpha(theme.palette.custom.sidebar.textColor, 0.1)}`,
        }}
      >
        <List>{filteredItems.map((item) => renderMenuItem(item))}</List>
      </Box>
    </Drawer>
  );
};

Sidebar.propTypes = {
  open: PropTypes.bool.isRequired,
  items: PropTypes.array.isRequired,
  userRole: PropTypes.string,
  onClose: PropTypes.func,
};
