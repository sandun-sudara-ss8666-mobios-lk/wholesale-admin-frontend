import {forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useState} from "react";
import {Box, FormControlLabel, IconButton, Switch, TextField, Tooltip, Typography} from "@mui/material";
import {Restore} from "@mui/icons-material";
import {useLocation} from "react-router-dom";
import {useSelector} from "react-redux";
import {alpha, useTheme} from "@mui/material/styles";
import {selectAllThemeData} from "../../../../reducers/palletteReducer.js";
import TemplateService from "../../../../service/TemplateService.js";
import PageSkeleton from "../../component/PageSkeleton.jsx";
import getTemplateName from "../../../../utils/getTemplateName.js";
import product1 from "../../../../assets/images/SampleProducts/product1.png";
import product2 from "../../../../assets/images/SampleProducts/product2.png";
import product3 from "../../../../assets/images/SampleProducts/product3.png";
import {indexProps} from "./EditCartCom.type.js";

const components = {
    default: lazy(() => import("./template/EditCartCom.default.jsx")),
    black: lazy(() => import("./template/EditCartCom.black.jsx")),
    modern: lazy(() => import("./template/EditCartCom.modern.jsx")),
    classic: lazy(() => import("./template/EditCartCom.classic.jsx")),
    minimalist: lazy(() => import("./template/EditCartCom.minimalist.jsx")),
};

const products = [
    {
        id: 1,
        name: "Name",
        description: "Lorem Ipsum Dolor Sit Amet Consectetur.",
        price: 2900,
        quantity: 1,
        image: product1,
    },
    {
        id: 2,
        name: "Name",
        description: "Lorem Ipsum Dolor Sit Amet Consectetur.",
        price: 2900,
        quantity: 1,
        image: product2,
    },
    {
        id: 3,
        name: "Name",
        description: "Lorem Ipsum Dolor Sit Amet Consectetur.",
        price: 2900,
        quantity: 1,
        image: product3,
    },
];

const defaultTextContent = {
    pageTitle: "Cart",
    orderSummaryTitle: "Order Summary",
    subTotalText: "Subtotal",
    discountText: "Discount",
    totalText: "Total",
    payButtonText: "Pay",
};

const defaultPageSettings = {
    isShowDeleteButtonEachRow: false,
    isShowProductImage: true,
    isShowDiscount: true,
};

const defaultFontSettings = {
    header1: {
        font: "Arial",
        style: "Regular",
        size: "20",
        color: "#000000",
    },
    header2: {
        font: "Arial",
        style: "Regular",
        size: "16",
        color: "#000000",
    },
    header3: {
        font: "Arial",
        style: "Regular",
        size: "14",
        color: "#000000",
    },
};

const getTemplateLabel = (selectedTheme) => {
    if (!selectedTheme) return "";
    if (typeof selectedTheme === "string") return selectedTheme.toLowerCase();

    return [
        selectedTheme.name,
        selectedTheme.title,
        selectedTheme.themeName,
        selectedTheme.templateName,
        selectedTheme.selectedTheme,
        selectedTheme.slug,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
};

const getSelectedTemplateName = ({templateId, selectedTheme}) => {
    if (templateId !== undefined && templateId !== null) {
        return getTemplateName(templateId);
    }

    const templateLabel = getTemplateLabel(selectedTheme);
    if (
        templateLabel.includes("black") ||
        templateLabel.includes("dark") ||
        templateLabel.includes("elegance")
    ) {
        return "black";
    }

    return "default";
};

const toBoolean = (value, fallback = false) => {
    if (typeof value === "boolean") return value;
    if (value === "Y" || value === "1" || value === 1) return true;
    if (value === "N" || value === "0" || value === 0) return false;
    return fallback;
};

const EditCartCom = forwardRef(({isEditMode, selectedTheme, templateId}, ref) => {
    const theme = useTheme();
    const location = useLocation();
    const vendorId = useSelector((state) => state.auth.userData.id);
    const allThemeData = useSelector(selectAllThemeData);
    const selectedColorPalette = useSelector((state) => state.basic.selectedPalette);
    const fontSettings = allThemeData?.fontSettings || defaultFontSettings;
    const selectedPalette = allThemeData?.selectedPalette || {
        primary: "#f44336",
    };
    const [selectedItems, setSelectedItems] = useState([]);
    const [selectAll, setSelectAll] = useState(false);
    const [deliveryMethod, setDeliveryMethod] = useState("Delivery");
    const [textContent, setTextContent] = useState(defaultTextContent);
    const [tempTextContent, setTempTextContent] = useState(defaultTextContent);
    const [pageSettings, setPageSettings] = useState(defaultPageSettings);
    const [tempPageSettings, setTempPageSettings] = useState(defaultPageSettings);
    const [isChanged, setIsChanged] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const subtotal = products.reduce(
        (sum, product) => sum + product.price * product.quantity,
        0
    );
    const tax = 250.0;
    const discount = 0.0;
    const total = subtotal + tax - discount;
    const resolvedTemplateId = templateId || location.state?.templateId || location.state?.tempId;
    const templateName = getSelectedTemplateName({
        templateId: resolvedTemplateId,
        selectedTheme: selectedTheme || location.state?.selectedTheme,
    });
    const SelectedComponent = components[templateName] || components.default;
    const accentColor = selectedPalette?.primary || selectedColorPalette?.primary || "#f44336";
    const editorAccentColor = theme.palette.primary.main;
    const tableHeaderColor = selectedPalette?.secondary
        ? alpha(selectedPalette.secondary, 0.3)
        : alpha(accentColor, 0.16);

    const setDefaultContent = useCallback(() => {
        setTextContent(defaultTextContent);
        setTempTextContent(defaultTextContent);
        setPageSettings(defaultPageSettings);
        setTempPageSettings(defaultPageSettings);
    }, []);

    const fetchContent = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await TemplateService.templateView({
                vendor_id: vendorId,
                path: "view-cart",
            });
            if (response.data && response.data.data) {
                const pageComponents = response.data.data.components || [];
                const main = pageComponents.find((component) => component.type === "Main");
                const table = pageComponents.find((component) => component.type === "Table");
                const summary = pageComponents.find((component) => component.type === "Summary");
                const fetchedTextContent = {
                    pageTitle: main?.props?.pageTitle || defaultTextContent.pageTitle,
                    orderSummaryTitle: summary?.props?.orderSummaryTitle || defaultTextContent.orderSummaryTitle,
                    subTotalText: summary?.props?.subTotalText || defaultTextContent.subTotalText,
                    discountText: summary?.props?.discountText || defaultTextContent.discountText,
                    totalText: summary?.props?.totalText || defaultTextContent.totalText,
                    payButtonText: summary?.props?.payButtonText || defaultTextContent.payButtonText,
                };
                const fetchedPageSettings = {
                    isShowDeleteButtonEachRow:
                        table?.settings?.isShowDeleteButtonEachRow ??
                        defaultPageSettings.isShowDeleteButtonEachRow,
                    isShowProductImage:
                        table?.settings?.isShowProductImage ??
                        defaultPageSettings.isShowProductImage,
                    isShowDiscount: toBoolean(
                        summary?.settings?.isShowDiscount ??
                            summary?.props?.isShowDiscount,
                        defaultPageSettings.isShowDiscount
                    ),
                };
                setTextContent(fetchedTextContent);
                setTempTextContent(fetchedTextContent);
                setPageSettings(fetchedPageSettings);
                setTempPageSettings(fetchedPageSettings);
            } else {
                setDefaultContent();
            }
        } catch {
            setDefaultContent();
        } finally {
            setIsLoading(false);
        }
    }, [setDefaultContent, vendorId]);

    const handleSelectAll = (event) => {
        const isChecked = event.target.checked;
        setSelectAll(isChecked);
        if (isChecked) {
            setSelectedItems(products.map((product) => product.id));
        } else {
            setSelectedItems([]);
        }
    };

    const handleSelectItem = (event, productId) => {
        const isChecked = event.target.checked;
        if (isChecked) {
            setSelectedItems([...selectedItems, productId]);
        } else {
            setSelectedItems(selectedItems.filter((id) => id !== productId));
        }
    };

    const handleTextChange = (field, value) => {
        setTempTextContent((prev) => ({
            ...prev,
            [field]: value,
        }));
        setIsChanged(true);
    };

    const handleRestoreDefault = (field) => {
        handleTextChange(field, defaultTextContent[field]);
        setIsChanged(true);
    };

    const handlePageSettingChange = (field) => {
        setTempPageSettings((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
        setIsChanged(true);
    };

    const handleDeliveryMethodChange = (event) => {
        setDeliveryMethod(event.target.value);
    };

    const handleSaveChanges = () => {
        setTextContent(tempTextContent);
        setPageSettings(tempPageSettings);
    };

    const handleCancelChanges = () => {
        setTempTextContent(textContent);
        setTempPageSettings(pageSettings);
    };

    const renderEditableText = ({
        field,
        value,
        variant = "subtitle2",
        sx = {},
        multiline = false,
    }) => {
        if (isEditMode) {
            return (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        width: "100%",
                    }}
                >
                    <TextField
                        value={tempTextContent?.[field] || ""}
                        onChange={(event) => handleTextChange(field, event.target.value)}
                        variant="outlined"
                        size="small"
                        multiline={multiline}
                        rows={multiline ? 2 : 1}
                        fullWidth
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                borderRadius: "8px",
                                fontSize: sx.fontSize || "inherit",
                                fontWeight: sx.fontWeight || "inherit",
                                fontFamily: sx.fontFamily || "inherit",
                                color: sx.color || "inherit",
                                textAlign: sx.textAlign || "inherit",
                                backgroundColor: "transparent",
                                "& .MuiOutlinedInput-notchedOutline": {
                                    borderColor: selectedColorPalette?.primary || "#4EC25C",
                                },
                                "&:hover .MuiOutlinedInput-notchedOutline": {
                                    borderColor: selectedColorPalette?.primary || "#4EC25C",
                                },
                                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                    borderColor: selectedColorPalette?.primary || "#4EC25C",
                                },
                            },
                            "& .MuiInputBase-input": {
                                height: "auto",
                                fontFamily: sx.fontFamily || "inherit",
                            },
                            ...sx,
                        }}
                    />
                    <Tooltip title="Restore Default">
                        <IconButton
                            onClick={() => handleRestoreDefault(field)}
                            sx={{ml: 1}}
                        >
                            <Restore/>
                        </IconButton>
                    </Tooltip>
                </Box>
            );
        }

        return (
            <Typography variant={variant} sx={sx}>
                {value}
            </Typography>
        );
    };

    const renderTableSettings = () => (
        <Box>
            <Typography variant="subtitle1" gutterBottom>
                Table Settings
            </Typography>
            <Box display="flex" flexDirection="column">
                <FormControlLabel
                    control={
                        <Switch
                            checked={tempPageSettings?.isShowProductImage}
                            onChange={() => handlePageSettingChange("isShowProductImage")}
                            sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": {
                                    color: editorAccentColor,
                                },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                    backgroundColor: editorAccentColor,
                                },
                            }}
                        />
                    }
                    label="Show Product Image"
                />
                <FormControlLabel
                    control={
                        <Switch
                            checked={!!tempPageSettings?.isShowDeleteButtonEachRow}
                            onChange={() => handlePageSettingChange("isShowDeleteButtonEachRow")}
                            sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": {
                                    color: editorAccentColor,
                                },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                    backgroundColor: editorAccentColor,
                                },
                            }}
                        />
                    }
                    label="Show Delete Icon"
                />
            </Box>
        </Box>
    );

    useImperativeHandle(ref, () => ({
        handleCancelChanges,
        getContent: async () => {
            try {
                if (!isChanged) {
                    console.log("No changes to save. in Cart page");
                    return {
                        isSuccess: true,
                        message: "No changes to save. in Cart page",
                        name: "Cart page",
                    };
                }
                const cartPageComponent = [
                    {
                        type: "Main",
                        settings: {},
                        props: {
                            pageTitle: textContent?.pageTitle || defaultTextContent.pageTitle,
                        },
                    },
                    {
                        type: "Table",
                        settings: {
                            isShowDeleteButtonEachRow:
                                pageSettings?.isShowDeleteButtonEachRow,
                            isShowProductImage: pageSettings?.isShowProductImage,
                        },
                        props: {},
                    },
                    {
                        type: "Summary",
                        settings: {
                            isShowDiscount: pageSettings?.isShowDiscount,
                        },
                        props: {
                            orderSummaryTitle:
                                textContent?.orderSummaryTitle ||
                                defaultTextContent.orderSummaryTitle,
                            subTotalText:
                                textContent?.subTotalText || defaultTextContent.subTotalText,
                            totalText:
                                textContent?.totalText || defaultTextContent.totalText,
                            discountText:
                                textContent?.discountText || defaultTextContent.discountText,
                            payButtonText:
                                textContent?.payButtonText || defaultTextContent.payButtonText,
                        },
                    },
                ];
                const response = await TemplateService.templateSave({
                    path: "view-cart",
                    vendor_id: vendorId,
                    components: cartPageComponent,
                    name: "cart",
                    preview_image: null,
                });
                if (response.status === 201) {
                    return {
                        isSuccess: true,
                        message: "Cart page content saved successfully",
                        name: "cart Page",
                    };
                }
                return {
                    isSuccess: false,
                    message: "Cart page content save unsuccessful",
                    name: "cart Page",
                };
            } catch (error) {
                console.log(error);
                return {
                    isSuccess: false,
                    message: "Cart page content save unsuccessful",
                    name: "cart Page",
                };
            }
        },
        handleSaveChanges,
    }));

    useEffect(() => {
        fetchContent();
    }, [fetchContent]);

    if (isLoading) return <PageSkeleton/>;

    return (
        <>
            <Suspense fallback={<PageSkeleton/>}>
                <SelectedComponent
                    isEditMode={isEditMode}
                    products={products}
                    selectedItems={selectedItems}
                    selectAll={selectAll}
                    deliveryMethod={deliveryMethod}
                    tempTextContent={tempTextContent}
                    tempPageSettings={tempPageSettings}
                    fontSettings={fontSettings}
                    selectedColorPalette={selectedColorPalette}
                    selectedPalette={selectedPalette}
                    accentColor={accentColor}
                    tableHeaderColor={tableHeaderColor}
                    subtotal={subtotal}
                    discount={discount}
                    total={total}
                    renderEditableText={renderEditableText}
                    renderTableSettings={renderTableSettings}
                    handlePageSettingChange={handlePageSettingChange}
                    handleSelectAll={handleSelectAll}
                    handleSelectItem={handleSelectItem}
                    handleDeliveryMethodChange={handleDeliveryMethodChange}
                />
            </Suspense>
            {isEditMode && (
                <Box
                    sx={{
                        mt: 2,
                        p: 2,
                        border: `1px solid ${theme.palette.divider}`,
                        bgcolor: "background.paper",
                        color: "text.primary",
                    }}
                >
                    {renderTableSettings()}
                </Box>
            )}
        </>
    );
});

EditCartCom.displayName = "EditCartCom";
EditCartCom.propTypes = indexProps;

export default EditCartCom;
