import {
    Box,
    Card,
    CardContent,
    Grid,
    IconButton,
    Paper,
    Rating,
    Stack,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import EditableButton from "../../component/EditableButton.jsx";
import {templateProps} from "../EditProductCom.type.js";
import product1 from "../../../../assets/images/SampleProducts/product1.png";
import product2 from "../../../../assets/images/SampleProducts/product2.png";
import product3 from "../../../../assets/images/SampleProducts/product3.png";
import product4 from "../../../../assets/images/SampleProducts/product4.png";

const thumbnailImages = [product1, product2, product3, product4];

const sampleProduct = {
    category: "Furniture",
    name: "EverRest Recliner Sofa",
    summary: "Recliner sofa with cup holders and USB ports.",
    stock: "20 items",
    minimumOrder: "Minimum order quantity (1)",
    price: "Rs 250,000.00",
    oldPrice: "Rs 275,000.00",
    descriptionTitle: "Product Description",
    description:
        "Designed for relaxed living rooms, this recliner sofa balances supportive seating with practical details like cup holders, USB charging, and easy-care upholstery.",
};

const EditProductComDefault = ({
    selectedColorPalette,
    isEditMode,
    isLoading,
    tempComponentContent,
    handelValueChange,
    handleRestoreDefault,
    selectedImageIndex,
    setSelectedImageIndex,
    quantity,
    setQuantity,
    renderToggleSettings,
    productStyles,
}) => {
    if (isLoading) return null;

    const palette = productStyles?.palette || selectedColorPalette || {primary: "#4F7BCD", secondary: "#F5F7FB"};
    const typography = productStyles?.typography || {};
    const button = productStyles?.button || {};
    const cardRadius = productStyles?.layout?.cardRadius || "8px";
    const panelRadius = productStyles?.layout?.panelRadius || "8px";
    const secondarySurface = palette.secondary || "#F5F7FB";
    const buttonBaseSx = {
        minHeight: button.minHeight || "52px",
        py: button.paddingY || "12px",
        px: 2,
        borderRadius: button.borderRadius || "4px",
        fontFamily: button.fontFamily,
        fontSize: button.fontSize || "16px",
        fontWeight: button.fontWeight || 700,
        fontStyle: button.fontStyle || "normal",
        textTransform: button.textTransform || "none",
        lineHeight: 1.2,
        boxShadow: "none",
        whiteSpace: "normal",
    };

    const handlePreviousImage = () => setSelectedImageIndex(Math.max(0, selectedImageIndex - 1));
    const handleNextImage = () => setSelectedImageIndex(Math.min(thumbnailImages.length - 1, selectedImageIndex + 1));

    const DeliveryLine = ({label, value, muted = false}) => (
        <Box
            sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 2,
                py: 1.2,
                borderBottom: "1px solid rgba(15, 23, 42, 0.10)",
                "&:last-of-type": {borderBottom: 0},
            }}
        >
            <Typography sx={{...(typography.meta || {}), color: muted ? "#64748B" : "#111827"}}>
                {label}
            </Typography>
            <Typography sx={{...(typography.meta || {}), color: muted ? "#64748B" : "#111827", fontWeight: 700, textAlign: "right"}}>
                {value}
            </Typography>
        </Box>
    );

    return (
        <Paper
            elevation={0}
            sx={{
                px: {xs: 2, sm: 3, lg: 4},
                py: {xs: 2, md: 3},
                overflow: "hidden",
                bgcolor: "#fff",
                border: `2px solid ${palette.primary}`,
                borderRadius: cardRadius,
            }}
        >
            <Box sx={{maxWidth: productStyles?.layout?.contentMaxWidth || "1440px", mx: "auto"}}>
                <Box sx={{display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1.5, mb: {xs: 2, md: 3}}}>
                    <Typography component="span" sx={{...(typography.breadcrumb || {}), color: "#334155"}}>
                        Home
                    </Typography>
                    <Typography component="span" sx={{...(typography.breadcrumb || {}), color: "#94A3B8"}}>
                        /
                    </Typography>
                    <Typography component="span" sx={{...(typography.breadcrumb || {}), color: "#334155", fontWeight: 600}}>
                        {sampleProduct.category}
                    </Typography>
                </Box>

                <Grid container spacing={{xs: 3, lg: 4}} alignItems="flex-start">
                    <Grid item xs={12} md={6} lg={5}>
                        <Box sx={{display: "flex", flexDirection: {xs: "column-reverse", sm: "row"}, gap: 2, alignItems: "stretch"}}>
                            {tempComponentContent?.showAllImages && (
                                <Stack
                                    spacing={1.5}
                                    direction={{xs: "row", sm: "column"}}
                                    sx={{
                                        flexShrink: 0,
                                        width: {xs: "100%", sm: 78},
                                        overflowX: {xs: "auto", sm: "visible"},
                                        pb: {xs: 0.5, sm: 0},
                                    }}
                                >
                                    {thumbnailImages.map((img, idx) => (
                                        <Paper
                                            key={img}
                                            elevation={0}
                                            sx={{
                                                border: selectedImageIndex === idx ? `2px solid ${palette.primary}` : "1px solid #E2E8F0",
                                                borderRadius: "6px",
                                                width: 76,
                                                height: 76,
                                                minWidth: 76,
                                                overflow: "hidden",
                                                cursor: "pointer",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                bgcolor: "#fff",
                                            }}
                                            onClick={() => setSelectedImageIndex(idx)}
                                        >
                                            <Box
                                                component="img"
                                                src={img}
                                                alt={`Product thumbnail ${idx + 1}`}
                                                sx={{width: "100%", height: "100%", objectFit: "cover"}}
                                            />
                                        </Paper>
                                    ))}
                                </Stack>
                            )}

                            <Card
                                elevation={0}
                                sx={{
                                    border: "1px solid #E2E8F0",
                                    borderRadius: cardRadius,
                                    width: "100%",
                                    aspectRatio: "1 / 1",
                                    minHeight: {xs: 300, sm: 420},
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    position: "relative",
                                    overflow: "hidden",
                                    bgcolor: "#F8FAFC",
                                }}
                            >
                                <IconButton
                                    sx={{
                                        position: "absolute",
                                        left: 12,
                                        zIndex: 2,
                                        bgcolor: "#fff",
                                        border: "1px solid #E2E8F0",
                                        boxShadow: "none",
                                        "&:hover": {bgcolor: "#F8FAFC"},
                                    }}
                                    onClick={handlePreviousImage}
                                    disabled={selectedImageIndex === 0}
                                    size="small"
                                >
                                    <ArrowBackIosIcon fontSize="small"/>
                                </IconButton>
                                <Box
                                    component="img"
                                    src={thumbnailImages[selectedImageIndex]}
                                    alt="Selected product"
                                    sx={{width: "100%", height: "100%", objectFit: "contain", p: {xs: 2, sm: 3}}}
                                />
                                <IconButton
                                    sx={{
                                        position: "absolute",
                                        right: 12,
                                        zIndex: 2,
                                        bgcolor: "#fff",
                                        border: "1px solid #E2E8F0",
                                        boxShadow: "none",
                                        "&:hover": {bgcolor: "#F8FAFC"},
                                    }}
                                    onClick={handleNextImage}
                                    disabled={selectedImageIndex === thumbnailImages.length - 1}
                                    size="small"
                                >
                                    <ArrowForwardIosIcon fontSize="small"/>
                                </IconButton>
                            </Card>
                        </Box>
                    </Grid>

                    <Grid item xs={12} md={6} lg={4}>
                        <Box sx={{display: "flex", flexDirection: "column", gap: 2.2, minWidth: 0}}>
                            <Box>
                                <Typography component="h1" sx={{...(typography.title || {}), color: typography.title?.color || "#111827", mb: 1}}>
                                    {sampleProduct.name}
                                </Typography>
                                <Typography sx={{...(typography.body || {}), color: "#334155"}}>
                                    {sampleProduct.summary}
                                </Typography>
                            </Box>

                            <Box sx={{display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap"}}>
                                <Typography sx={{...(typography.meta || {}), color: "#334155"}}>5.0</Typography>
                                <Rating value={5} readOnly size="small" sx={{color: "#475569"}}/>
                                <Typography sx={{...(typography.meta || {}), color: "#334155"}}>Ratings</Typography>
                            </Box>

                            {tempComponentContent?.showAvailableStock && (
                                <Box sx={{display: "flex", alignItems: {xs: "flex-start", sm: "center"}, flexDirection: {xs: "column", sm: "row"}, gap: 1.5}}>
                                    <Typography sx={{...(typography.sectionHeading || {}), color: "#111827"}}>
                                        Quantity
                                    </Typography>
                                    <Box
                                        sx={{
                                            bgcolor: secondarySurface,
                                            px: 2,
                                            py: 0.9,
                                            borderRadius: "999px",
                                            color: "#111827",
                                            fontWeight: 600,
                                            ...(typography.meta || {}),
                                        }}
                                    >
                                        {sampleProduct.stock}
                                    </Box>
                                </Box>
                            )}

                            <Box>
                                <Typography sx={{...(typography.meta || {}), color: "#111827", mb: 1.5}}>
                                    {sampleProduct.minimumOrder}
                                </Typography>
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: "48px minmax(72px, 1fr) 48px",
                                        alignItems: "center",
                                        width: "100%",
                                        maxWidth: 300,
                                        height: 50,
                                        bgcolor: secondarySurface,
                                        borderRadius: "6px",
                                        overflow: "hidden",
                                    }}
                                >
                                    <IconButton
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        disabled={quantity <= 1}
                                        sx={{color: "#0F172A"}}
                                        size="small"
                                    >
                                        <RemoveIcon/>
                                    </IconButton>
                                    <Typography sx={{...(typography.sectionHeading || {}), color: "#0F172A", textAlign: "center"}}>
                                        {quantity}
                                    </Typography>
                                    <IconButton
                                        onClick={() => setQuantity(quantity + 1)}
                                        sx={{color: "#0F172A"}}
                                        size="small"
                                    >
                                        <AddIcon/>
                                    </IconButton>
                                </Box>
                            </Box>

                            <Box sx={{display: "flex", alignItems: "baseline", gap: 1.5, flexWrap: "wrap"}}>
                                <Typography component="p" sx={{...(typography.price || {}), color: palette.primary}}>
                                    {sampleProduct.price}
                                </Typography>
                                <Typography sx={{...(typography.meta || {}), textDecoration: "line-through", color: "#94A3B8", fontWeight: 600}}>
                                    {sampleProduct.oldPrice}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    <Grid item xs={12} lg={3}>
                        <Stack spacing={2} sx={{position: {lg: "sticky"}, top: {lg: 24}}}>
                            <Card
                                elevation={0}
                                sx={{
                                    bgcolor: secondarySurface,
                                    borderRadius: panelRadius,
                                    border: "1px solid #E8EEF8",
                                    width: "100%",
                                }}
                            >
                                <CardContent sx={{p: {xs: 2, md: 3}, "&:last-child": {pb: {xs: 2, md: 3}}}}>
                                    <Box sx={{display: "flex", alignItems: "center", gap: 1.25, mb: 1.5}}>
                                        <LocalShippingIcon sx={{color: "#0F172A"}}/>
                                        <Typography sx={{...(typography.sectionHeading || {}), color: "#0F172A"}}>
                                            Available Delivery Options
                                        </Typography>
                                    </Box>
                                    <DeliveryLine label="Shipping Available" value="Rs. 2500"/>
                                    <DeliveryLine label="Pickup Available" value="Free"/>
                                    <Box sx={{pt: 1.4}}>
                                        <Typography sx={{...(typography.meta || {}), color: "#475569"}}>
                                            Estimated delivery: Aug 24 - Aug 31
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </Card>

                            <Box sx={{display: "flex", alignItems: "stretch", gap: 1.5, width: "100%"}}>
                                <IconButton
                                    sx={{
                                        width: 52,
                                        height: 52,
                                        flexShrink: 0,
                                        bgcolor: "#F8FAFC",
                                        color: "#64748B",
                                        border: "1px solid #E2E8F0",
                                        borderRadius: "50%",
                                        "&:hover": {bgcolor: "#F1F5F9"},
                                    }}
                                >
                                    <FavoriteBorderIcon/>
                                </IconButton>
                                <Box sx={{flex: 1, minWidth: 0}}>
                                    <EditableButton
                                        value={tempComponentContent.addToCartBtnText}
                                        variant={button.secondary?.variant || "outlined"}
                                        isEdit={isEditMode}
                                        handelValueChange={(e) => handelValueChange("addToCartBtnText", e.target.value)}
                                        selectedColorPalette={selectedColorPalette}
                                        handleRestoreDefault={() => handleRestoreDefault("addToCartBtnText")}
                                        sx={{
                                            ...buttonBaseSx,
                                            color: button.secondary?.color || palette.primary,
                                            backgroundColor: button.secondary?.backgroundColor || "transparent",
                                            borderColor: button.secondary?.borderColor || palette.primary,
                                            borderWidth: 1.5,
                                            "&:hover": {
                                                borderColor: button.secondary?.borderColor || palette.primary,
                                                bgcolor: secondarySurface,
                                                boxShadow: "none",
                                            },
                                        }}
                                    />
                                </Box>
                            </Box>
                            <EditableButton
                                value={tempComponentContent.buyNowBtnText}
                                variant={button.primary?.variant || "contained"}
                                isEdit={isEditMode}
                                handelValueChange={(e) => handelValueChange("buyNowBtnText", e.target.value)}
                                selectedColorPalette={selectedColorPalette}
                                handleRestoreDefault={() => handleRestoreDefault("buyNowBtnText")}
                                sx={{
                                    ...buttonBaseSx,
                                    color: button.primary?.color || "#ffffff",
                                    backgroundColor: button.primary?.backgroundColor || palette.primary,
                                    borderColor: button.primary?.borderColor || palette.primary,
                                    "&:hover": {
                                        backgroundColor: button.primary?.backgroundColor || palette.primary,
                                        filter: "brightness(0.95)",
                                        boxShadow: "none",
                                    },
                                }}
                            />
                        </Stack>
                    </Grid>
                </Grid>

                <Box sx={{mt: {xs: 4, md: 5}, pt: {xs: 3, md: 4}, borderTop: "1px solid #E2E8F0"}}>
                    <Typography sx={{...(typography.sectionHeading || {}), color: "#111827", mb: 1}}>
                        {sampleProduct.descriptionTitle}
                    </Typography>
                    <Typography sx={{...(typography.body || {}), color: "#334155", maxWidth: 960}}>
                        {sampleProduct.description}
                    </Typography>
                </Box>

                {isEditMode && renderToggleSettings({
                    tempComponentContent,
                    handelValueChange,
                    selectedColorPalette,
                })}
            </Box>
        </Paper>
    );
};

EditProductComDefault.propTypes = templateProps;

export default EditProductComDefault;
