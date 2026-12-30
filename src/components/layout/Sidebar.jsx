import {useMemo, useState} from "react";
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
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {ChevronRight, Search} from "lucide-react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import {useLocation, useNavigate} from "react-router-dom";
import { reportRole } from "../../config/reportNavigation";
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
const REPORT_BACKGROUND = "#111726";
const REPORT_ACTIVE_BACKGROUND = "#142434";
const REPORT_ACTIVE_COLOR = "#30d5ef";
const REPORT_TEXT_COLOR = "#f1f5fb";

function filterItems(items, query, expanded) {
  return items.reduce((matches, item) => {
    if (item.title.toLowerCase().includes(query)) {
      matches.push(item);
      if (item.children) expanded.add(item.id);
    } else if (item.children) {
      const children = filterItems(item.children, query, expanded);
      if (children.length) {
        matches.push({ ...item, children });
        expanded.add(item.id);
      }
    }
    return matches;
  }, []);
}

export const Sidebar = ({ open, items, onOpen, onClose }) => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const userRole = useUserRole();
  const userRoleType = useSelector((state) => state.auth?.userData?.roleType);
  const reportsRole = useSelector((state) => reportRole(state.auth.userData));
  const currentReportPath = location.pathname.toLowerCase().replace(/\/$/, "");
  const sideProperty = useSideProperty();
  const isSuperAdmin = useIsSuperAdmin();
  const isWholesaleManager = useIsWholesaleManager();
  const isVendorAdmin = useIsVendorAdmin();
  const isSubVendor = useIsSubVendor();

  const [expandedItems, setExpandedItems] = useState({});
  const [search, setSearch] = useState({ query: "", expandedItems: {} });
  const searchTerm = search.query.trim().toLowerCase();

  const setSearchQuery = (query) => setSearch({ query, expandedItems: {} });

  const handleExpand = (itemId, isExpanded) => {
    if (searchTerm) {
      setSearch((previous) => ({
        ...previous,
        expandedItems: { ...previous.expandedItems, [itemId]: !isExpanded },
      }));
    } else {
      setExpandedItems((previous) => ({ ...previous, [itemId]: !isExpanded }));
    }
  };

  const handleItemClick = (item, isExpanded) => {
    if (item.children) {
      if (!open) {
        handleExpand(item.id, false);
        onOpen();
        return;
      }
      handleExpand(item.id, isExpanded);

      if (!item.isTitle && !isExpanded && !searchTerm) {
        const firstChild = item.children.find((child) => child.path);
        if (firstChild) {
          navigate(firstChild.path);
          if (isMobile && onClose) onClose();
        }
      }
    } else if (item.path) {
      navigate(item.path);
      setSearchQuery("");
      if (isMobile && onClose) onClose();
    }
  };

  const isItemActive = (item) => {
    // Only the top-level shortcut should mark this page as current.
    if (item.shortcut) return false;
    if (item.path && (item.path === location.pathname || location.pathname.startsWith(`${item.path}/details/`))) return true;
    if (item.reportMenu && item.path) {
      return item.path === currentReportPath;
    }
    if (item.children) {
      return item.children.some((child) => isItemActive(child));
    }
    return false;
  };

  const filteredMenuItems = useMemo(() => {
    const hasSectionPermissions = Object.keys(sideProperty).length > 0;
    const shortcuts = [];

    function canViewByRole(item) {
      if (item.roleTypes && (!userRoleType || !item.roleTypes.includes(userRoleType))) {
        return false;
      }
      if (item.id === "central-catalog") return isSuperAdmin;
      if (item.id === "dropship-catalog" && isSubVendor) return false;
      if (item.reportMenu) {
        return Boolean(reportsRole && (!item.reportRole || item.reportRole === reportsRole));
      }
      if (!item.roles) return true;

      return item.roles.includes(userRole) ||
        (isWholesaleManager && item.roles.some((role) => ["Admin", "MainVendor", "WholesaleManager"].includes(role))) ||
        (isVendorAdmin && item.roles.some((role) => role === "Vendor" || role === "VendorAdmin"));
    }

    function filterItem(item, sectionEnabled) {
      if (!canViewByRole(item)) return null;
      const hasCatalogAccess = item.id === "dropship-catalog" && userRole === "Vendor" && !isSubVendor;
      const enabled = sectionEnabled || hasCatalogAccess;
      if (item.children) {
        const children = item.children.map((child) => filterItem(child, enabled)).filter(Boolean);
        return children.length ? { ...item, children } : null;
      }
      if (!enabled) return null;
      if (item.shortcut) shortcuts.push({ ...item.shortcut, path: item.path });
      return item;
    }

    const visibleItems = items.map((item) => {
      const sectionEnabled = !hasSectionPermissions || sideProperty[item.permission] === "Y";
      return filterItem(item, sectionEnabled);
    }).filter(Boolean);

    const dashboardIndex = visibleItems.findIndex((item) => item.id === "dashboard");
    visibleItems.splice(dashboardIndex + 1, 0, ...shortcuts);
    return visibleItems;
  }, [items, reportsRole, sideProperty, userRole, userRoleType, isSuperAdmin, isWholesaleManager, isVendorAdmin, isSubVendor]);

  const { filteredItems, searchExpanded } = useMemo(() => {
    const searchExpanded = new Set();
    const filteredItems = searchTerm
      ? filterItems(filteredMenuItems, searchTerm, searchExpanded)
      : filteredMenuItems;
    return { filteredItems, searchExpanded };
  }, [searchTerm, filteredMenuItems]);

  const renderMenuItem = (item, level = 0) => {
    const { children, count, icon: Icon, isTitle, reportMenu } = item;
    const isActive = isItemActive(item);
    const highlightInset = open ? level * 8 : 0;
    const isExpanded = searchTerm
      ? search.expandedItems[item.id] ?? searchExpanded.has(item.id)
      : expandedItems[item.id] ?? (!isTitle && isActive);
    const childrenId = `${item.id}-children`;
    const textColor = reportMenu ? REPORT_TEXT_COLOR : theme.palette.custom.sidebar.textColor;
    const activeColor = reportMenu ? REPORT_ACTIVE_COLOR : theme.palette.primary.main;
    const activeBackground = reportMenu ? REPORT_ACTIVE_BACKGROUND : alpha(activeColor, 0.14);
    const hoverBackground = reportMenu ? REPORT_ACTIVE_BACKGROUND : alpha(textColor, 0.08);

    return (
      <ListItem key={item.id} disablePadding sx={{ display: "block", my: 0.25, mt: isTitle ? 1 : 0.25 }}>
        <Tooltip title={open ? "" : item.title} placement="right" arrow>
          <ListItemButton
            component="button"
            type="button"
            aria-label={open ? undefined : item.title}
            aria-current={item.path && isActive ? "page" : undefined}
            aria-expanded={children ? open && isExpanded : undefined}
            aria-controls={children && open && isExpanded ? childrenId : undefined}
            onClick={() => handleItemClick(item, isExpanded)}
            sx={{
              display: "grid",
              gridTemplateColumns: open
                ? `${isTitle ? "" : "20px "}minmax(0, 1fr) auto`
                : "minmax(0, 1fr)",
              columnGap: 1,
              alignItems: "center",
              width: `calc(100% - ${highlightInset}px)`,
              minWidth: 0,
              minHeight: isTitle ? 40 : 38,
              margin: `0 0 0 ${highlightInset}px`,
              pl: open ? `${10 + level * 12 - highlightInset}px` : 0,
              pr: open ? 1.25 : 0,
              py: 0.75,
              borderInlineStart: `2px solid ${isActive ? activeColor : "transparent"}`,
              color: isActive ? activeColor : textColor,
              backgroundColor: isActive ? activeBackground : reportMenu ? REPORT_BACKGROUND : "transparent",
              textAlign: open ? "left" : "center",
              "&:hover, &.Mui-focusVisible": {
                backgroundColor: isActive ? activeBackground : hoverBackground,
                borderColor: "transparent",
                borderInlineStartColor: isActive ? activeColor : "transparent",
              },
              "&:focus:not(:focus-visible):not(.Mui-focusVisible)": {
                outline: "none",
              },
              "&.Mui-focusVisible": {
                outline: `2px solid ${activeColor}`,
                outlineOffset: "-2px",
              },
            }}
          >
            {(!open || !isTitle) && Icon && (
              <Box component="span" aria-hidden="true" sx={{
                gridColumn: 1,
                gridRow: 1,
                display: "grid",
                placeItems: "center",
                "& > img, & > svg": { display: "block", width: 20, height: 20 },
              }}>
                {typeof Icon === "string" ? <img src={Icon} alt="" /> : <Icon />}
              </Box>
            )}

            {(open || !Icon) && (
              <Typography component="span" sx={{
                gridColumn: open && !isTitle ? 2 : 1,
                gridRow: 1,
                minWidth: 0,
                fontSize: isTitle ? "0.8125rem" : "0.875rem",
                fontWeight: isTitle ? 700 : children || isActive ? 600 : 500,
                lineHeight: 1.35,
                whiteSpace: "normal",
                overflowWrap: "anywhere",
              }}>
                {open ? item.title : item.title[0]}
              </Typography>
            )}

            {open && (count != null || children) && (
              <Box component="span" sx={{
                gridColumn: -2,
                gridRow: 1,
                display: "flex",
                alignItems: "center",
                justifySelf: "end",
                gap: 0.75,
              }}>
                {count != null && (
                  <Chip
                    component="span"
                    label={count}
                    title={String(count)}
                    size="small"
                    sx={{
                      minWidth: 24,
                      maxWidth: 80,
                      height: 22,
                      fontVariantNumeric: "tabular-nums",
                      backgroundColor: alpha(textColor, 0.1),
                      color: textColor,
                    }}
                  />
                )}
                {children && (
                  <Box component="span" aria-hidden="true" sx={{
                    width: 20,
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                  }}>
                    <ChevronRight size={16} style={{
                      transform: isExpanded ? "rotate(90deg)" : undefined,
                      transition: "transform 180ms ease",
                    }} />
                  </Box>
                )}
              </Box>
            )}
          </ListItemButton>
        </Tooltip>

        {children && open && (
          <Collapse id={childrenId} in={isExpanded} timeout="auto" unmountOnExit>
            <List disablePadding>{children.map((child) => renderMenuItem(child, level + 1))}</List>
          </Collapse>
        )}
      </ListItem>
    );
  };

  return (
    <Drawer
      variant={isMobile ? "temporary" : "permanent"}
      open={open}
      onClose={onClose}
      sx={{
        width: open ? DRAWER_WIDTH : COLLAPSED_WIDTH,
        maxWidth: "100vw",
        flexShrink: 0,
        boxSizing: "border-box",
        "& .MuiDrawer-paper": {
          width: open ? DRAWER_WIDTH : COLLAPSED_WIDTH,
          maxWidth: "100vw",
          transition: theme.transitions.create("width", {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflow: "hidden",
          borderRight: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.custom.background,
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <Box aria-hidden="true" sx={{ ...theme.mixins.toolbar, flexShrink: 0 }} />
      {open && (
        <Box
          sx={{
            px: 1.5,
            py: 1.5,
            flexShrink: 0,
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
            <Search size={18} aria-hidden="true" style={{ marginRight: 8, opacity: 0.5, flexShrink: 0 }} />
            <InputBase
              placeholder="Search menu..."
              value={search.query}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoComplete="off"
              inputProps={{ "aria-label": "Search sidebar menu" }}
              sx={{
                flex: 1,
                minWidth: 0,
                fontSize: "0.875rem",
                "& .MuiInputBase-input": {
                  padding: "4px 0",
                },
              }}
            />
          </Box>
        </Box>
      )}
      <Box
        component="nav"
        aria-label="Sidebar menu"
        sx={{
          flex: 1,
          minHeight: 0,
          overflowX: "hidden",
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
        <List disablePadding sx={{ px: open ? 1 : 0.75, py: 1 }}>
          {filteredItems.map((item) => renderMenuItem(item))}
        </List>
      </Box>
    </Drawer>
  );
};

Sidebar.propTypes = {
  open: PropTypes.bool.isRequired,
  items: PropTypes.array.isRequired,
  onOpen: PropTypes.func.isRequired,
  onClose: PropTypes.func,
};
