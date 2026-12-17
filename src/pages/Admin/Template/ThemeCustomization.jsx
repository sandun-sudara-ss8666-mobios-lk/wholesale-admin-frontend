import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Box, Grid, Typography } from "@mui/material";
import { TemplateColorPalettes } from "../../../utils/constant";
import { createIcon } from "../../../utils/IconHelper";
import { templateImageMap } from "./TemplateImageMap";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setAllThemeData, setSelectedPalette, } from "../../../reducers/palletteReducer";
import ColorPaletteSelector from "../../../components/Template/ThemeCustomization/ColorPaletteSelector.jsx";
import FontSettingSection from "../../../components/Template/ThemeCustomization/FontSettingSection.jsx";
import ButtonSettingSection from "../../../components/Template/ThemeCustomization/ButtonSettingSection.jsx";
import CaptchaSettingSection from "../../../components/Template/ThemeCustomization/CaptchaSettingSection.jsx";
import { apiGet } from "../../../api/apiManager";
import TemplateService from "../../../service/TemplateService.js";
import templateService from "../../../service/TemplateService.js";
import LoadingButton from "@mui/lab/LoadingButton";
import LogoSettingSection from "../../../components/Template/ThemeCustomization/LogoSettingSection.jsx";
import PromotionSettingSection from "../../../components/Template/ThemeCustomization/PromotionSettingSection.jsx";
import WhatsAppSettingSection from "../../../components/Template/ThemeCustomization/WhatsAppSettingSection.jsx";
import ImageService from "../../../service/ImageService.js";
import VenderService from "../../../service/VendorService.js";
import { showAlterToast } from "../../../utils/swalHelper.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import { normalizeLogoSettings } from "../../../utils/logoSettings.js";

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

function ThemeCustomization() {
    const vendorId = useSelector((state) => state.auth?.userData?.id);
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
    const [vendorWhatsAppNumber, setVendorWhatsAppNumber] = useState("");

    const [initialSettings, setInitialSettings] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const [loading, setLoading] = useState(false);
    const currentImages = templateImageMap[location.state?.id] || templateImageMap[templateId] || templateImageMap[1] || {};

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
        // Set the selected palette in local state
        setSelectedColorPalette(palette);
        dispatch(setSelectedPalette(palette));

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

    const handleHeaderChange = (field, value) => {
        setHeaderData((prev) => ({
            ...prev,
            [field]: value,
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

    const handleFooterChange = (field, subField, value) => {
        if (subField === null) {
            // Handle direct field updates
            setFooterData((prev) => ({
                ...prev,
                [field]: value,
            }));
        } else {
            // Handle nested field updates
            setFooterData((prev) => ({
                ...prev,
                [field]: {
                    ...prev[field],
                    [subField]: value,
                },
            }));
        }
    };

    // Handler for captcha settings
    const handleCaptchaSettingChange = (field, value) => {
        setCaptchaSettings((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    // Handler to check sample captcha from backend
    const handleCheckCaptcha = async () => {

        try {
            // Replace with your actual backend API endpoint and request
            const response = await apiGet({
                path: "/captcha/sample",
                requestBody: captchaSettings,
            });
            // Assume response.data contains a captcha image URL or SVG
            return response.data?.captchaImage || "No captcha returned";
        } catch (error) {
            return "Error fetching captcha";
        }
    };

    const handleSaveChanges = async () => {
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
            await templateService.setTemplate({
                vendor_id: vendorId,
                template_id: finalTableId,
            });
        } catch (error) {
            console.log("setTemplate error:", error.message);
        }

        setIsSaving(true);
        try {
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
        } finally {
            setIsSaving(false);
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

    return (
        <Box
            sx={{
                minWidth: "100%",
                minHeight: "100%",
                padding: 0,
                paddingX: { xs: 2 },
            }}
        >
            {/* Header Section */}
            <Grid container spacing={2} sx={{ pt: 3, pb: 3 }}>
                <Grid item xs={12}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {createIcon("grommet-icons:select", { fontSize: 28 })()}
                        <Typography variant="h5">Basic Changes</Typography>
                    </Box>
                </Grid>
            </Grid>

            {/* Main Grid Layout */}
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    {/* Use the existing ColorPaletteSelector component */}
                    <ColorPaletteSelector
                        colorPalettes={colorPalettes}
                        selectedColorPalette={selectedColorPalette}
                        onColorPaletteSelect={handleColorPaletteSelect}
                        title="Select Color Palette"
                        loading={loading}
                        allowCustomPalette={true}
                    />

                    {/* Font Setting Section - Using separate component */}
                    <Box sx={{ mt: 3 }}>
                        <FontSettingSection
                            fontSettings={fontSettings}
                            onFontChange={handleFontChange}
                            selectedColorPalette={selectedColorPalette}
                            loading={loading}
                        />
                    </Box>

                    {/* Logo and Promotion Settings Section in one row */}
                    <Grid container spacing={3} sx={{ mt: 1 }}>
                        <Grid item xs={12} md={6}>
                            <LogoSettingSection
                                logoSettings={logoSettings}
                                setLogoSettings={setLogoSettings}
                                loading={loading}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <PromotionSettingSection
                                promotionSettings={promotionSettings}
                                onPromotionSettingChange={handlePromotionSettingChange}
                                loading={loading}
                            />
                        </Grid>
                        {/* WhatsApp Floating Icon Settings Section */}
                        <Grid item xs={12}>
                            <WhatsAppSettingSection
                                whatsAppFloatingSettings={whatsAppFloatingSettings}
                                onWhatsAppSettingChange={handleWhatsAppSettingChange}
                                vendorWhatsAppNumber={vendorWhatsAppNumber}
                                vendorId={vendorId}
                                loading={loading}
                            />
                        </Grid>
                    </Grid>

                    {/* Footer Section - Using separate component */}
                    {/* <Box sx={{ mt: 3 }}>
            <FooterSection
              footerData={footerData}
              onFooterChange={handleFooterChange}
            />
          </Box> */}

                    {/* Save Changes Button */}
                    <Box
                        sx={{ display: "flex", justifyContent: "flex-end", mt: 4, mb: 3 }}
                    >
                        <LoadingButton
                            variant="contained"
                            onClick={handleSaveChanges}
                            loading={isSaving}
                            sx={{
                                width: { xs: "100%", sm: "auto" },
                                backgroundColor: "#00bcd4",
                                color: "white",
                                px: 4,
                                py: 1,
                                "&:hover": {
                                    backgroundColor: "#00acc1",
                                },
                            }}
                        >
                            Save Changes
                        </LoadingButton>
                    </Box>
                </Grid>
            </Grid>

            {/* Bottom right dimension indicator */}
            {/* <Box
        sx={{
          position: "fixed",
          bottom: 20,
          right: 20,
          backgroundColor: "#2196f3",
          color: "white",
          px: 2,
          py: 1,
          borderRadius: 1,
          fontSize: "16px",
          fontWeight: 600,
        }}
      >
        362 ?? 286.33
      </Box> */}
        </Box>
    );
}

export default ThemeCustomization;


