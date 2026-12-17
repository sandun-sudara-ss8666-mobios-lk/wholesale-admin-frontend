import { useLocation, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { removeNavItem, selectNavItems } from "../../../reducers/navigationReducer";
import {
    Box,
    Button,
    CircularProgress,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    IconButton,
    Modal,
    Paper,
    Tooltip,
    Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { ArrowBackIos, ArrowForwardIos, Cancel, Delete, Edit, Save, } from "@mui/icons-material";
import { createIcon } from "../../../utils/IconHelper";
import EditLoginCom from "../../../components/Template/LoginPage/index.jsx";
import EditSignupCom from "../../../components/Template/SignupPage/index.jsx";
import EditCartCom from "../../../components/Template/CartPage/EditCartCom";
import EditDynamicPageCom from "../../../components/Template/DynamicPage/EditDynamicPageCom.jsx";

import { createRef, useEffect, useMemo, useRef, useState } from "react";
import { selectAllThemeData, selectSelectedPalette, setAllThemeData, setSelectedPalette } from "../../../reducers/palletteReducer";
import { addPage, removePage, selectCustomPages, } from "../../../reducers/pagesReducer";
import EditProductCom from "../../../components/Template/ProductPage";
import EditForgetPasswordCom from "../../../components/Template/ForgetPassword/index.jsx";
import EditContactPageCom from "../../../components/Template/Contact-Page/index.jsx";
import EditTermsPageCom from "../../../components/Template/Terms-Page/index.jsx";
import EditPrivacyPolicyPageCom from "../../../components/Template/PrivacyPolicy-Page/index.jsx";
import NewPageCreatingModal from "./component/NewPageCreatingModal.jsx";
import { showAlterToast } from "../../../utils/swalHelper.js";
import EditHomeCom from "../../../components/Template/HomePage/index.jsx";
import EditNotFoundCom from "../../../components/Template/404-Page/index.jsx";
import EditPromotionPopupCom from "../../../components/Template/PromotionPopup/index.jsx";
import TemplateService from "../../../service/TemplateService.js";

const DEFAULT_PAGES = [
    {
        id: 1,
        name: "Login",
        component: "EditLoginCom",
        ComponentRef: EditLoginCom,
    },
    {
        id: 2,
        name: "SignUp",
        component: "EditSignupCom",
        ComponentRef: EditSignupCom,
    },
    {
        id: 3,
        name: "Home",
        component: "EditHomeCom",
        ComponentRef: EditHomeCom,
    },
    {
        id: 4,
        name: "Promotion Popup",
        component: "EditPromotionPopupCom",
        ComponentRef: EditPromotionPopupCom,
    },
    {
        id: 5,
        name: "Cart",
        component: "EditCartCom",
        ComponentRef: EditCartCom,
    },
    {
        id: 6,
        name: "Product",
        component: "EditProductCom",
        ComponentRef: EditProductCom,
    },
    {
        id: 7,
        name: "ContactPage",
        component: "EditContactPageCom",
        ComponentRef: EditContactPageCom,
    },
    {
        id: 10,
        name: "Terms & Conditions",
        component: "EditTermsPageCom",
        ComponentRef: EditTermsPageCom,
    },
    {
        id: 11,
        name: "Privacy Policy",
        component: "EditPrivacyPolicyPageCom",
        ComponentRef: EditPrivacyPolicyPageCom,
    },
    {
        id: 8,
        name: "NotFound",
        component: "EditNotFoundCom",
        ComponentRef: EditNotFoundCom,
    },
    {
        id: 9,
        name: "Forget Password",
        component: "EditForgetPasswordCom",
        ComponentRef: EditForgetPasswordCom,
    },
];

function EditLogin() {
    const theme = useTheme();
    const { templateId } = useParams();
    const location = useLocation();
    const dispatch = useDispatch();
    const vendorId = useSelector((state) => state.auth?.userData?.id);

    // Get data from both location state and Redux store
    const reduxSelectedPalette = useSelector(selectSelectedPalette);
    const allThemeData = useSelector(selectAllThemeData);

    const selectedTheme = location.state?.selectedTheme;
    const selectedColorPalette = reduxSelectedPalette;
    const tempId = location.state?.tempId;
    const tempColor = reduxSelectedPalette;
    const customPages = useSelector(selectCustomPages);
    const navItems = useSelector(selectNavItems);

    const [promotionSettings, setPromotionSettings] = useState(
        location.state?.promotionSettings || allThemeData?.promotionSettings || null
    );
    const [whatsAppFloatingSettings, setWhatsAppFloatingSettings] = useState(
        location.state?.whatsAppFloatingSettings ||
        allThemeData?.whatsAppFloatingSettings ||
        null
    );

    // Sync with Redux changes if any
    useEffect(() => {
        if (allThemeData?.promotionSettings) {
            setPromotionSettings(allThemeData.promotionSettings);
        }
        if (allThemeData?.whatsAppFloatingSettings) {
            setWhatsAppFloatingSettings(allThemeData.whatsAppFloatingSettings);
        }
    }, [allThemeData?.promotionSettings, allThemeData?.whatsAppFloatingSettings]);

    // Fallback: fetch main theme settings if not already provided via location.state or Redux
    useEffect(() => {
        if (!vendorId) return;
        const fetchMainSettings = async () => {
            try {
                const response = await TemplateService.templateView({
                    vendor_id: vendorId,
                    path: "main",
                });
                const data = response?.data?.data;
                if (data?.components) {
                    const settings = data.components.reduce((acc, item) => {
                        const key = Object.keys(item)[0];
                        acc[key] = item[key];
                        return acc;
                    }, {});
                    if (settings.promotionSettings) {
                        setPromotionSettings(settings.promotionSettings);
                    } else {
                        setPromotionSettings({ is_active: false, type: "SPIN_WHEEL" });
                    }
                    if (settings.whatsAppFloatingSettings) {
                        setWhatsAppFloatingSettings(settings.whatsAppFloatingSettings);
                    }
                    if (!allThemeData?.fontSettings) {
                        dispatch(setAllThemeData(settings));
                    }
                    if (!reduxSelectedPalette && settings.selectedPalette) {
                        dispatch(setSelectedPalette(settings.selectedPalette));
                    }
                }
            } catch (err) {
                console.error("Error fetching main settings in EditLogin:", err);
            }
        };
        if (promotionSettings === null || !allThemeData?.fontSettings || !reduxSelectedPalette) {
            fetchMainSettings();
        }
    }, [vendorId, promotionSettings, allThemeData, reduxSelectedPalette, dispatch]);

    const isPromotionActive = Boolean(promotionSettings?.is_active);

    const activeDefaultPages = useMemo(() => {
        if (isPromotionActive) {
            return DEFAULT_PAGES;
        }
        return DEFAULT_PAGES.filter((page) => page.component !== "EditPromotionPopupCom");
    }, [isPromotionActive]);

    const initialPages = useMemo(() => {
        const initialIsActive = Boolean(
            (location.state?.promotionSettings || allThemeData?.promotionSettings)?.is_active
        );
        return initialIsActive
            ? DEFAULT_PAGES
            : DEFAULT_PAGES.filter((page) => page.component !== "EditPromotionPopupCom");
    }, [location.state?.promotionSettings, allThemeData?.promotionSettings]);

    const [pages, setPages] = useState(initialPages);

    // Initialize state with Login template as default
    const [selectedTemplate, setSelectedTemplate] = useState(pages[0]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isEditMode, setIsEditMode] = useState(false);
    const [addPageModalOpen, setAddPageModalOpen] = useState(false);
    const [newPageName, setNewPageName] = useState("New Page");
    const [deletePageModalOpen, setDeletePageModalOpen] = useState(false);
    const [pageToDelete, setPageToDelete] = useState(null);
    const [isPublishing, setIsPublishing] = useState(false);

    // --- FIX: Added State to track a page that is currently being created ---
    const [pendingPageId, setPendingPageId] = useState(null);

    // Track hero/poster images for thumbnail preview synchronization
    const [pageHeroImages, setPageHeroImages] = useState({});

    const handleContentChange = (pageComponent, data) => {
        if (data?.heroImage) {
            setPageHeroImages((prev) => ({
                ...prev,
                [pageComponent]: data.heroImage,
            }));
        }
    };

    // Horizontal (mobile) navigation helpers
    const goToPrevious = () => {
        setCurrentIndex((prev) => {
            if (!pages.length) return 0;
            const next = (prev - 1 + pages.length) % pages.length;
            setSelectedTemplate(pages[next]);
            return next;
        });
    };

    const goToNext = () => {
        setCurrentIndex((prev) => {
            if (!pages.length) return 0;
            const next = (prev + 1) % pages.length;
            setSelectedTemplate(pages[next]);
            return next;
        });
    };
    const thumbnailScrollRef = useRef(null);
    const loginRef = useRef(null);
    const signupRef = useRef(null);
    const homeRef = useRef(null);
    const promotionPopupRef = useRef(null);
    const cartRef = useRef(null);
    const productRef = useRef(null);
    const notFoundComRef = useRef(null);
    const forgetPasswordRef = useRef(null);
    const contactPageRef = useRef(null);
    const termsPageRef = useRef(null);
    const privacyPolicyPageRef = useRef(null);

    const componentRefs = {
        EditLoginCom: loginRef,
        EditSignupCom: signupRef,
        EditHomeCom: homeRef,
        EditPromotionPopupCom: promotionPopupRef,
        EditCartCom: cartRef,
        EditProductCom: productRef,
        EditNotFoundCom: notFoundComRef,
        EditForgetPasswordCom: forgetPasswordRef,
        EditContactPageCom: contactPageRef,
        EditTermsPageCom: termsPageRef,
        EditPrivacyPolicyPageCom: privacyPolicyPageRef,
    };
    // dynamic refs for custom pages
    const dynamicRefs = useRef({});

    const getRefByName = (name) => {
        return componentRefs[name] || dynamicRefs.current[name];
    };


    const handleThumbnailClick = (thumbImg) => {
        setSelectedTemplate(thumbImg);
    };


    const handleAddPage = () => {
        setNewPageName("New Page");
        setAddPageModalOpen(true);
    };


    // --- FIX: Modified handleCreatePage to use pendingPageId ---
    const handleCreatePage = (pageName, path, visible) => {
        const ts = Date.now();
        dispatch(
            addPage({
                id: ts,
                name: pageName,
                path: path,
                component: `CustomPage_${ts}`,
                visible: visible,
            })
        );

        // We still need to create the ref immediately so it's ready when the page renders
        const newComponentKey = `CustomPage_${ts}`;
        dynamicRefs.current[newComponentKey] = createRef();

        const ref = getRefByName("EditHomeCom");
        if (ref && ref.current) {
            ref.current.changeIsChanged(true)
            ref.current.handleSaveChanges()
        }

        // Instead of trying to set index/template here (where 'pages' is old),
        // we set a flag to wait for this ID to appear in the pages list.
        setPendingPageId(ts);

        setAddPageModalOpen(false);
    };

    // --- FIX: Added Effect to handle the delayed selection of new pages ---
    useEffect(() => {
        if (pendingPageId && pages.length > 0) {
            const newPageIndex = pages.findIndex((p) => p.id === pendingPageId);
            if (newPageIndex !== -1) {
                // The new page has arrived in the array!
                setCurrentIndex(newPageIndex);
                setSelectedTemplate(pages[newPageIndex]);
                // Clear the flag
                setPendingPageId(null);
            }
        }
    }, [pages, pendingPageId]);



    const handleCancelAddPage = () => {
        setAddPageModalOpen(false);
        setNewPageName("New Page");
    };


    const handleDeletePage = (pageToDelete) => {
        // Don't allow deleting built-in pages
        if (!pageToDelete.component.startsWith("CustomPage_")) {
            alert("Cannot delete built-in template pages");
            return;
        }

        // Open modal instead of window.confirm
        setPageToDelete(pageToDelete);
        setDeletePageModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!pageToDelete) return;

        if (pageToDelete.isCustomPage) {
            dispatch(removePage(pageToDelete.id));
            dispatch(removeNavItem(`nav-${pageToDelete.id}`));
        }
        // local selection adjustment logic stays (ThumbnailImages rebuilds from redux)
        setDeletePageModalOpen(false);
        setPageToDelete(null);
    };

    const handleCancelDelete = () => {
        setDeletePageModalOpen(false);
        setPageToDelete(null);
    };


    // Local handlers for the header edit controls near Publish
    const handleEditMode = (e) => {
        // stop propagation in case parent containers intercept clicks
        try {
            e?.stopPropagation?.();
        } catch (err) {
            // ignore
        }
        console.log("Parent handleEditMode invoked");
        setIsEditMode(true);

        // Try to tell the selected child to enter edit mode as well
        const childRef = getRefByName(selectedTemplate?.component);
        if (
            childRef &&
            childRef.current &&
            typeof childRef.current.handleEditMode === "function"
        ) {
            try {
                childRef.current.handleEditMode();
            } catch (err) {
                console.error("Error invoking child handleEditMode:", err);
            }
        }
    };

    const handleCancelChanges = () => {
        // simply exit edit mode; child components should respect isEditMode prop
        setIsEditMode(false);
        const childRef = getRefByName(selectedTemplate?.component);
        if (
            childRef &&
            childRef.current &&
            typeof childRef.current.handleCancelChanges === "function"
        ) {
            try {
                childRef.current.handleCancelChanges();
            } catch (err) {
                console.error("Error invoking child handleCancelChanges:", err);
            }
        } else {
            console.log("no function")
        }
    };

    // Helper to render a static thumbnail image for a template
    const renderThumbnailContent = (thumbImg, isMobile = false) => {
        const ComponentToRender = thumbImg.ComponentRef;
        return (
            <Box
                sx={{
                    width: "100%",
                    height: isMobile ? "120px" : "95px",
                    borderRadius: 1,
                    overflow: "hidden",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#fff",
                }}
            >
                {/* Wrap in MUI Paper to ensure background and context */}
                <Paper
                    elevation={0}
                    sx={{
                        width: {
                            xs: "500px",
                            sm: "600px",
                            md: "700px",
                            lg: "1220px",
                        },
                        height: {
                            xs: "300px",
                            sm: "360px",
                            md: "420px",
                            lg: "480px",
                        },
                        transformOrigin: "top left",
                        position: "absolute",
                        top: "0",
                        left: "0",
                        transform: isMobile
                            ? {
                                xs: "scale(0.4)",
                                sm: "scale(0.4)",
                                md: "scale(0.4)",
                            }
                            : {
                                xs: "scale(0.2)",
                                sm: "scale(0.2)",
                                md: "scale(0.2)",
                                lg: "scale(0.2)",
                                xl: "scale(0.185)",
                            },
                        pointerEvents: "none",
                        border: "1px solid #e0e0e0",
                        borderRadius: "4px",
                        // overflow: "hidden",
                    }}
                >
                    <ComponentToRender
                        selectedColorPalette={selectedColorPalette}
                        isEditMode={false}
                        setIsEditMode={() => {
                        }}
                        templateId={templateId}
                        heroImage={pageHeroImages[thumbImg.component]}
                        tempHeroImage={pageHeroImages[thumbImg.component]}
                    />
                </Paper>
            </Box>
        );
    };

    // Render vertical thumbnails for desktop
    const renderVerticalThumbnails = () => (
        <Grid
            item
            xs={12}
            sm={3}
            md={2}
            lg={2}
            xl={2}
            sx={{
                position: "sticky",
                top: 0,
                height: "100vh",
                maxHeight: "100vh",
                overflowY: "auto",
                borderRight: "1px solid #e0e0e0",
                pr: { xs: 1, sm: 1.5, md: 2 },
                display: { xs: "none", md: "block" },
                backgroundColor: "#fff",
                zIndex: 100,
                // Responsive scrollbar styling
                "&::-webkit-scrollbar": {
                    width: { xs: "4px", md: "6px" },
                },
                "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "rgba(0,0,0,0.3)",
                    borderRadius: "3px",
                },
                "&::-webkit-scrollbar-track": {
                    backgroundColor: "rgba(0,0,0,0.1)",
                },
            }}
        >
            <Typography
                variant="h6"
                sx={{
                    mb: 1,
                    fontWeight: "bold",
                    fontSize: { xs: "1rem", md: "1.25rem" },
                }}
            >
                Templates
            </Typography>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: { xs: 1, sm: 1.5, md: 2 },
                }}
            >
                {pages.map((thumbImg) => (
                    <Box
                        key={thumbImg.id}
                        sx={{
                            position: "relative",
                            cursor: "pointer",
                            borderRadius: 1,
                            overflow: "hidden",
                            border:
                                selectedTemplate?.id === thumbImg.id
                                    ? `2px solid ${theme.palette.primary.main}`
                                    : "2px solid transparent",
                            transition: "all 0.3s ease",
                            background: "#f9f9f9",
                            "&:hover": {
                                transform: "scale(1.005)",
                                border: `2px solid ${theme.palette.primary.main}`,
                                "& .delete-button": {
                                    display: thumbImg.component.startsWith("CustomPage_")
                                        ? "block"
                                        : "none",
                                },
                            },
                        }}
                    >
                        {/* Delete button for custom pages */}
                        {thumbImg.component.startsWith("CustomPage_") && (
                            <IconButton
                                className="delete-button"
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation(); // Prevent thumbnail click
                                    handleDeletePage(thumbImg);
                                }}
                                sx={{
                                    position: "absolute",
                                    top: 4,
                                    right: 4,
                                    zIndex: 10,
                                    backgroundColor: "rgba(244, 67, 54, 0.8)",
                                    color: "white",
                                    width: 32,
                                    height: 32,
                                    display: "none",
                                    "&:hover": {
                                        backgroundColor: "rgba(244, 67, 54, 1)",
                                    },
                                }}
                            >
                                <Delete fontSize="small" />
                            </IconButton>
                        )}
                        <Box onClick={() => handleThumbnailClick(thumbImg)}>
                            {renderThumbnailContent(thumbImg)}
                            <Typography
                                variant="caption"
                                sx={{
                                    display: "block",
                                    textAlign: "center",
                                    p: 1,
                                    backgroundColor:
                                        selectedTemplate?.id === thumbImg.id
                                            ? alpha(theme.palette.primary.main, 0.12)
                                            : "transparent",
                                }}
                            >
                                {thumbImg.name}
                            </Typography>
                        </Box>
                    </Box>
                ))}
            </Box>
        </Grid>
    );

    // Render horizontal thumbnails for mobile/tablet (One at a time)
    const renderHorizontalThumbnails = () => {
        if (!Array.isArray(pages) || pages.length === 0) {
            return null;
        }
        // Clamp index just in case list shrank
        const safeIndex = Math.min(
            Math.max(0, currentIndex),
            pages.length - 1
        );
        if (safeIndex !== currentIndex) {
            // Adjust out-of-range index
            setCurrentIndex(safeIndex);
        }
        const currentThumbnail = pages[safeIndex];

        return (
            <Box
                sx={{
                    display: { xs: "block", md: "none" },
                    mt: 3,
                    px: 2,
                }}
            >
                <Typography
                    variant="h6"
                    sx={{ mb: 2, fontWeight: "bold", textAlign: "center" }}
                >
                    Templates ({currentIndex + 1} of {pages.length})
                </Typography>

                <Box
                    sx={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        py: 2,
                    }}
                >
                    {/* Left Arrow */}
                    <IconButton
                        onClick={goToPrevious}
                        sx={{
                            position: "absolute",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            alignContent: "center",
                            left: { xs: 0, sm: 10 },
                            zIndex: 2,
                            backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                            color: "white",
                            width: { xs: 40, sm: 50 },
                            height: { xs: 40, sm: 50 },
                            "&:hover": {
                                backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                                transform: "scale(1.1)",
                            },
                            transition: "all 0.3s ease",
                            boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                        }}
                    >
                        <ArrowBackIos sx={{ fontSize: { xs: 16, sm: 20 } }} />
                    </IconButton>

                    {/* Single Thumbnail Display */}
                    <Box
                        sx={{
                            position: "relative",
                            cursor: "pointer",
                            borderRadius: 3,
                            overflow: "hidden",
                            border:
                                selectedTemplate?.id === currentThumbnail?.id
                                    ? `4px solid ${selectedColorPalette?.primary || "#4EC25C"}`
                                    : "4px solid transparent",
                            transition: "all 0.4s ease",
                            width: { xs: "200px", sm: "260px" },
                            maxWidth: "80%",
                            "&:hover": {
                                transform: "scale(1.02)",
                                border: `4px solid ${selectedColorPalette?.primary || "#4EC25C"
                                    }`,
                                boxShadow: "0 12px 30px rgba(47, 182, 206, 0.4)",
                                "& .delete-button-mobile": {
                                    display: currentThumbnail.component.startsWith("CustomPage_")
                                        ? "block"
                                        : "none",
                                },
                            },
                            boxShadow:
                                selectedTemplate?.id === currentThumbnail?.id
                                    ? "0 12px 30px rgba(47, 182, 206, 0.4)"
                                    : "0 6px 20px rgba(0,0,0,0.15)",
                        }}
                    >
                        {/* Delete button for custom pages */}
                        {currentThumbnail?.component?.startsWith("CustomPage_") && (
                            <IconButton
                                className="delete-button-mobile"
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation(); // Prevent thumbnail click
                                    handleDeletePage(currentThumbnail);
                                }}
                                sx={{
                                    position: "absolute",
                                    top: 8,
                                    right: 8,
                                    zIndex: 10,
                                    backgroundColor: "rgba(244, 67, 54, 0.8)",
                                    color: "white",
                                    width: { xs: 32, sm: 24 },
                                    height: { xs: 32, sm: 24 },
                                    display: { xs: "flex", sm: "none" },
                                    "&:hover": {
                                        backgroundColor: "rgba(244, 67, 54, 1)",
                                    },
                                }}
                            >
                                <Delete fontSize="small" />
                            </IconButton>
                        )}
                        <Box onClick={() => handleThumbnailClick(currentThumbnail)}>
                            {renderThumbnailContent(currentThumbnail, true)}
                            <Box
                                sx={{
                                    backgroundColor:
                                        selectedTemplate?.id === currentThumbnail.id
                                            ? alpha(theme.palette.primary.main, 0.12)
                                            : theme.palette.background.paper,
                                    py: 1.5,
                                    px: 2,
                                }}
                            >
                                <Typography
                                    variant="body2"
                                    sx={{
                                        textAlign: "center",
                                        fontWeight:
                                            selectedTemplate?.id === currentThumbnail.id
                                                ? "bold"
                                                : "medium",
                                        color:
                                            selectedTemplate?.id === currentThumbnail.id
                                                ? theme.palette.primary.main
                                                : "inherit",
                                        fontSize: "0.9rem",
                                    }}
                                >
                                    {currentThumbnail.name}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>

                    {/* Right Arrow */}
                    <IconButton
                        onClick={goToNext}
                        sx={{
                            position: "absolute",
                            right: { xs: 0, sm: 10 },
                            zIndex: 2,
                            backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                            color: "white",
                            width: { xs: 40, sm: 50 },
                            height: { xs: 40, sm: 50 },
                            "&:hover": {
                                backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                                transform: "scale(1.1)",
                            },
                            transition: "all 0.3s ease",
                            boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                        }}
                    >
                        <ArrowForwardIos sx={{ fontSize: { xs: 16, sm: 20 } }} />
                    </IconButton>
                </Box>

                {/* Dot Indicators */}
                <Box sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 1, mt: 2 }}>
                    {pages.map((_, index) => (
                        <Box
                            key={index}
                            onClick={() => {
                                setCurrentIndex(index);
                                setSelectedTemplate(pages[index]);
                            }}
                            sx={{
                                width: 10,
                                height: 10,
                                borderRadius: "50%",
                                backgroundColor:
                                    index === currentIndex
                                        ? `${selectedColorPalette?.primary || "#4EC25C"}`
                                        : "#bdbdbd",
                                cursor: "pointer",
                                transition: "all 0.3s ease",
                                "&:hover": {
                                    backgroundColor:
                                        index === currentIndex
                                            ? selectedColorPalette?.primary || "#4EC25C"
                                            : "#bdbdbd",
                                    transform: "scale(1.2)",
                                },
                            }}
                        />
                    ))}
                </Box>
            </Box>
        );
    };

    const saveTemplate = async () => {
        try {
            if (isEditMode) {
                showAlterToast({
                    icon: "warning",
                    title: "You are in edit mode. Please save or cancel changes before proceeding.",
                });
                return;
            }
            setIsPublishing(true);
            const promises = pages.map(async (page) => {
                const ref = getRefByName(page.component);
                // Check if the ref exists and has the getContent method
                if (ref?.current && typeof ref.current.getContent === 'function') {
                    return await ref.current.getContent();
                }
                // Return a failure object for pages that can't be published/saved this way
                return { isSueccess: true, name: page.name };
            })
            const results = await Promise.all(promises);
            const failedPages = results.filter(item => !item?.isSuccess).map(item => item?.name || "No page name").join(", ");


            if (failedPages.length > 0) {
                showAlterToast({
                    icon: "error", // Changed to error for failure
                    title: "Some pages failed to publish: " + failedPages,
                });
            } else {
                showAlterToast({
                    icon: "success",
                    title: "All pages published successfully!",
                });
            }
        } catch (e) {
            console.error("Publishing error:", e);
            showAlterToast({
                icon: "error",
                title: "An unexpected error occurred during publishing.",
            });
        } finally {
            setIsPublishing(false);
        }
    };

    const handleSaveTemplate = async () => {
        try {
            if (!selectedTemplate) {
                console.log("No template selected.");
                return;
            }

            const componentName = selectedTemplate.component;
            const ref = getRefByName(componentName);

            if (!ref || !ref.current) {
                console.log(`Could not find ref for ${componentName}`);
                return;
            }

            // Call the exposed handleSaveChanges method
            if (typeof ref.current.handleSaveChanges === "function") {
                await ref.current.handleSaveChanges();
                console.log(`Save completed for ${componentName}`);
                setIsEditMode(false);
            } else {
                console.log(
                    `Component ${componentName} does not expose handleSaveChanges()`
                );
            }
        } catch (err) {
            console.error("Error calling child save:", err);
        }
    };


    useEffect(() => {
        const mappedCustom = customPages.map((p) => ({
            id: p.id,
            name: p.name,
            component: p.component,
            ComponentRef: EditDynamicPageCom,
            isCustomPage: true,
            path: p.path,
        }));
        const newPages = [...activeDefaultPages, ...mappedCustom];
        setPages(newPages);

        if (!isPromotionActive && selectedTemplate?.component === "EditPromotionPopupCom") {
            setSelectedTemplate(newPages[0]);
            setCurrentIndex(0);
        }
    }, [customPages, activeDefaultPages, isPromotionActive, selectedTemplate?.component]);

    useEffect(() => {
        const openHandler = () => setAddPageModalOpen(true);
        window.addEventListener("open-create-page-modal", openHandler);
        return () =>
            window.removeEventListener("open-create-page-modal", openHandler);
    }, []);


    // Re-sync selection when thumbnails update
    useEffect(() => {
        if (!pages.length) return;

        // If we have a pending page, don't interfere with selection logic here
        // The pending page effect will handle it.
        if (pendingPageId) return;

        setCurrentIndex((idx) => {
            if (idx >= pages.length) return pages.length - 1;
            if (idx < 0) return 0;
            return idx;
        });
        setSelectedTemplate((prev) => {
            if (!prev) return pages[0];
            const still = pages.find((t) => t.id === prev.id);
            // If the previously selected page was deleted, default to the first page.
            // If the previously selected page still exists, keep it selected.
            // Otherwise, if the previous selection was valid but the current index points elsewhere, rely on the currentIndex logic.
            return still || pages[currentIndex] || pages[0];
        });
    }, [pages, currentIndex, pendingPageId]); // Added pendingPageId to deps

    // Cleanup dynamic refs when pages list changes
    useEffect(() => {
        const currentPagesComponents = pages.map(p => p.component);
        Object.keys(dynamicRefs.current).forEach(compName => {
            if (!currentPagesComponents.includes(compName)) {
                delete dynamicRefs.current[compName];
            }
        });
    }, [pages]);

    // Set initial selected template on first render when pages are ready
    useEffect(() => {
        if (pages.length > 0 && !selectedTemplate) {
            setSelectedTemplate(pages[0]);
        }
    }, [pages, selectedTemplate]);


    return (
        <Box
            sx={{
                minWidth: "100%",
                minHeight: "65vh",
                padding: 0,
                paddingX: { xs: 2 },
            }}
        >
            {/* Header Section */}
            <Grid
                container
                spacing={2}
                sx={{
                    pt: 2,
                    pb: 0,
                    position: "sticky",
                    top: 45,
                    zIndex: 1200,
                    backgroundColor: "white",
                }}
            >
                <Grid
                    item
                    xs={12}
                    sx={{
                        position: "sticky",
                        zIndex: 1200,
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: { xs: "stretch", sm: "center" },
                        gap: { xs: 1.5, md: 2 },
                        py: 1,
                        px: { xs: 1, md: 2 },
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0, flexWrap: "wrap" }}>
                        {createIcon("grommet-icons:select", { fontSize: 28 })()}
                        <Typography variant="h5" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                            Template {tempId}/
                            <Typography
                                component="span"
                                variant="h5"
                            // sx={{ color: tempColor }}
                            >
                                {" "}
                                {selectedTheme}
                            </Typography>
                        </Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", justifyContent: { xs: "flex-start", sm: "flex-end" } }}>
                        {/* Rectangular Edit / Save / Cancel buttons to match Publish styling */}
                        {!isEditMode ? (
                            <Tooltip title="Edit Content">
                                <Button
                                    onClick={handleEditMode}
                                    startIcon={<Edit />}
                                    variant="contained"
                                    sx={{
                                        borderRadius: 1,
                                        backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                                        color: "white",
                                        boxShadow: "none",
                                        textTransform: "none",
                                        "&:hover": {
                                            backgroundColor:
                                                selectedColorPalette?.primary || "#4EC25C",
                                            opacity: 0.9,
                                            boxShadow: "none",
                                        },
                                    }}
                                >
                                    Edit
                                </Button>
                            </Tooltip>
                        ) : (
                            <>
                                <Tooltip title="Save Changes">
                                    <Button
                                        onClick={handleSaveTemplate}
                                        startIcon={<Save />}
                                        variant="contained"
                                        sx={{
                                            borderRadius: 1,
                                            backgroundColor:
                                                selectedColorPalette?.primary || "#4CAF50",
                                            color: "white",
                                            boxShadow: "none",
                                            textTransform: "none",
                                            "&:hover": {
                                                backgroundColor: selectedColorPalette?.primary || "#45a049",
                                                boxShadow: "none",
                                            },
                                        }}
                                    >
                                        Save
                                    </Button>
                                </Tooltip>
                                <Tooltip title="Cancel Changes">
                                    <Button
                                        onClick={handleCancelChanges}
                                        startIcon={<Cancel />}
                                        variant="outlined"
                                        sx={{
                                            borderRadius: 1,
                                            color: "#fff",
                                            backgroundColor: "#f44336",
                                            borderColor: "#f44336",
                                            textTransform: "none",
                                            boxShadow: "none",
                                            "&:hover": {
                                                backgroundColor: "#d32f2f",
                                                boxShadow: "none",
                                            },
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                </Tooltip>
                            </>
                        )}

                        {/* Highlighted Publish button without shadows */}
                        <Button
                            onClick={saveTemplate}
                            variant="contained"
                            sx={{
                                borderRadius: 1,
                                backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                                color: "white",
                                boxShadow: "none",
                                textTransform: "none",
                                ml: { xs: 0, md: 1 },
                                "&:hover": {
                                    backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                                    boxShadow: "none",
                                    opacity: 0.95,
                                },
                            }}
                            disabled={isPublishing || isEditMode}
                            startIcon={isPublishing ? <CircularProgress color="inherit" size={20} /> : null}
                        >
                            {isPublishing ? "Publishing..." : "Publish"}
                        </Button>
                        <Tooltip
                            title={isEditMode
                                ? ""
                                : "Switch to Edit Mode to add a new page."}
                            // Only enable the tooltip when the button is disabled
                            disableHoverListener={isEditMode}
                            // Ensure the disabled button is hoverable for the tooltip to work
                            sx={{ pointerEvents: 'auto' }}
                        >
                            <span>
                                <Button
                                    onClick={handleAddPage}
                                    variant="outlined"
                                    disabled={!isEditMode} // Disable logic remains the same
                                    sx={{
                                        borderRadius: 1,
                                        color: selectedColorPalette?.primary || "#4EC25C",
                                        borderColor: selectedColorPalette?.primary || "#4EC25C",
                                        textTransform: "none",
                                        ml: { xs: 0, md: 1 },
                                        // Ensure the disabled button still occupies space and allows hover
                                        pointerEvents: 'auto',
                                        "&:disabled": {
                                            pointerEvents: 'none', // Disable pointer events on the button itself when disabled
                                        },
                                    }}
                                >
                                    Add Page
                                </Button>
                            </span>
                        </Tooltip>
                    </Box>
                </Grid>
            </Grid>

            {/* Main Grid Layout */}
            <Grid
                container
                sx={{
                    height: { xs: "auto", md: " 80%" },
                }}
            >
                {/* Desktop: Left Sidebar for Thumbnails */}
                {renderVerticalThumbnails()}

                {/* Main Content Area */}
                <Grid
                    item
                    xs={12}
                    sm={12}
                    md={10}
                    sx={{
                        height: { xs: "auto", md: "100%" },
                        overflowY: "100%",
                        pl: { xs: 0, md: 2 },
                    }}
                >
                    <Box sx={{ height: "100%" }}>
                        {/* Render all components, only show selected */}
                        {pages.map((page) => {
                            // Ensure a ref exists for custom pages
                            if (
                                page.isCustomPage &&
                                !dynamicRefs.current[page.component]
                            ) {
                                dynamicRefs.current[page.component] = createRef();
                            }
                            const ref = getRefByName(page.component);
                            const isVisible = selectedTemplate?.id === page.id;
                            const ActiveComponent = page.ComponentRef;
                            return (
                                <div
                                    key={page.id}
                                    style={{ display: isVisible ? "block" : "none", height: "100%" }}
                                >
                                    <ActiveComponent
                                        ref={ref}
                                        selectedColorPalette={selectedColorPalette}
                                        isEditMode={isEditMode}
                                        setIsEditMode={setIsEditMode}
                                        templateId={templateId}
                                        pageName={page.name}
                                        path={page.path}
                                        promotionSettings={promotionSettings}
                                        whatsAppFloatingSettings={whatsAppFloatingSettings}
                                        onContentChange={(data) => handleContentChange(page.component, data)}
                                    />
                                </div>
                            );
                        })}
                    </Box>
                </Grid>
            </Grid>

            {/* Mobile/Tablet: Horizontal Thumbnails at Bottom */}
            {renderHorizontalThumbnails()}

            {/* Add Page Modal */}
            <NewPageCreatingModal
                open={addPageModalOpen}
                onClose={handleCancelAddPage}
                handleCreatePage={handleCreatePage}
            />

            {/* Delete Page Confirmation Modal */}
            <Modal
                open={deletePageModalOpen}
                onClose={handleCancelDelete}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <Paper
                    sx={{
                        width: { xs: "90%", sm: "400px" },
                        maxWidth: "calc(100vw - 24px)",
                        maxHeight: "calc(100vh - 24px)",
                        overflowY: "auto",
                        p: { xs: 2.5, sm: 3 },
                        borderRadius: 2,
                        boxShadow: 24,
                        background: "white",
                    }}
                >
                    <DialogTitle
                        sx={{
                            p: 0,
                            mb: 2,
                            fontSize: "1.5rem",
                            fontWeight: "bold",
                            color: "#f44336", // Red color for delete action
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                        }}
                    >
                        <Delete sx={{ fontSize: "2rem" }} />
                        Delete Page
                    </DialogTitle>

                    <DialogContent sx={{ p: 0, mb: 3 }}>
                        <Typography
                            variant="body1"
                            sx={{
                                mb: 2,
                                fontSize: "1rem",
                                lineHeight: 1.5,
                            }}
                        >
                            Are you sure you want to delete the page{" "}
                            <strong>"{pageToDelete?.name}"</strong>?
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{
                                color: "#f44336",
                                fontSize: "0.875rem",
                                fontWeight: 500,
                                backgroundColor: "#ffebee",
                                p: 2,
                                borderRadius: 1,
                                border: "1px solid #ffcdd2",
                            }}
                        >
                            ⚠️ This action cannot be undone. All content in this page will be
                            permanently deleted.
                        </Typography>
                    </DialogContent>

                    <DialogActions sx={{ p: 0, gap: 1, flexWrap: "wrap" }}>
                        <Button
                            onClick={handleCancelDelete}
                            variant="outlined"
                            sx={{
                                borderColor: "#ccc",
                                color: "#666",
                                "&:hover": {
                                    borderColor: "#999",
                                    backgroundColor: "#f5f5f5",
                                },
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirmDelete}
                            variant="contained"
                            sx={{
                                backgroundColor: "#f44336",
                                "&:hover": {
                                    backgroundColor: "#d32f2f",
                                },
                            }}
                        >
                            Delete Page
                        </Button>
                    </DialogActions>
                </Paper>
            </Modal>
        </Box>
    );
}

export default EditLogin;
