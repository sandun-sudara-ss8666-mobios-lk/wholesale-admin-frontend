import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Provider, useDispatch, useSelector, useStore } from "react-redux";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
    Box,
    Button,
    IconButton,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
} from "@mui/material";
import DesktopWindowsOutlinedIcon from "@mui/icons-material/DesktopWindowsOutlined";
import PhoneIphoneOutlinedIcon from "@mui/icons-material/PhoneIphoneOutlined";
import CloseIcon from "@mui/icons-material/Close";
import TuneIcon from "@mui/icons-material/Tune";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import ReusableDrawer from "../../../components/Drawer/ReusableDrawer.jsx";
import StorefrontPreview from "../../../components/Template/ThemeCustomization/StorefrontPreview.jsx";
import { selectCustomPages } from "../../../reducers/pagesReducer.js";
import { DEFAULT_PAGES } from "./templatePageRegistry.js";
import EditDynamicPageCom from "../../../components/Template/DynamicPage/EditDynamicPageCom.jsx";
import { TemplateColorPalettes } from "../../../utils/constant";
import { setAllThemeData, setSelectedPalette, } from "../../../reducers/palletteReducer";
import ColorPaletteSelector from "../../../components/Template/ThemeCustomization/ColorPaletteSelector.jsx";
import FontSettingSection from "../../../components/Template/ThemeCustomization/FontSettingSection.jsx";
import ButtonSettingSection from "../../../components/Template/ThemeCustomization/ButtonSettingSection.jsx";
import CaptchaSettingSection from "../../../components/Template/ThemeCustomization/CaptchaSettingSection.jsx";
import TemplateService from "../../../service/TemplateService.js";
import LogoSettingSection from "../../../components/Template/ThemeCustomization/LogoSettingSection.jsx";
import PromotionSettingSection from "../../../components/Template/ThemeCustomization/PromotionSettingSection.jsx";
import WhatsAppSettingSection from "../../../components/Template/ThemeCustomization/WhatsAppSettingSection.jsx";
import WhatsAppFloatingTrigger from "../../../components/Template/ThemeCustomization/WhatsAppFloatingTrigger.jsx";
import PromotionFloatingTrigger from "../../../components/Template/PromotionPopup/PromotionFloatingTrigger.jsx";
import { createDefaultPromotionConfig } from "../../../components/Template/PromotionPopup/promotionPopupDefaults.js";
import ImageService from "../../../service/ImageService.js";
import VenderService from "../../../service/VendorService.js";
import { showAlterToast } from "../../../utils/swalHelper.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import { normalizeLogoSettings } from "../../../utils/logoSettings.js";

const DRAWER_WIDTH = 560;
const WIDE_PREVIEW = "@container editor (min-width: 800px)";

// Default font settings tailored to template and palette
const getDefaultFontSettings = (templateName, palette) => {
    const isDark = templateName === "black";
    const defaultColor = isDark
        ? "#FFFFFF"
        : (palette?.accent || palette?.primary || "#000000");

    return {
        header1: { font: "Arial", style: "Regular", size: "20", color: defaultColor },
        header2: { font: "Arial", style: "Regular", size: "16", color: defaultColor },
        header3: { font: "Arial", style: "Regular", size: "14", color: defaultColor },
    };
};

const DEFAULT_HEADER_DATA = {
    logoText: "Shop Buddy",
    navItems: {
        home: "Home",
        products: "Products",
        categories: "Categories",
        contact: "Contact",
    },
    loginText: "Login",
    cartText: "Cart",
    style: "horizontal",
    position: "static",
};

const DEFAULT_BUTTON_SETTINGS = {
    primary: { variant: "contained", size: "medium", borderRadius: "4px", textTransform: "none", fontWeight: 500 },
    secondary: { variant: "outlined", size: "medium", borderRadius: "4px", textTransform: "none", fontWeight: 500 },
    text: { variant: "text", size: "medium", borderRadius: "4px", textTransform: "none", fontWeight: 500 },
    hoverEffect: "scale",
    clickEffect: "ripple",
};

const DEFAULT_FOOTER_DATA = {
    companyName: "Market Place",
    description: "Your trusted marketplace for quality products and exceptional service.",
    copyright: "?? 2024 Market Place. All rights reserved.",
    quickLinks: { about: "About Us", products: "Products", services: "Services", contact: "Contact" },
    customerService: { help: "Help Center", returns: "Returns", shipping: "Shipping Info", faq: "FAQ" },
    contactInfo: {
        address: "123 Business St, City, State 12345",
        phone: "+1 (555) 123-4567",
        email: "info@marketplace.com"
    },
    socialLinks: { facebook: "#", twitter: "#", instagram: "#", linkedin: "#" },
    style: "detailed",
};

const DEFAULT_CAPTCHA_SETTINGS = {
    size: 6,
    noise: 1,
    color: false,
    ignoreChars: "0o1iIlO",
};

const DEFAULT_LOGO_SETTINGS = {
    logo: {
        url: null,
        file: null
    },
    shopName: "BizzBuddy",
    logoRadius: 8,
    radius: 8,
};

const DEFAULT_PROMOTION_SETTINGS = {
    is_active: false,
    type: "DIRECT_OFFER",
};

const DEFAULT_WHATSAPP_SETTINGS = {
    is_active: false,
    position: "bottom-left",
    display_on_products: true,
    phone_number: "",
};

const createPreviewStore = (initialState) => {
    let state = initialState;
    const listeners = new Set();

    return {
        getState: () => state,
        dispatch: (action) => action,
        subscribe: (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        setState: (nextState) => {
            state = nextState;
            listeners.forEach((listener) => listener());
        },
    };
};

function ThemeCustomization() {
    const vendorId = useSelector((state) => state.auth?.userData?.id);
    const reduxStore = useStore();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { templateId } = useParams();
    const location = useLocation();
    const selectedTheme = location.state?.selectedTheme;
    const tempId = location.state?.tempId;
    const tempColor = location.state?.color;
    const initialTableId =
        location.state?.tableId ||
        location.state?.id ||
        (typeof location.state?.backendTemplateId === "number" ? location.state.backendTemplateId : null) ||
        (Number(templateId) && !isNaN(Number(templateId)) ? Number(templateId) : null);
    const [tableId, setTableId] = useState(initialTableId);
    const backendTemplateId = tableId || initialTableId;
    const reduxSelectedPalette = useSelector((state) => state.basic.selectedPalette);
    const reduxFontSettings = useSelector((state) => state.basic.fontSettings);
    const reduxHeaderData = useSelector((state) => state.basic.headerData);
    const reduxButtonSettings = useSelector((state) => state.basic.buttonSettings);
    const reduxFooterData = useSelector((state) => state.basic.footerData);
    const reduxLogoData = useSelector((state) => state.basic.logoSettings);
    const reduxPromotionSettings = useSelector((state) => state.basic.promotionSettings);
    const reduxWhatsAppSettings = useSelector((state) => state.basic?.whatsAppFloatingSettings);

    const templateName = getTemplateName(location.state?.id || templateId);
    const colorPalettes = TemplateColorPalettes[templateName] || [];

    // Verify if Redux palette actually belongs to this template's allowed preset list
    const isReduxPaletteBelongsToThisTemplate =
        reduxSelectedPalette &&
        !reduxSelectedPalette.isCustom &&
        reduxSelectedPalette.id !== "custom" &&
        colorPalettes.some((p) => String(p.id) === String(reduxSelectedPalette.id));

    // State for selected color palette - do not use previous template's palette
    const [selectedColorPalette, setSelectedColorPalette] = useState(() => {
        if (isReduxPaletteBelongsToThisTemplate) {
            return reduxSelectedPalette;
        }
        return colorPalettes[0] || null;
    });

    // Font settings state - do not pass font colors from other templates or palettes
    const [fontSettings, setFontSettings] = useState(() => {
        const activePalette = isReduxPaletteBelongsToThisTemplate
            ? reduxSelectedPalette
            : (colorPalettes[0] || null);
        if (isReduxPaletteBelongsToThisTemplate && reduxFontSettings) {
            return reduxFontSettings;
        }
        return getDefaultFontSettings(templateName, activePalette);
    });

    // Header data state
    const [headerData, setHeaderData] = useState(
        reduxHeaderData || DEFAULT_HEADER_DATA
    );
    // Button settings state
    const [buttonSettings, setButtonSettings] = useState(
        reduxButtonSettings || DEFAULT_BUTTON_SETTINGS
    );
    // Footer data state
    const [footerData, setFooterData] = useState(
        reduxFooterData || DEFAULT_FOOTER_DATA
    );
    // Captcha settings state
    const [captchaSettings, setCaptchaSettings] = useState(DEFAULT_CAPTCHA_SETTINGS);
    const [logoSettings, setLogoSettings] = useState(normalizeLogoSettings(reduxLogoData || DEFAULT_LOGO_SETTINGS));
    const [promotionSettings, setPromotionSettings] = useState(
        reduxPromotionSettings || DEFAULT_PROMOTION_SETTINGS
    );
    const [whatsAppFloatingSettings, setWhatsAppFloatingSettings] = useState(
        reduxWhatsAppSettings || DEFAULT_WHATSAPP_SETTINGS
    );
    const [promotionPreviewConfig, setPromotionPreviewConfig] = useState(
        createDefaultPromotionConfig
    );
    const [vendorWhatsAppNumber, setVendorWhatsAppNumber] = useState("");

    const [initialSettings, setInitialSettings] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const narrowScreen = useMediaQuery((theme) => theme.breakpoints.down("md"));
    const shortScreen = useMediaQuery("(max-height: 500px)");
    const compactNavigation = useMediaQuery("(max-height: 680px)");
    const compactDrawer = shortScreen || narrowScreen;
    const sideNavigation = compactNavigation ? "@container editor (min-width: 440px)" : WIDE_PREVIEW;
    const toolbarHeight = compactNavigation ? 44 : 60;
    const [deviceChoice, setDeviceChoice] = useState(null);
    const previewDevice = deviceChoice ?? (narrowScreen ? "mobile" : "desktop");
    const [selectedPreviewPage, setSelectedPreviewPage] = useState(DEFAULT_PAGES[0]);

    const [loading, setLoading] = useState(false);
    const customPages = useSelector(selectCustomPages);
    const previewPages = useMemo(() => {
        const defaultPages = promotionSettings?.is_active
            ? DEFAULT_PAGES
            : DEFAULT_PAGES.filter((page) => page.component !== "EditPromotionPopupCom");
        const customPageEntries = (Array.isArray(customPages) ? customPages : []).map((page) => ({
            ...page,
            ComponentRef: EditDynamicPageCom,
            isCustomPage: true,
        }));
        return [...defaultPages, ...customPageEntries];
    }, [customPages, promotionSettings?.is_active]);
    const previewStoreRef = useRef(null);
    if (!previewStoreRef.current) {
        previewStoreRef.current = createPreviewStore(reduxStore.getState());
    }

    useEffect(() => {
        const state = reduxStore.getState();
        previewStoreRef.current.setState({
            ...state,
            basic: {
                ...state.basic,
                selectedPalette: selectedColorPalette,
                fontSettings,
                headerData,
                buttonSettings,
                footerData,
                captchaSettings,
                logoSettings,
                promotionSettings,
                whatsAppFloatingSettings,
            },
        });
    }, [
        reduxStore,
        vendorId,
        customPages,
        selectedColorPalette,
        fontSettings,
        headerData,
        buttonSettings,
        footerData,
        captchaSettings,
        logoSettings,
        promotionSettings,
        whatsAppFloatingSettings,
    ]);

    useEffect(() => {
        if (!previewPages.some((page) => page.id === selectedPreviewPage?.id)) {
            setSelectedPreviewPage(previewPages[0] || null);
        }
    }, [previewPages, selectedPreviewPage?.id]);

    const handlePromotionSettingChange = (field, value) => {
        setPromotionSettings((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleWhatsAppSettingChange = (field, value) => {
        setWhatsAppFloatingSettings((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleColorPaletteSelect = (palette) => {
        setSelectedColorPalette(palette);

        // When user chooses a palette, update font colors to match the new palette
        // and do not retain font colors from other palettes
        setFontSettings((prev) => {
            const isDark = templateName === "black";
            const newDefaultColor = isDark
                ? (palette?.accent || "#FFFFFF")
                : (palette?.accent || palette?.primary || "#000000");

            const paletteColorsLower = (palette?.colors || []).map((c) =>
                String(c).toLowerCase()
            );

            const sanitizeColor = (header) => {
                const current = String(header?.color || "").toLowerCase();
                // If header color does not exist in the newly selected palette, update it to the new palette's default
                if (!paletteColorsLower.includes(current)) {
                    return newDefaultColor;
                }
                return header?.color || newDefaultColor;
            };

            return {
                ...prev,
                header1: { ...prev.header1, color: sanitizeColor(prev.header1) },
                header2: { ...prev.header2, color: sanitizeColor(prev.header2) },
                header3: { ...prev.header3, color: sanitizeColor(prev.header3) },
            };
        });
    };

    // Handler functions for the separate components
    const handleFontChange = (headerType, setting, value) => {
        setFontSettings((prev) => ({
            ...prev,
            [headerType]: {
                ...prev[headerType],
                [setting]: value,
            },
        }));
    };

    const handleButtonSettingChange = (buttonType, setting, value) => {
        if (setting === null) {
            // Handle global button settings
            setButtonSettings((prev) => ({
                ...prev,
                [buttonType]: value,
            }));
        } else {
            // Handle specific button type settings
            setButtonSettings((prev) => ({
                ...prev,
                [buttonType]: {
                    ...prev[buttonType],
                    [setting]: value,
                },
            }));
        }
    };

    const handleCaptchaSettingChange = (field, value) => {
        setCaptchaSettings((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleResetChanges = () => {
        const settingsToRestore = initialSettings || {
            selectedPalette: colorPalettes[0] || null,
            fontSettings: getDefaultFontSettings(templateName, colorPalettes[0]),
            headerData: DEFAULT_HEADER_DATA,
            buttonSettings: DEFAULT_BUTTON_SETTINGS,
            footerData: DEFAULT_FOOTER_DATA,
            captchaSettings: DEFAULT_CAPTCHA_SETTINGS,
            logoSettings: DEFAULT_LOGO_SETTINGS,
            promotionSettings: DEFAULT_PROMOTION_SETTINGS,
            whatsAppFloatingSettings: DEFAULT_WHATSAPP_SETTINGS,
        };

        setSelectedColorPalette(settingsToRestore.selectedPalette || colorPalettes[0] || null);
        setFontSettings(settingsToRestore.fontSettings || getDefaultFontSettings(templateName, colorPalettes[0]));
        setHeaderData(settingsToRestore.headerData || DEFAULT_HEADER_DATA);
        setButtonSettings(settingsToRestore.buttonSettings || DEFAULT_BUTTON_SETTINGS);
        setFooterData(settingsToRestore.footerData || DEFAULT_FOOTER_DATA);
        setCaptchaSettings(settingsToRestore.captchaSettings || DEFAULT_CAPTCHA_SETTINGS);
        setLogoSettings(normalizeLogoSettings(settingsToRestore.logoSettings || DEFAULT_LOGO_SETTINGS));
        setPromotionSettings(settingsToRestore.promotionSettings || DEFAULT_PROMOTION_SETTINGS);
        setWhatsAppFloatingSettings(
            settingsToRestore.whatsAppFloatingSettings || DEFAULT_WHATSAPP_SETTINGS
        );
    };

    const handleSaveChanges = async () => {
        setIsSaving(true);
        try {
            await saveTheme();
        } finally {
            setIsSaving(false);
        }
    };

    const saveTheme = async () => {
        const headerDataCopy = { ...headerData };
        delete headerDataCopy.logoPreview;

        let logo;
        if (logoSettings?.logo?.file instanceof File) {
            const response = await ImageService.uploadImage({
                file: logoSettings?.logo?.file,
                type: "logo"
            })
            logo = response;
        } else {
            logo = logoSettings?.logo?.url;
        }

        const savedLogoSettings = normalizeLogoSettings({ ...logoSettings, logo });


        const finalTableId = tableId || location.state?.tableId || location.state?.id || (Number(templateId) && !isNaN(Number(templateId)) ? Number(templateId) : null) || backendTemplateId;

        try {
            await TemplateService.setTemplate({
                vendor_id: vendorId,
                template_id: finalTableId,
            });
        } catch (error) {
            console.log("setTemplate error:", error.message);
        }

        const activeWhatsAppPhone =
            whatsAppFloatingSettings?.phone_number || vendorWhatsAppNumber || "";
        const finalWhatsAppSettings = {
            ...whatsAppFloatingSettings,
            phone_number: activeWhatsAppPhone,
        };

        // Exclude footer data from main theme data - footer goes to "home" section separately
        const mainThemeData = {
            selectedPalette: selectedColorPalette || tempColor,
            fontSettings,
            headerData: headerDataCopy,
            buttonSettings,
            captchaSettings,
            logoSettings: { ...savedLogoSettings, logo },
            promotionSettings,
            whatsAppFloatingSettings: finalWhatsAppSettings,
        };

        const themeDataList = Object.entries(mainThemeData).map(
            ([key, value]) => {
                return {
                    [key]: { ...value },
                };
            }
        );

        let response = null;
        try {
            response = await TemplateService.templateSave({
                name: "page_theme_configuration",
                path: "main",
                vendor_id: vendorId,
                template_id: finalTableId,
                preview_image: null,
                components: themeDataList,
            });
        } catch (saveError) {
            console.warn("templateSave error:", saveError?.response?.data || saveError.message);
        }

        // Keep all data for Redux store (including footer data)
        const allThemeData = {
            selectedPalette: selectedColorPalette || tempColor,
            fontSettings,
            headerData: headerDataCopy,
            buttonSettings,
            footerData,
            captchaSettings,
            logoSettings: savedLogoSettings,
            promotionSettings,
            whatsAppFloatingSettings: finalWhatsAppSettings,
        };

        if (response?.status == 201 || response?.status == 200) {
            showAlterToast({
                icon: "success",
                title: "Theme changes saved successfully",
            });
            dispatch(setAllThemeData(allThemeData));
            navigate(`/template-theme/${templateId}/edit-template`, {
                state: {
                    templateId: templateId,
                    tableId: finalTableId,
                    id: finalTableId,
                    tempId: tempId,
                    backendTemplateId: finalTableId,
                    selectedColorPalette: selectedColorPalette,
                    selectedTheme: selectedTheme,
                    color: selectedColorPalette || tempColor,
                    templateType: "Login",
                    fontSettings,
                    headerData,
                    buttonSettings,
                    footerData,
                    captchaSettings,
                    logoSettings: savedLogoSettings,
                    promotionSettings,
                    whatsAppFloatingSettings: finalWhatsAppSettings,
                },
            });
        } else {
            showAlterToast({
                icon: "error",
                title: response?.data?.message || "Failed to save theme configuration",
            });
        }
    };

    const fetchThemeDate = async () => {
        try {
            setLoading(true);

            // 0. Resolve table database id if not present in state
            let currentTableId = tableId;
            if (!currentTableId && templateId) {
                try {
                    const query = isNaN(Number(templateId))
                        ? { template_code: templateId, template_id: templateId }
                        : { id: Number(templateId) };
                    const tmplRes = await TemplateService.viewTemplate(query);
                    if (tmplRes?.data?.data?.id) {
                        currentTableId = tmplRes.data.data.id;
                        setTableId(currentTableId);
                    }
                } catch (e) {
                    console.warn("Could not resolve template table id:", e.message);
                }
            }

            // 1. Identify which template is currently published for this vendor and fetch shop info
            let publishedTemplateId = location.state?.publishedTemplateId;
            if (vendorId) {
                try {
                    const vendorRes = await VenderService.view({ vendor_id: vendorId });
                    if (!publishedTemplateId) {
                        publishedTemplateId = vendorRes?.data?.template?.id;
                    }
                    const shop = vendorRes?.data?.shop || vendorRes?.shop;
                    const shopPhone =
                        shop?.whatsapp_number || shop?.whatsapp || shop?.contact || "";
                    if (shopPhone) {
                        setVendorWhatsAppNumber(shopPhone);
                    }
                } catch (e) {
                    console.log("Error checking vendor shop details:", e.message);
                }
            }

            const isPublishedTemplate =
                publishedTemplateId && (
                    String(templateId) === String(publishedTemplateId) ||
                    (location.state?.id && Number(location.state.id) === Number(publishedTemplateId)) ||
                    (Number(templateId) && Number(templateId) === Number(publishedTemplateId))
                );

            // 2. Fetch the saved main theme configuration
            const response = await TemplateService.templateView({
                vendor_id: vendorId,
                path: "main",
            });
            const data = response?.data?.data;

            // Check if saved configuration actually belongs to THIS template
            const isSavedForThisTemplate =
                data?.template_id && (
                    String(data.template_id) === String(templateId) ||
                    (location.state?.id && Number(data.template_id) === Number(location.state.id)) ||
                    (Number(data.template_id) && Number(data.template_id) === Number(templateId))
                );

            const isCurrentTemplate = isPublishedTemplate || isSavedForThisTemplate;

            let currentPromotionPreviewConfig = createDefaultPromotionConfig();
            if (vendorId) {
                try {
                    const promotionResponse = await TemplateService.templateView({
                        vendor_id: vendorId,
                        path: "promotion-popup",
                    });
                    const promotionComponents =
                        promotionResponse?.data?.data?.components || [];
                    const promotionComponent = promotionComponents.find(
                        (component) =>
                            component.type === "PromotionPopup" ||
                            component.name === "PromotionPopup"
                    );
                    if (promotionComponent?.props) {
                        const defaultConfig = createDefaultPromotionConfig();
                        currentPromotionPreviewConfig = {
                            ...defaultConfig,
                            ...promotionComponent.props,
                            floatingIcon: {
                                ...defaultConfig.floatingIcon,
                                ...(promotionComponent.props.floatingIcon || {}),
                            },
                        };
                    }
                } catch (error) {
                    console.warn(
                        "Could not load the saved promotion preview icon:",
                        error.message
                    );
                }
            }
            setPromotionPreviewConfig(currentPromotionPreviewConfig);

            if (data) {
                const components = data.components || [];
                const settings = components.reduce((acc, item) => {
                    const key = Object.keys(item)[0];
                    acc[key] = item[key];
                    return acc;
                }, {});

                // Always load common non-color branding settings if available (e.g., header, button, logo, captcha)
                if (settings.headerData) {
                    setHeaderData(settings.headerData);
                }
                if (settings.buttonSettings) {
                    setButtonSettings(settings.buttonSettings);
                }
                if (settings.captchaSettings) {
                    setCaptchaSettings(settings.captchaSettings);
                }
                let currentPromotionSettings = DEFAULT_PROMOTION_SETTINGS;
                if (settings.promotionSettings) {
                    currentPromotionSettings = {
                        ...settings.promotionSettings,
                        type:
                            settings.promotionSettings.type === "SPIN_WHEEL"
                                ? "DIRECT_OFFER"
                                : settings.promotionSettings.type || "DIRECT_OFFER",
                    };
                    setPromotionSettings(currentPromotionSettings);
                }
                let currentWhatsAppSettings = DEFAULT_WHATSAPP_SETTINGS;
                const savedWhatsApp = settings.whatsappSettings || settings.whatsAppFloatingSettings;
                if (savedWhatsApp) {
                    currentWhatsAppSettings = {
                        ...DEFAULT_WHATSAPP_SETTINGS,
                        ...savedWhatsApp,
                    };
                    setWhatsAppFloatingSettings(currentWhatsAppSettings);
                }
                const normalizedLogoSettings = normalizeLogoSettings(settings.logoSettings || DEFAULT_LOGO_SETTINGS);
                setLogoSettings(normalizedLogoSettings);

                // For PALETTE & FONT SETTINGS:
                // Only load saved palette and font colors IF this is the saved/published configuration for THIS template!
                // If it is a new template, DO NOT pass the previous color palette or font colors!
                let resolvedPalette = colorPalettes[0] || null;
                let resolvedFontSettings = getDefaultFontSettings(templateName, resolvedPalette);

                if (isCurrentTemplate && settings.selectedPalette) {
                    const paletteBelongsToTemplate =
                        settings.selectedPalette.isCustom ||
                        settings.selectedPalette.id === "custom" ||
                        colorPalettes.some((p) => String(p.id) === String(settings.selectedPalette.id));

                    if (paletteBelongsToTemplate) {
                        resolvedPalette = settings.selectedPalette;
                        if (settings.fontSettings) {
                            resolvedFontSettings = settings.fontSettings;
                        }
                    }
                }

                setSelectedColorPalette(resolvedPalette);
                if (resolvedPalette) {
                    dispatch(setSelectedPalette(resolvedPalette));
                }
                setFontSettings(resolvedFontSettings);

                dispatch(setAllThemeData({
                    selectedPalette: resolvedPalette,
                    fontSettings: resolvedFontSettings,
                    headerData: settings.headerData || null,
                    buttonSettings: settings.buttonSettings || null,
                    footerData: null,
                    captchaSettings: settings.captchaSettings || null,
                    logoSettings: normalizedLogoSettings,
                    promotionSettings: currentPromotionSettings,
                    whatsAppFloatingSettings: currentWhatsAppSettings,
                }));

                // Store the initial settings for comparison later (excluding footerData from main)
                setInitialSettings({
                    selectedPalette: resolvedPalette,
                    fontSettings: resolvedFontSettings,
                    headerData: settings.headerDataCopy || settings.headerData || null,
                    buttonSettings: settings.buttonSettings || null,
                    footerData: null,
                    captchaSettings: settings.captchaSettings || null,
                    logoSettings: normalizedLogoSettings,
                    promotionSettings: currentPromotionSettings,
                    whatsAppFloatingSettings: currentWhatsAppSettings,
                });
            } else {
                // If no data returned, initialize template defaults cleanly
                const defaultPalette = colorPalettes[0] || null;
                const defaultFonts = getDefaultFontSettings(templateName, defaultPalette);
                setSelectedColorPalette(defaultPalette);
                if (defaultPalette) dispatch(setSelectedPalette(defaultPalette));
                setFontSettings(defaultFonts);
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchThemeDate();
    }, []);

    const renderPagePreview = (page) => {
        const PageComponent = page?.ComponentRef;
        if (!PageComponent) return null;

        return (
            <PageComponent
                selectedColorPalette={selectedColorPalette}
                isEditMode={false}
                setIsEditMode={() => {}}
                templateId={templateId}
                pageName={page.name}
                path={page.path}
                promotionSettings={promotionSettings}
                whatsAppFloatingSettings={whatsAppFloatingSettings}
            />
        );
    };
    const isStorefrontPage = ![
        "EditPromotionPopupCom",
        "EditLoginCom",
        "EditSignupCom",
    ].includes(selectedPreviewPage?.component);
    const whatsappPosition =
        whatsAppFloatingSettings?.position || DEFAULT_WHATSAPP_SETTINGS.position;
    const promotionPosition =
        promotionPreviewConfig?.floatingIcon?.position || "bottom-right";
    const floatingIconsOverlap =
        promotionSettings?.is_active &&
        whatsAppFloatingSettings?.is_active &&
        whatsappPosition === promotionPosition;
    const isProductPreview = selectedPreviewPage?.component === "EditProductCom";

    return (
        <Box sx={{ height: "100%", containerType: "inline-size" }}>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                    minHeight: shortScreen ? 256 : 440,
                    gap: shortScreen ? 1 : 1.5,
                    p: shortScreen ? 1 : { xs: 1.5, md: 2 },
                    container: "editor / inline-size",
                    // Keep the live preview visible alongside the drawer when there's room.
                    "@container (min-width: 1020px)": {
                        mr: isSettingsOpen ? `${DRAWER_WIDTH}px` : 0,
                    },
                }}
            >
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                    <Stack direction="row" alignItems="center" gap={1.25}>
                        <PaletteOutlinedIcon
                            color="primary"
                            sx={{ display: "none", [WIDE_PREVIEW]: { display: "block" }, fontSize: 28 }}
                        />
                        <Box>
                            <Typography variant="h5" component="h1" fontWeight={700} sx={{ fontSize: { xs: "1.125rem", sm: "1.25rem" } }}>
                                Basic Changes
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ display: "none", [WIDE_PREVIEW]: { display: "block" } }}
                            >
                                Preview your theme updates across your storefront pages.
                            </Typography>
                        </Box>
                    </Stack>
                    <Button
                        variant="contained"
                        startIcon={isSettingsOpen ? <CloseIcon /> : <TuneIcon />}
                        onClick={() => setIsSettingsOpen((open) => !open)}
                        aria-expanded={isSettingsOpen}
                        sx={{ flexShrink: 0, px: { xs: 1.25, sm: 2 } }}
                    >
                        {isSettingsOpen ? "Close settings" : "Customize"}
                    </Button>
                </Stack>

                <Provider store={previewStoreRef.current}>
                    <Box
                        sx={{
                            display: "grid",
                            flex: 1,
                            minHeight: 0,
                            gridTemplateColumns: "minmax(0, 1fr)",
                            gridTemplateRows: "auto minmax(0, 1fr)",
                            [sideNavigation]: {
                                gridTemplateColumns: compactNavigation ? "140px minmax(0, 1fr)" : "190px minmax(0, 1fr)",
                                gridTemplateRows: "minmax(0, 1fr)",
                            },
                            gap: 1.5,
                            "& > nav, & > section": {
                                minWidth: 0,
                                minHeight: 0,
                                overflow: "hidden",
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 2,
                                bgcolor: "background.paper",
                                display: "flex",
                                flexDirection: "column",
                            },
                        }}
                    >
                        <Box component="nav" aria-label="Storefront pages">
                            <Typography
                                variant="subtitle2"
                                fontWeight={700}
                                sx={{
                                    display: "none",
                                    [sideNavigation]: { display: "flex" },
                                    alignItems: "center",
                                    minHeight: toolbarHeight,
                                    px: 2,
                                    borderBottom: "1px solid",
                                    borderColor: "divider",
                                }}
                            >
                                Pages
                            </Typography>
                            <Box
                                sx={{
                                    display: "flex",
                                    gap: 1,
                                    p: 1,
                                    overflow: "auto",
                                    overscrollBehavior: "contain",
                                    [sideNavigation]: { flexDirection: "column", p: 1.25 },
                                }}
                            >
                                {previewPages.map((page) => {
                                    const isSelected = selectedPreviewPage?.id === page.id;
                                    return (
                                        <Box
                                            key={`${page.component}-${page.id}`}
                                            sx={{
                                                position: "relative",
                                                width: 116,
                                                [sideNavigation]: { width: "100%" },
                                                flexShrink: 0,
                                                borderRadius: 1.25,
                                                overflow: "hidden",
                                                bgcolor: isSelected ? "action.selected" : "background.paper",
                                            }}
                                        >
                                            {!compactNavigation && (
                                                <StorefrontPreview title={`${page.name} thumbnail`} thumbnail>
                                                    <Suspense fallback={null}>
                                                        {renderPagePreview(page)}
                                                    </Suspense>
                                                </StorefrontPreview>
                                            )}
                                            <Typography
                                                component="button"
                                                type="button"
                                                variant="caption"
                                                noWrap
                                                title={page.name}
                                                onClick={() => setSelectedPreviewPage(page)}
                                                aria-current={isSelected ? "page" : undefined}
                                                sx={{
                                                    display: "block",
                                                    width: "100%",
                                                    px: 1,
                                                    py: 0.75,
                                                    border: 0,
                                                    bgcolor: "transparent",
                                                    fontWeight: isSelected ? 700 : 500,
                                                    color: isSelected ? "primary.main" : "text.primary",
                                                    "&::after": {
                                                        content: '""',
                                                        position: "absolute",
                                                        inset: 0,
                                                        border: "2px solid",
                                                        borderColor: isSelected ? "primary.main" : "divider",
                                                        borderRadius: 1.25,
                                                    },
                                                    "&:hover::after, &:focus-visible::after": {
                                                        borderColor: "primary.main",
                                                    },
                                                }}
                                            >
                                                {page.name}
                                            </Typography>
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Box>

                        <Box component="section" aria-label="Storefront preview">
                            <Stack
                                direction="row"
                                alignItems="center"
                                justifyContent="space-between"
                                gap={1}
                                sx={{ minHeight: toolbarHeight, px: 1.5, borderBottom: "1px solid", borderColor: "divider" }}
                            >
                                <Box sx={{ minWidth: 0 }}>
                                    <Typography variant="subtitle2" fontWeight={700} noWrap>
                                        {selectedPreviewPage?.name || "Storefront preview"}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" display={compactNavigation ? "none" : "block"}>
                                        Live preview
                                    </Typography>
                                </Box>
                                <Stack direction="row" gap={0.5} role="group" aria-label="Preview size">
                                    {[
                                        ["desktop", "Desktop preview", DesktopWindowsOutlinedIcon],
                                        ["mobile", "Mobile preview", PhoneIphoneOutlinedIcon],
                                    ].map(([device, label, Icon]) => (
                                        <Tooltip key={device} title={label}>
                                            <IconButton
                                                aria-label={label}
                                                aria-pressed={previewDevice === device}
                                                color={previewDevice === device ? "primary" : "default"}
                                                onClick={() => setDeviceChoice(device)}
                                                sx={{ bgcolor: previewDevice === device ? "action.selected" : undefined }}
                                            >
                                                <Icon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    ))}
                                </Stack>
                            </Stack>
                            <Box sx={{ flex: 1, minHeight: 0, p: { xs: 1, sm: 1.5 }, bgcolor: "grey.100" }}>
                                <StorefrontPreview
                                    key={selectedPreviewPage?.id}
                                    title={`${selectedPreviewPage?.name} storefront preview`}
                                    mobile={previewDevice === "mobile"}
                                >
                                    <Suspense fallback={<Box sx={{ p: 3 }}>Loading page preview…</Box>}>
                                        {renderPagePreview(selectedPreviewPage)}
                                    </Suspense>
                                    {isStorefrontPage && (
                                        <Box
                                            aria-hidden="true"
                                            inert=""
                                            sx={{
                                                position: "fixed",
                                                inset: 0,
                                                zIndex: 1250,
                                                pointerEvents: "none",
                                            }}
                                        >
                                            {promotionSettings?.is_active && (
                                                <PromotionFloatingTrigger
                                                    config={promotionPreviewConfig}
                                                    selectedColorPalette={selectedColorPalette}
                                                    isPreview
                                                    bottomOffset={floatingIconsOverlap ? 72 : 0}
                                                />
                                            )}
                                            {whatsAppFloatingSettings?.is_active && (
                                                <WhatsAppFloatingTrigger
                                                    phoneNumber={
                                                        whatsAppFloatingSettings?.phone_number ||
                                                        vendorWhatsAppNumber
                                                    }
                                                    position={whatsappPosition}
                                                    product={
                                                        isProductPreview &&
                                                        whatsAppFloatingSettings?.display_on_products
                                                            ? { name: "Sample Product", price: "LKR 4,500" }
                                                            : null
                                                    }
                                                    isPreview
                                                    size={46}
                                                />
                                            )}
                                        </Box>
                                    )}
                                </StorefrontPreview>
                            </Box>
                        </Box>
                    </Box>
                </Provider>
            </Box>

            <ReusableDrawer
                open={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                anchor={narrowScreen ? "bottom" : "right"}
                variant="persistent"
                mode="edit"
                title="Theme settings"
                subtitle={compactDrawer ? null : "Changes update the preview immediately."}
                width={narrowScreen ? "100%" : DRAWER_WIDTH}
                busy={isSaving}
                keepMounted
                paperSx={{
                    height: narrowScreen ? (shortScreen ? "calc(100dvh - 56px)" : "55dvh") : "100dvh",
                    overflow: "hidden",
                    ...(narrowScreen ? { borderLeft: 0, borderTop: "1px solid", borderColor: "divider" } : {}),
                }}
                headerSx={{ alignItems: "center", py: compactDrawer ? 1 : 2 }}
                bodySx={{ minHeight: 0, overscrollBehavior: "contain" }}
                footerSx={{
                    pt: compactDrawer ? 1 : 2,
                    pb: `max(${compactDrawer ? 8 : 16}px, env(safe-area-inset-bottom))`,
                    ...(narrowScreen && {
                        "&&": { flexDirection: "row" },
                        gap: 1,
                        "&& > button": { m: 0, flex: 1 },
                    }),
                }}
                secondaryAction={{ label: "Reset", onClick: handleResetChanges, disabled: loading }}
                primaryAction={{
                    label: "Save Changes",
                    onClick: handleSaveChanges,
                    loading: isSaving,
                    disabled: loading,
                }}
            >
                <ColorPaletteSelector
                    colorPalettes={colorPalettes}
                    selectedColorPalette={selectedColorPalette}
                    onColorPaletteSelect={handleColorPaletteSelect}
                    title="Color palette"
                    loading={loading}
                    allowCustomPalette
                    compact
                />
                <FontSettingSection
                    fontSettings={fontSettings}
                    onFontChange={handleFontChange}
                    selectedColorPalette={selectedColorPalette}
                    loading={loading}
                />
                <ButtonSettingSection
                    buttonSettings={buttonSettings}
                    onButtonSettingChange={handleButtonSettingChange}
                    loading={loading}
                />
                <CaptchaSettingSection
                    captchaSettings={captchaSettings}
                    onCaptchaSettingChange={handleCaptchaSettingChange}
                    loading={loading}
                />
                <LogoSettingSection
                    logoSettings={logoSettings}
                    setLogoSettings={setLogoSettings}
                    loading={loading}
                />
                <PromotionSettingSection
                    promotionSettings={promotionSettings}
                    onPromotionSettingChange={handlePromotionSettingChange}
                    loading={loading}
                />
                <WhatsAppSettingSection
                    whatsAppFloatingSettings={whatsAppFloatingSettings}
                    onWhatsAppSettingChange={handleWhatsAppSettingChange}
                    vendorWhatsAppNumber={vendorWhatsAppNumber}
                    vendorId={vendorId}
                    loading={loading}
                />
            </ReusableDrawer>
        </Box>
    );
}

export default ThemeCustomization;


