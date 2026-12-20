import { forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import PropTypes from "prop-types";
import { selectCustomPages, setPages } from "../../../../../reducers/pagesReducer.js";
import {
    alpha,
    Box,
    Button,
    Chip,
    DialogActions,
    DialogContent,
    DialogTitle,
    Fade,
    FormControl,
    FormControlLabel,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Modal,
    Paper,
    Select,
    Switch,
    Tab,
    Tabs,
    TextField,
    Typography,
} from "@mui/material";
import { Delete, DragIndicator, InfoOutlined } from "@mui/icons-material";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { selectAllThemeData, selectSelectedPalette } from "../../../../../reducers/palletteReducer.js";
import { useParams } from "react-router-dom";
import getTemplateName from "../../../../../utils/getTemplateName.js";
import EditableTopBar from "../EditableTopBar.jsx";
import { indexProps } from "./EditableHeader.type.js";
import { DEFAULT_PAGE_OPTIONS } from "../../homePageDefaults.js";
import SettingSwitch from "../SettingSwitch.jsx";
import { buildCentralLogoImage } from "../../../../../utils/logoSettings.js";

const components = {
    default: lazy(() => import("./template/EditableHeader.default.jsx")),
    black: lazy(() => import("./template/EditableHeader.black.jsx")),
    modern: lazy(() => import("./template/EditableHeader.modern.jsx")),
    classic: lazy(() => import("./template/EditableHeader.classic.jsx")),
    minimalist: lazy(() => import("./template/EditableHeader.minimalist.jsx")),
};

const ABOUT_PAGE_PATHS = new Set(["about", "about-us"]);

const isAboutPageItem = (item = {}) => {
    const normalizedPath = item.path?.toLowerCase().trim();
    const normalizedName = item.name?.toLowerCase().trim();
    if (ABOUT_PAGE_PATHS.has(normalizedPath)) return true;
    return !normalizedPath && (normalizedName === "about" || normalizedName === "about us");
};

const shouldCreateDynamicPage = (item = {}) => Boolean(item.isCustomPage || isAboutPageItem(item));

const AddNewNavItemModal = ({ open, onClose, handleBtnClick }) => {
    const [selectedPage, setSelectedPage] = useState(DEFAULT_PAGE_OPTIONS[0]);
    const [pageName, setPageName] = useState("");

    const canAdd = (pageName && pageName.trim() !== "") || !!selectedPage;

    return (
        <Modal open={open} onClose={onClose} sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Paper sx={{ width: { xs: "90%", sm: "400px" }, maxWidth: "400px", maxHeight: "calc(100vh - 24px)", overflowY: "auto", p: 3, borderRadius: 2 }}>
                <DialogTitle
                    sx={{
                        p: 0, mb: 2, fontSize: "1.25rem", fontWeight: "bold",
                    }}
                >
                    Add Nav Item
                </DialogTitle>
                <DialogContent sx={{ padding: "8px 0", display: "flex", flexDirection: "column", gap: 2 }}>
                    <FormControl fullWidth sx={{ mt: 2 }}>
                        <InputLabel id="add-nav-page-type-label">Page Type</InputLabel>
                        <Select
                            labelId="add-nav-page-type-label"
                            value={selectedPage?.id || ""}
                            label="Page Type"
                            onChange={(e) => {
                                const id = e.target.value;
                                setSelectedPage(DEFAULT_PAGE_OPTIONS.find((p) => p.id === id) || null);
                            }}
                        >
                            {DEFAULT_PAGE_OPTIONS.map((p) => (
                                <MenuItem value={p.id} key={p.id}>{p.name}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <TextField
                        variant="outlined"
                        label="Page Name (optional to override)"
                        value={pageName}
                        onChange={(e) => setPageName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 0, gap: 1 }}>
                    <Button variant="outlined" sx={{ borderColor: "#ccc", color: "#666" }} onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={() => {
                            const name = pageName?.trim() ? pageName.trim() : selectedPage?.name;
                            const path =
                                (pageName?.trim() ? pageName.trim().toLowerCase().replace(/\s+/g, "-") : selectedPage?.path) ||
                                `page-${Date.now()}`;
                            handleBtnClick(name, path, true, shouldCreateDynamicPage({ ...selectedPage, name, path }));
                        }}
                        variant="contained"
                        disabled={!canAdd}
                    >
                        Add
                    </Button>
                </DialogActions>
            </Paper>
        </Modal>
    );
};

const EditableHeader = forwardRef(function EditableHeader(
    { isEditMode = false, headerData, setHeaderData, selectedColorPalette: propPalette, templateName: propTemplateName },
    ref
) {
    const dispatch = useDispatch();
    const reduxPages = useSelector(selectCustomPages) || [];
    const reduxPalette = useSelector(selectSelectedPalette);
    const selectedColorPalette = propPalette || reduxPalette;
    const allThemeData = useSelector(selectAllThemeData);
    const centralLogoImage = buildCentralLogoImage(allThemeData?.logoSettings, null);
    const [tempData, setTempData] = useState({
        logo: null,
        navItems: [],
        showTopBar: true,
        showNavigation: true,
        showAllCategories: false,
        allCategoriesText: "All Categories",
        navLayout: "categories-left",
        logoText: "",
        showLogoText: false,
        loginText: "",
        cartText: "",
        supportPhone: "+1 (800) 555-0199",
        shippingNotice: "Free Express Delivery on orders over $50",
        trackOrderText: "Track Order",
        helpSupportText: "Help & Support",
    });
    const [isAddNavItemModalOpen, setIsAddNavItemModalOpen] = useState(false);
    const mountedRef = useRef(false);
    const lastDispatchedPathsRef = useRef("");
    const { templateId } = useParams();
    const templateName = propTemplateName || getTemplateName(templateId);
    const isClassic = templateName === "classic";
    const isModernOrBlack = templateName === "modern" || templateName === "black";
    const SelectedComponent = components[templateName] || components.default;
    const [tab, setTab] = useState(0);
    const handleChange = (_event, newValue) => {
        setTab(newValue);
    };

    const normalizeNavItems = (items = []) => {
        return items.map((item, i) => ({
            ...item,
            id: item.id ? String(item.id) : `tmp-${i}-${Date.now()}`,
            visible: typeof item.visible === "boolean" ? item.visible : true,
            isCustomPage: shouldCreateDynamicPage(item),
            name: item.name || `Nav ${i + 1}`,
            path: item.path || `path-${i}`,
        }))
    }

    const computeCustomPagesFromNav = (navItems = []) =>
        (navItems || [])
            .filter((it) => it.isCustomPage)
            .map((it, idx) => ({
                id: it.path ? `cp-${it.path}` : `cp-${Date.now()}-${idx}`,
                name: it.name,
                path: it.path,
                visible: typeof it.visible === "boolean" ? it.visible : true,
                component: it.path ? `CustomPage_${it.path}` : `CustomPage_${Date.now()}_${idx}`,
            }));

    const pagePathsKey = (pages = []) => (pages || []).map((p) => p.path).sort().join("|");

    useEffect(() => {
        const headerLogoObj =
            headerData?.logo && typeof headerData.logo === "string"
                ? { name: headerData.logo, file: null, preview: headerData.logo }
                : headerData?.logo || null;
        const logoObj = centralLogoImage.name ? centralLogoImage : headerLogoObj;

        const navItemsWithId = normalizeNavItems(headerData?.navItems || []);

        setTempData((prev) => ({
            ...prev,
            ...headerData,
            logo: logoObj,
            navItems: navItemsWithId,
            showLogoText:
                typeof headerData?.showLogoText === "boolean"
                    ? headerData.showLogoText
                    : Boolean(headerData?.logoText),
            logoText: headerData?.logoText !== undefined ? headerData.logoText : prev.logoText,
            loginText: headerData?.loginText || prev.loginText,
            cartText: headerData?.cartText || prev.cartText,
            allCategoriesText: headerData?.allCategoriesText || prev.allCategoriesText,
            supportPhone: headerData?.supportPhone || prev.supportPhone,
            shippingNotice: headerData?.shippingNotice || prev.shippingNotice,
            trackOrderText: headerData?.trackOrderText || prev.trackOrderText,
            helpSupportText: headerData?.helpSupportText || prev.helpSupportText,
        }));

        mountedRef.current = true;
    }, [
        headerData?.navItems?.length,
        headerData?.logo,
        centralLogoImage.name,
        centralLogoImage.preview,
        headerData?.showNavigation,
        headerData?.showTopBar,
        headerData?.showLogoText,
        headerData?.navLayout,
        headerData?.allCategoriesText,
        headerData?.logoText,
        headerData?.loginText,
        headerData?.cartText,
        headerData?.supportPhone,
        headerData?.shippingNotice,
        headerData?.trackOrderText,
        headerData?.helpSupportText,
    ]);

    useEffect(() => {
        if (!mountedRef.current) return;

        const customPages = computeCustomPagesFromNav(tempData?.navItems || []);
        const key = pagePathsKey(customPages);
        const reduxKey = pagePathsKey(reduxPages);

        if (key === reduxKey || key === lastDispatchedPathsRef.current) {
            lastDispatchedPathsRef.current = key;
            return;
        }

        dispatch(setPages(customPages));
        lastDispatchedPathsRef.current = key;
    }, [tempData?.navItems, reduxPages.length]);

    useEffect(() => {
        if (!mountedRef.current) return;
        if (!reduxPages || reduxPages.length === 0) return;

        setHeaderData((prev) => {
            const existing = new Set((prev?.navItems || []).map((n) => n.path));
            const toAdd = reduxPages
                .filter((rp) => rp && rp.path && !existing.has(rp.path))
                .map((rp) => ({
                    id: `nav-${rp.path}-${Date.now()}`,
                    name: rp.name,
                    path: rp.path,
                    visible: typeof rp.visible === "boolean" ? rp.visible : true,
                    isCustomPage: true,
                }));

            if (toAdd.length === 0) return prev;
            return { ...prev, navItems: [...(prev?.navItems || []), ...toAdd] };
        });
    }, [reduxPages]);

    const handleDragEnd = (result) => {
        if (!result.destination) return;
        setTempData((prev) => {
            const items = Array.from(prev.navItems || []);
            const [moved] = items.splice(result.source.index, 1);
            items.splice(result.destination.index, 0, moved);
            return { ...prev, navItems: items };
        });
    };

    const handleNavItemChange = (id, field, value) => {
        setTempData((prev) => {
            const updated = (prev.navItems || []).map((item) => (item.id === id ? { ...item, [field]: value } : item));
            return { ...prev, navItems: updated };
        });
    };

    const removeNavItemById = (itemId) => {
        setTempData((prev) => ({ ...prev, navItems: (prev.navItems || []).filter((item) => item.id !== itemId) }));
    };

    const handleInputChange = (field, value) => {
        setTempData((prev) => ({ ...prev, [field]: value }));
    };

    const handelAddNewNavItem = (name, path, visible = true, isCustomPage = false) => {
        setTempData((prev) => {
            const exists = (prev.navItems || []).some((n) => n.path === path);
            if (exists) return prev;
            const navItem = {
                id: `nav-${path}-${Date.now()}`,
                name, path, visible, isCustomPage,
            };
            return { ...prev, navItems: [...(prev.navItems || []), navItem] };
        });
        setIsAddNavItemModalOpen(false);
    };

    const handleSave = () => {
        setHeaderData({ ...tempData, logo: centralLogoImage.name ? centralLogoImage : tempData.logo });
    };

    const handleCancel = () => {
        setTempData((prev) => ({
            ...prev,
            ...headerData,
            showLogoText:
                typeof headerData?.showLogoText === "boolean"
                    ? headerData.showLogoText
                    : Boolean(headerData?.logoText),
            navItems: normalizeNavItems(headerData?.navItems || []),
            logo: centralLogoImage.name
                ? centralLogoImage
                : headerData?.logo && typeof headerData.logo === "string"
                    ? { name: headerData.logo, file: null, preview: headerData.logo }
                    : headerData?.logo || null,
        }));
    };

    useImperativeHandle(ref, () => ({
        handleSave,
        handleCancel,
        getTempData: () => tempData,
    }));

    return (
        <Suspense fallback={<Box sx={{ minHeight: 200 }} />}>
            <AddNewNavItemModal
                open={isAddNavItemModalOpen}
                onClose={() => setIsAddNavItemModalOpen(false)}
                handleBtnClick={handelAddNewNavItem}
            />

            {isEditMode ? (

                <Paper elevation={3} sx={{ p: { xs: 1.5, sm: 3 }, mb: 2 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                        <Typography variant="h6">Edit Header Section</Typography>
                    </Box>

                    <Box sx={{ mb: 4 }}>
                        <Typography variant="subtitle1" gutterBottom>
                            Live Preview
                        </Typography>
                        <Box sx={{
                            border: "2px dashed #ccc",
                            borderRadius: 2,
                            overflow: "hidden",
                            backgroundColor: "#fafafa",
                            position: "relative"
                        }}>
                            <SelectedComponent tempData={tempData} selectedColorPalette={selectedColorPalette} />
                        </Box>
                    </Box>
                    <Box sx={{ width: "100%", backgroundColor: "#f3f4f6", borderRadius: 1, p: 0.5 }}>
                        <Tabs
                            value={tab}
                            onChange={handleChange}
                            variant="fullWidth"
                            TabIndicatorProps={{ sx: { display: "none" } }}
                            sx={{ minHeight: 40 }}
                        >
                            <Tab
                                disableRipple
                                label="Header Setting"
                                value={0}
                                sx={{
                                    minHeight: 40,
                                    borderRadius: 1,
                                    textTransform: "none",
                                    "&:focus": { outline: "none" },
                                    "&.Mui-focusVisible": { outline: "none" },
                                    "&.Mui-selected": {
                                        backgroundColor: "#fff",
                                        color: "text.primary",
                                        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                                    },
                                }}
                            />
                            <Tab
                                disableRipple
                                label="Top Bar Setting"
                                value={1}
                                sx={{
                                    minHeight: 40,
                                    borderRadius: 1,
                                    textTransform: "none",
                                    "&:focus": { outline: "none" },
                                    "&.Mui-focusVisible": { outline: "none" },
                                    "&.Mui-selected": {
                                        backgroundColor: "#fff",
                                        color: "text.primary",
                                        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                                    },
                                }}
                            />
                        </Tabs>
                    </Box>


                    <Fade in timeout={300} key={tab}>
                        <Box sx={{ mt: 2 }}>
                            {tab === 0 && (
                                <Grid container spacing={3}>
                                    <Grid item xs={12} md={4}>
                                        <Typography variant="subtitle1" marginBottom={3}>Header Settings</Typography>

                                        {isModernOrBlack ? (
                                            <>
                                                <SettingSwitch
                                                    label="Display Shop Name / Logo Text"
                                                    checked={!!tempData?.showLogoText}
                                                    onChange={(e) => handleInputChange("showLogoText", e.target.checked)}
                                                />
                                                {tempData?.showLogoText && (
                                                    <TextField
                                                        fullWidth
                                                        label="Company Name"
                                                        value={tempData?.logoText || ""}
                                                        onChange={(e) => handleInputChange("logoText", e.target.value)}
                                                        size="small"
                                                        sx={{ mb: 1.5 }}
                                                    />
                                                )}
                                            </>
                                        ) : (
                                            <TextField fullWidth label="Logo Text / Company Name"
                                                value={tempData?.logoText || ""}
                                                onChange={(e) => handleInputChange("logoText", e.target.value)}
                                                size="small" sx={{ mb: 1.5 }} />
                                        )}
                                        <TextField fullWidth label="Login Button Text" value={tempData?.loginText || ""}
                                            onChange={(e) => handleInputChange("loginText", e.target.value)}
                                            size="small" sx={{ mb: 1.5 }} />
                                        <TextField fullWidth label="Cart Button Text" value={tempData?.cartText || ""}
                                            onChange={(e) => handleInputChange("cartText", e.target.value)}
                                            size="small" sx={{ mb: 1.5 }} />

                                        {!isClassic && (
                                            <TextField fullWidth label="All Categories Button Text"
                                                value={tempData?.allCategoriesText || ""}
                                                onChange={(e) => handleInputChange("allCategoriesText", e.target.value)}
                                                disabled={!tempData?.showAllCategories} size="small" sx={{ mb: 1.5 }} />
                                        )}

                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 2,
                                                p: 1.5,
                                                mb: 2,
                                                border: "1px solid",
                                                borderColor: "divider",
                                                borderRadius: 2,
                                                bgcolor: "#f8fafc",
                                            }}
                                        >
                                            {tempData?.logo?.preview ? (
                                                <Box
                                                    component="img"
                                                    src={tempData.logo.preview}
                                                    alt="logo-preview"
                                                    sx={{
                                                        width: 72,
                                                        height: 56,
                                                        objectFit: "contain",
                                                        border: "1px solid",
                                                        borderColor: "divider",
                                                        borderRadius: 1.5,
                                                        bgcolor: "white",
                                                        boxShadow: "0 1px 2px rgba(15, 23, 42, 0.08)",
                                                    }}
                                                />
                                            ) : (
                                                <Box
                                                    sx={{
                                                        width: 72,
                                                        height: 56,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        bgcolor: "white",
                                                        border: "1px dashed",
                                                        borderColor: "#cbd5e1",
                                                        borderRadius: 1.5,
                                                        color: "#64748b",
                                                        fontSize: 11,
                                                        textAlign: "center",
                                                        px: 1,
                                                    }}
                                                >
                                                    Logo
                                                </Box>
                                            )}

                                            <Box sx={{ flex: 1 }}>
                                                <Typography
                                                    variant="body2"
                                                    sx={{ fontWeight: 600, color: "#0f172a" }}
                                                >
                                                    Header Logo
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: "#64748b" }}>
                                                    Managed from Logo Settings
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <SettingSwitch
                                            label={'Show Top Bar'}
                                            checked={!!tempData?.showTopBar}
                                            onChange={(e) => handleInputChange("showTopBar", e.target.checked)}
                                        />

                                        {!isClassic && (
                                            <SettingSwitch
                                                label="Show All Categories Button"
                                                checked={!!tempData?.showAllCategories}
                                                onChange={(e) => handleInputChange("showAllCategories", e.target.checked)}
                                            />
                                        )}

                                        <SettingSwitch
                                            label="Show Navigation Menu"
                                            checked={!!tempData?.showNavigation}
                                            onChange={(e) => handleInputChange("showNavigation", e.target.checked)}
                                        />

                                        <SettingSwitch
                                            label="Sticky Header Position"
                                            checked={tempData?.position !== "static"}
                                            onChange={(e) => handleInputChange("position", e.target.checked ? "sticky" : "static")}
                                        />

                                        {!isClassic && (
                                            <SettingSwitch
                                                label="Categories Button on Right"
                                                checked={tempData?.navLayout === "categories-right"}
                                                onChange={(e) => handleInputChange("navLayout", e.target.checked ? "categories-right" : "categories-left")}
                                            />
                                        )}

                                        <FormControl fullWidth size="small" sx={{ mt: 1.5, mb: 1 }}>
                                            <InputLabel id="header-style-select-label">Header Visual Style</InputLabel>
                                            <Select
                                                labelId="header-style-select-label"
                                                value={tempData?.style || "modern"}
                                                label="Header Visual Style"
                                                onChange={(e) => handleInputChange("style", e.target.value)}
                                            >
                                                <MenuItem value="modern">Modern Glassmorphic</MenuItem>
                                                <MenuItem value="default">Classic Light</MenuItem>
                                                <MenuItem value="minimal">Minimal Compact</MenuItem>
                                            </Select>
                                        </FormControl>

                                        <FormControl fullWidth size="small" sx={{ mt: 1.5, mb: 1.5 }}>
                                            <InputLabel id="max-nav-items-label">Max Directly Visible Nav Items</InputLabel>
                                            <Select
                                                labelId="max-nav-items-label"
                                                value={tempData?.maxVisibleNavItems ?? 3}
                                                label="Max Directly Visible Nav Items"
                                                onChange={(e) => handleInputChange("maxVisibleNavItems", Number(e.target.value))}
                                            >
                                                <MenuItem value={2}>2 Items (Ultra-Minimalist)</MenuItem>
                                                <MenuItem value={3}>3 Items (Recommended)</MenuItem>
                                                <MenuItem value={4}>4 Items</MenuItem>
                                                <MenuItem value={5}>5 Items</MenuItem>
                                                <MenuItem value={999}>All Items (No Dropdown)</MenuItem>
                                            </Select>
                                        </FormControl>

                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Dropdown Menu Button Label"
                                            value={tempData?.moreMenuLabel || "More"}
                                            onChange={(e) => handleInputChange("moreMenuLabel", e.target.value)}
                                            helperText="Items beyond the limit will appear inside this dropdown"
                                            sx={{ mb: 1.5 }}
                                        />

                                    </Grid>

                                    <Grid item xs={12} md={8}>
                                        <Box sx={{ mb: 2 }}>
                                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.2 }}>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                                    Navigation Items
                                                </Typography>
                                                {Array.isArray(tempData?.navItems) && (
                                                    <Chip
                                                        label={`${tempData.navItems.length} ${tempData.navItems.length === 1 ? "item" : "items"}`}
                                                        size="small"
                                                        variant="outlined"
                                                        sx={{
                                                            height: 22,
                                                            fontSize: "0.75rem",
                                                            fontWeight: 500,
                                                            borderColor: "divider",
                                                            color: "text.secondary",
                                                        }}
                                                    />
                                                )}
                                            </Box>

                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "flex-start",
                                                    gap: 1.5,
                                                    p: 1.5,
                                                    borderRadius: 2,
                                                    bgcolor: (theme) =>
                                                        theme.palette.mode === "dark"
                                                            ? alpha(theme.palette.info.dark, 0.15)
                                                            : alpha(theme.palette.info.main, 0.05),
                                                    border: (theme) => `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        width: 28,
                                                        height: 28,
                                                        borderRadius: "50%",
                                                        bgcolor: (theme) => alpha(theme.palette.info.main, 0.12),
                                                        color: "info.main",
                                                        flexShrink: 0,
                                                        mt: "2px",
                                                    }}
                                                >
                                                    <InfoOutlined sx={{ fontSize: 18 }} />
                                                </Box>
                                                <Box sx={{ flex: 1 }}>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            fontSize: "0.85rem",
                                                            fontWeight: 500,
                                                            color: "text.primary",
                                                            lineHeight: 1.5,
                                                        }}
                                                    >
                                                        Pages added using the{" "}
                                                        <Box
                                                            component="span"
                                                            sx={{
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                                                                color: "primary.main",
                                                                border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                                                                borderRadius: "4px",
                                                                px: 0.8,
                                                                py: 0.1,
                                                                fontSize: "0.75rem",
                                                                fontWeight: 600,
                                                                verticalAlign: "middle",
                                                                mx: 0.25,
                                                            }}
                                                        >
                                                            Add Page
                                                        </Box>{" "}
                                                        button in the top bar section are displayed here.
                                                    </Typography>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            display: "block",
                                                            mt: 0.5,
                                                            fontSize: "0.78rem",
                                                            color: "text.secondary",
                                                            lineHeight: 1.4,
                                                        }}
                                                    >
                                                        You can edit page names and drag items to rearrange their display order in this section.
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Box>

                                        <DragDropContext onDragEnd={handleDragEnd}>
                                            <Droppable droppableId="nav-items">
                                                {(provided) => (
                                                    <Box {...provided.droppableProps} ref={provided.innerRef} sx={{
                                                        minHeight: 300,
                                                        border: "2px dashed #ccc",
                                                        p: 2,
                                                        borderRadius: 1
                                                    }}>
                                                        {(tempData?.navItems || []).map((item, index) => (
                                                            <Draggable key={String(item.id)}
                                                                draggableId={String(item.id)} index={index}>
                                                                {(provided, snapshot) => (
                                                                    <Box
                                                                        ref={provided.innerRef}
                                                                        {...provided.draggableProps}
                                                                        sx={{
                                                                            mb: 2,
                                                                            p: 2,
                                                                            border: "1px solid #ddd",
                                                                            borderRadius: 1,
                                                                            backgroundColor: snapshot.isDragging ? "#f0f0f0" : "#fff",
                                                                            display: "flex",
                                                                            alignItems: "center",
                                                                            gap: 2,
                                                                            flexWrap: "wrap"
                                                                        }}
                                                                    >
                                                                        <Box {...provided.dragHandleProps}><DragIndicator /></Box>
                                                                        {index < (tempData?.maxVisibleNavItems ?? 3) ? (
                                                                            <Chip
                                                                                label={`#${index + 1} Visible`}
                                                                                size="small"
                                                                                color="success"
                                                                                variant="outlined"
                                                                                sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600 }}
                                                                            />
                                                                        ) : (
                                                                            <Chip
                                                                                label={`In "${tempData?.moreMenuLabel || "More"}" Menu`}
                                                                                size="small"
                                                                                color="default"
                                                                                variant="outlined"
                                                                                sx={{ height: 22, fontSize: "0.7rem", fontWeight: 500, bgcolor: "rgba(0,0,0,0.04)" }}
                                                                            />
                                                                        )}
                                                                        <TextField size="small" label="Name"
                                                                            value={item.name}
                                                                            onChange={(e) => handleNavItemChange(item.id, "name", e.target.value)}
                                                                            sx={{ flex: { xs: "1 1 100%", sm: 1 }, minWidth: 0 }} />
                                                                        <TextField
                                                                            size="small"
                                                                            label="Path"
                                                                            value={item.path}
                                                                            slotProps={{ input: { readOnly: true } }}
                                                                            sx={{ flex: { xs: "1 1 100%", sm: 1 }, minWidth: 0 }}
                                                                        />
                                                                        <FormControlLabel
                                                                            control={<Switch checked={!!item.visible}
                                                                                onChange={(e) => handleNavItemChange(item.id, "visible", e.target.checked)} />} />
                                                                        <IconButton size="small"
                                                                            onClick={() => removeNavItemById(item.id)}><Delete /></IconButton>
                                                                    </Box>
                                                                )}
                                                            </Draggable>
                                                        ))}
                                                        {(!tempData?.navItems || tempData.navItems.length === 0) && (
                                                            <Box sx={{
                                                                display: "flex",
                                                                flexDirection: "column",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                minHeight: 260,
                                                                textAlign: "center",
                                                                px: 2,
                                                            }}>
                                                                <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary", mb: 0.5 }}>
                                                                    No navigation items yet
                                                                </Typography>
                                                                <Typography variant="caption" sx={{ color: "text.secondary", maxWidth: 360, lineHeight: 1.5 }}>
                                                                    Click the <strong>+ Add Page</strong> button in the top bar section above to add your first page.
                                                                </Typography>
                                                            </Box>
                                                        )}
                                                        {provided.placeholder}
                                                    </Box>
                                                )}
                                            </Droppable>
                                        </DragDropContext>
                                    </Grid>
                                </Grid>
                            )}
                            {tab === 1 && (
                                <EditableTopBar
                                    isEditMode
                                    tempData={tempData}
                                    setTempData={setTempData}
                                />
                            )}
                        </Box>
                    </Fade>
                </Paper>
            ) : (
                <>
                    <SelectedComponent
                        tempData={tempData}
                        selectedColorPalette={selectedColorPalette}
                    />
                </>
            )}
        </Suspense>
    );
});


EditableHeader.displayName = "EditableHeader";
AddNewNavItemModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    handleBtnClick: PropTypes.func.isRequired,
};
EditableHeader.propTypes = indexProps;
EditableHeader.defaultProps = {
    isEditMode: false,
    headerData: {},
    setHeaderData: () => {
    },
};

export default EditableHeader;
