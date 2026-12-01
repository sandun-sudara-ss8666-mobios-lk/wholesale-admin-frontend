import {forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useMemo, useState} from "react";
import {useSelector} from "react-redux";
import {useParams} from "react-router-dom";
import {Box, Divider, FormControlLabel, Switch, Typography} from "@mui/material";
import TemplateService from "../../../service/TemplateService.js";
import {selectAllThemeData} from "../../../reducers/palletteReducer.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import PageSkeleton from "../component/PageSkeleton.jsx";
import {indexProps} from "./EditProductCom.type.js";

const defaultContent = {
    addToCartBtnText: "Add to Cart",
    buyNowBtnText: "Buy Now",
    showAllImages: true,
    showAvailableStock: true,
};

const defaultColorPalette = {
    primary: "#4F7BCD",
    secondary: "#F5F7FB",
    colors: ["#4F7BCD", "#F5F7FB", "#111827", "#64748B"],
};

const defaultFontSettings = {
    header1: {font: "Arial", style: "Bold", size: "30", color: "#111827"},
    header2: {font: "Arial", style: "Bold", size: "20", color: "#111827"},
    header3: {font: "Arial", style: "Regular", size: "16", color: "#334155"},
};

const defaultButtonSettings = {
    primary: {variant: "contained", borderRadius: "4px", textTransform: "none", fontWeight: 700},
    secondary: {variant: "outlined", borderRadius: "4px", textTransform: "none", fontWeight: 700},
    cornerRadius: "4",
    padding: "12",
};

const components = {
    default: lazy(() => import("./template/EditProductCom.default.jsx")),
    black: lazy(() => import("./template/EditProductCom.black.jsx")),
    modern: lazy(() => import("./template/EditProductCom.modern.jsx")),
    classic: lazy(() => import("./template/EditProductCom.classic.jsx")),
    minimalist: lazy(() => import("./template/EditProductCom.minimalist.jsx")),
};

const normalizeCssSize = (value, fallback) => {
    if (value === undefined || value === null || value === "") return fallback;
    if (typeof value === "number") return `${value}px`;

    const stringValue = String(value).trim();
    if (/^-?\d+(\.\d+)?$/.test(stringValue)) return `${stringValue}px`;
    return stringValue;
};

const resolveFontSettings = (fontSettings = {}) => ({
    header1: {...defaultFontSettings.header1, ...(fontSettings?.header1 || {})},
    header2: {...defaultFontSettings.header2, ...(fontSettings?.header2 || {})},
    header3: {...defaultFontSettings.header3, ...(fontSettings?.header3 || {})},
});

const buildTypographyStyle = (settings, fallbackColor) => {
    const styleLabel = String(settings?.style || "Regular").toLowerCase();

    return {
        fontFamily: settings?.font || "Arial",
        fontSize: normalizeCssSize(settings?.size, "16px"),
        fontStyle: styleLabel.includes("italic") ? "italic" : "normal",
        fontWeight: styleLabel.includes("bold") ? 700 : 400,
        color: settings?.color || fallbackColor,
        letterSpacing: 0,
    };
};

const buildProductStyles = ({fontSettings, selectedColorPalette, buttonSettings}) => {
    const fonts = resolveFontSettings(fontSettings);
    const palette = selectedColorPalette || defaultColorPalette;
    const primaryButton = buttonSettings?.primary || defaultButtonSettings.primary;
    const secondaryButton = buttonSettings?.secondary || defaultButtonSettings.secondary;
    const buttonRadius = normalizeCssSize(
        buttonSettings?.cornerRadius ?? primaryButton?.borderRadius ?? defaultButtonSettings.cornerRadius,
        "4px"
    );
    const buttonPadding = normalizeCssSize(buttonSettings?.padding ?? defaultButtonSettings.padding, "12px");
    const buttonFont = buildTypographyStyle(fonts.header2, palette.primary);

    return {
        palette: {
            primary: palette?.primary || defaultColorPalette.primary,
            secondary: palette?.secondary || defaultColorPalette.secondary,
        },
        typography: {
            breadcrumb: {
                ...buildTypographyStyle(fonts.header3, "#334155"),
                fontSize: normalizeCssSize(fonts.header3?.size, "14px"),
                lineHeight: 1.5,
            },
            title: {
                ...buildTypographyStyle(fonts.header1, "#111827"),
                lineHeight: 1.18,
            },
            sectionHeading: {
                ...buildTypographyStyle(fonts.header2, "#111827"),
                lineHeight: 1.25,
            },
            body: {
                ...buildTypographyStyle(fonts.header3, "#334155"),
                lineHeight: 1.65,
            },
            meta: {
                ...buildTypographyStyle(fonts.header3, "#475569"),
                fontSize: normalizeCssSize(fonts.header3?.size, "15px"),
                lineHeight: 1.45,
            },
            price: {
                ...buildTypographyStyle(fonts.header1, palette?.primary || defaultColorPalette.primary),
                fontWeight: 700,
                lineHeight: 1.1,
            },
        },
        button: {
            fontFamily: buttonFont.fontFamily,
            fontSize: buttonFont.fontSize,
            fontStyle: buttonFont.fontStyle,
            fontWeight: buttonFont.fontWeight || primaryButton?.fontWeight || 700,
            borderRadius: buttonRadius,
            paddingY: buttonPadding,
            minHeight: "52px",
            textTransform: primaryButton?.textTransform || "none",
            primary: {
                variant: primaryButton?.variant || "contained",
                color: "#ffffff",
                backgroundColor: palette?.primary || defaultColorPalette.primary,
                borderColor: palette?.primary || defaultColorPalette.primary,
            },
            secondary: {
                variant: secondaryButton?.variant || "outlined",
                color: palette?.primary || defaultColorPalette.primary,
                backgroundColor: "transparent",
                borderColor: palette?.primary || defaultColorPalette.primary,
            },
        },
        layout: {
            cardRadius: "8px",
            panelRadius: "8px",
            contentMaxWidth: "1440px",
        },
    };
};

const renderToggleSettings = ({
    tempComponentContent = {},
    handelValueChange = () => {},
    selectedColorPalette = {},
} = {}) => {
    const switchSx = {
        "& .MuiSwitch-switchBase.Mui-checked": {
            color: selectedColorPalette?.primary || defaultColorPalette.primary,
        },
        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
            backgroundColor: selectedColorPalette?.primary || defaultColorPalette.primary,
        },
    };

    return (
        <Box>
            <Divider sx={{my: 2}}/>
            <Typography variant="subtitle1" sx={{mb: 1, fontWeight: 700}}>
                Product Page Settings
            </Typography>
            <Box sx={{display: "flex", flexDirection: {xs: "column", sm: "row"}, gap: {xs: 0, sm: 3}, flexWrap: "wrap"}}>
                <FormControlLabel
                    control={
                        <Switch
                            checked={!!tempComponentContent?.showAllImages}
                            onChange={(e) => handelValueChange("showAllImages", e.target.checked)}
                            sx={switchSx}
                        />
                    }
                    label="Show all images"
                />
                <FormControlLabel
                    control={
                        <Switch
                            checked={!!tempComponentContent?.showAvailableStock}
                            onChange={(e) => handelValueChange("showAvailableStock", e.target.checked)}
                            sx={switchSx}
                        />
                    }
                    label="Show available stock"
                />
            </Box>
        </Box>
    );
};

const EditProductCom = forwardRef(({
    selectedColorPalette,
    isEditMode,
}, ref) => {
    const vendorId = useSelector((state) => state.auth.userData.id);
    const allThemeData = useSelector(selectAllThemeData);
    const [componentContent, setComponentContent] = useState(defaultContent);
    const [tempComponentContent, setTempComponentContent] = useState(defaultContent);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [isChanged, setIsChanged] = useState(false);

    const fontSettings = useMemo(
        () => resolveFontSettings(allThemeData?.fontSettings),
        [allThemeData?.fontSettings]
    );
    const buttonSettings = allThemeData?.buttonSettings || defaultButtonSettings;
    const resolvedColorPalette = allThemeData?.selectedPalette || selectedColorPalette || defaultColorPalette;
    const productStyles = useMemo(
        () => buildProductStyles({fontSettings, selectedColorPalette: resolvedColorPalette, buttonSettings}),
        [buttonSettings, fontSettings, resolvedColorPalette]
    );

    const handelValueChange = (field, value) => {
        setTempComponentContent((prev) => ({
            ...prev,
            [field]: value,
        }));
        setIsChanged(true);
    };

    const handleRestoreDefault = (field) => {
        setTempComponentContent((prev) => ({
            ...prev,
            [field]: defaultContent[field],
        }));
        setIsChanged(true);
    };

    const handleSaveChanges = () => {
        setComponentContent(tempComponentContent);
    };

    const handleCancelChanges = () => {
        setTempComponentContent(componentContent);
        setIsChanged(false);
    };

    const fetchPageContent = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await TemplateService.templateView({
                vendor_id: vendorId,
                path: "product",
            });
            if (response.status === 201 && response.data && response.data.data) {
                const pageComponents = response.data.data.components || [];
                const main = pageComponents.find((component) => component.type === "Main");
                const fetchedContent = {
                    addToCartBtnText: main?.props?.addToCartBtnText || defaultContent.addToCartBtnText,
                    buyNowBtnText: main?.props?.buyNowBtnText || defaultContent.buyNowBtnText,
                    showAllImages: main?.settings?.showAllImages ?? defaultContent.showAllImages,
                    showAvailableStock: main?.settings?.showAvailableStock ?? defaultContent.showAvailableStock,
                };

                setComponentContent(fetchedContent);
                setTempComponentContent(fetchedContent);
            } else {
                setComponentContent(defaultContent);
                setTempComponentContent(defaultContent);
            }
        } catch (err) {
            console.log(err);
            setComponentContent(defaultContent);
            setTempComponentContent(defaultContent);
        } finally {
            setIsLoading(false);
        }
    }, [vendorId]);

    useImperativeHandle(ref, () => ({
        handleSaveChanges,
        handleCancelChanges,
        getContent: async () => {
            try {
                const latestContent = {
                    ...defaultContent,
                    ...(isChanged ? tempComponentContent : componentContent),
                };
                const pageContent = [
                    {
                        type: "Main",
                        props: {
                            addToCartBtnText: latestContent.addToCartBtnText,
                            buyNowBtnText: latestContent.buyNowBtnText,
                            styleConfig: productStyles,
                        },
                        settings: {
                            showAllImages: latestContent.showAllImages,
                            showAvailableStock: latestContent.showAvailableStock,
                        },
                        styles: productStyles,
                    },
                ];
                const response = await TemplateService.templateSave({
                    name: "product_page",
                    path: "product",
                    vendor_id: vendorId,
                    preview_image: null,
                    components: pageContent,
                });
                if (response.status === 201) {
                    setComponentContent(latestContent);
                    setIsChanged(false);
                    return {
                        isSuccess: true,
                        message: "Product page content saved successfully",
                        name: "Product page",
                    };
                }

                return {
                    isSuccess: false,
                    message: "Product page content save unsuccessful",
                    name: "Product page",
                };
            } catch (err) {
                console.error("Error getting content:", err);
                return {
                    isSuccess: false,
                    message: "Error getting content",
                    name: "Product Page",
                };
            }
        },
    }));

    useEffect(() => {
        fetchPageContent();
    }, [fetchPageContent]);

    const {templateId} = useParams();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;

    return (
        <>
            {isLoading ? (
                <PageSkeleton/>
            ) : (
                <Suspense fallback={<PageSkeleton/>}>
                    <SelectedComponent
                        selectedColorPalette={resolvedColorPalette}
                        isEditMode={isEditMode}
                        isLoading={isLoading}
                        tempComponentContent={tempComponentContent}
                        handelValueChange={handelValueChange}
                        handleRestoreDefault={handleRestoreDefault}
                        selectedImageIndex={selectedImageIndex}
                        setSelectedImageIndex={setSelectedImageIndex}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        renderToggleSettings={renderToggleSettings}
                        fontSettings={fontSettings}
                        buttonSettings={buttonSettings}
                        productStyles={productStyles}
                    />
                </Suspense>
            )}
        </>
    );
});

EditProductCom.displayName = "EditProductCom";

EditProductCom.propTypes = indexProps;

export default EditProductCom;
