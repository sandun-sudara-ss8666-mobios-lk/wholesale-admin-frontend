import {useState} from "react";
import {Box, Breadcrumbs, Button, Container, Grid, IconButton, Stack, Typography} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import {CalendarClock, MapPin, Truck} from "lucide-react";
import EditableButton from "../../component/EditableButton.jsx";
import {templateProps} from "../EditProductCom.type.js";
import LoadingSpinner from "../../../LoadingSpinner/LoadingSpinner.jsx";
import product1 from "../../../../assets/images/SampleProducts/product1.png";
import product2 from "../../../../assets/images/SampleProducts/product2.png";
import product3 from "../../../../assets/images/SampleProducts/product3.png";
import product4 from "../../../../assets/images/SampleProducts/product4.png";
import PropTypes from "prop-types";

const thumbnailImages = [product1, product2, product3, product4];
const productTabs = ["Description", "Customer Reviews", "Specifications"];

const DeliveryRow = ({icon: Icon, label, value, accent, accentColor}) => (
    <Box
        sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            py: 1.5,
            borderBottom: "1px solid rgba(255,255,255,0.10)",
            "&:last-of-type": {borderBottom: 0},
        }}
    >
        <Box sx={{display: "flex", alignItems: "center", gap: 1.5, color: "rgba(255,255,255,0.62)", fontSize: 14}}>
            <Icon size={16} color={accentColor}/>
            {label}
        </Box>
        <Typography sx={{fontSize: 14, color: accent ? accentColor : "rgba(255,255,255,0.86)"}}>
            {value}
        </Typography>
    </Box>
);

const EleganceDeliveryCard = ({accent}) => (
    <Box sx={{border: `1px solid ${accent}77`, backgroundColor: "rgba(255,255,255,0.055)", p: 3}}>
        <Typography sx={{fontFamily: "Georgia, serif", fontSize: 22, mb: 1.5, color: accent, letterSpacing: 0.3}}>
            Delivery Options
        </Typography>
        <DeliveryRow icon={Truck} label="Shipping Available" value="RS 150" accentColor={accent}/>
        <DeliveryRow icon={MapPin} label="Pickup Available" value="Free" accent accentColor={accent}/>
        <DeliveryRow icon={CalendarClock} label="Estimated Delivery" value="3 day(s)" accentColor={accent}/>
    </Box>
);

const RelatedTags = ({accent}) => (
    <Box sx={{mt: 4, pt: 3, borderTop: "1px solid rgba(255,255,255,0.12)", display: "flex", flexWrap: "wrap", gap: 1.5, alignItems: "center"}}>
        <Typography sx={{fontFamily: "Georgia, serif", color: accent, fontSize: 17, mr: 1}}>
            Related Tags:
        </Typography>
        {["Lorem ipsum", "Electrical", "Featured"].map((tag) => (
            <Box
                key={tag}
                sx={{
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: "rgba(255,255,255,0.72)",
                    px: 1.75,
                    py: 0.75,
                    fontSize: 12,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                }}
            >
                {tag}
            </Box>
        ))}
    </Box>
);

const EditProductComBlack = ({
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
    buttonSettings,
}) => {
    const [activeTab, setActiveTab] = useState("Description");

    if (isLoading) return <LoadingSpinner/>;

    const accent = selectedColorPalette?.primary || "#d0af4f";
    const accentDark = selectedColorPalette?.primary || accent;
    const pageBg = "#070706";
    const panelBg = "rgba(18,17,15,0.74)";
    const borderColor = "rgba(255,255,255,0.12)";
    const productName = "Lorem ipsum";
    const productSummary = "Lorem ipsum dolor sit amet consectetur.";

    const handlePreviousImage = () => {
        setSelectedImageIndex(Math.max(0, selectedImageIndex - 1));
    };

    const handleNextImage = () => {
        setSelectedImageIndex(Math.min(thumbnailImages.length - 1, selectedImageIndex + 1));
    };

    const button = productStyles?.button || {};
    const buttonRadius = button?.borderRadius ?? (buttonSettings?.cornerRadius != null ? `${buttonSettings.cornerRadius}px` : "0px");

    const buttonSx = {
        minWidth: 0,
        py: button?.paddingY || 1.45,
        borderRadius: buttonRadius,
        fontWeight: button?.fontWeight || 900,
        fontFamily: button?.fontFamily,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        boxShadow: "none",
    };

    const createButtons = () => (
        <Stack
            spacing={1.5}
            sx={{
                width: "100%",
                "& .MuiInputBase-root": {
                    borderRadius: buttonRadius,
                    color: "#fff",
                    backgroundColor: "rgba(255,255,255,0.06)",
                },
                "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: `${accent}77`,
                },
                "& .MuiSvgIcon-root": {
                    color: accent,
                },
            }}
        >
            <EditableButton
                value={tempComponentContent.addToCartBtnText}
                variant="outlined"
                isEdit={isEditMode}
                handelValueChange={(e) => handelValueChange("addToCartBtnText", e.target.value)}
                selectedColorPalette={selectedColorPalette}
                handleRestoreDefault={() => handleRestoreDefault("addToCartBtnText")}
                sx={{
                    ...buttonSx,
                    color: accent,
                    border: `1px solid ${accent}aa`,
                    "&:hover": {border: `1px solid ${accent}`, backgroundColor: `${accent}18`},
                }}
            />
            <EditableButton
                value={tempComponentContent.buyNowBtnText}
                variant="contained"
                isEdit={isEditMode}
                handelValueChange={(e) => handelValueChange("buyNowBtnText", e.target.value)}
                selectedColorPalette={selectedColorPalette}
                handleRestoreDefault={() => handleRestoreDefault("buyNowBtnText")}
                sx={{
                    ...buttonSx,
                    backgroundColor: accent,
                    color: "#11100d",
                    "&:hover": {backgroundColor: accentDark, boxShadow: "none"},
                }}
            />
        </Stack>
    );

    const preview = (
        <Box
            sx={{
                minHeight: "100vh",
                background: `radial-gradient(circle at top left, ${accent}20 0, transparent 34%), linear-gradient(135deg, ${pageBg} 0%, #12110f 58%, #050504 100%)`,
                color: "rgba(255,255,255,0.88)",
                pb: 8,
            }}
        >
            <Container maxWidth="xl" sx={{pt: {xs: 3, md: 5}}}>
                <Box sx={{mb: {xs: 5, md: 7}}}>
                    <Breadcrumbs
                        aria-label="breadcrumb"
                        sx={{
                            mb: 2,
                            color: "rgba(255,255,255,0.58)",
                            fontSize: 13,
                            letterSpacing: "0.16em",
                            textTransform: "uppercase",
                            "& .MuiBreadcrumbs-separator": {color: "rgba(255,255,255,0.28)"},
                        }}
                    >
                        <Typography sx={{color: "inherit", fontSize: 13, letterSpacing: "0.16em"}}>Home</Typography>
                        <Typography sx={{color: accent, fontSize: 13, letterSpacing: "0.16em"}}>Electrical items</Typography>
                    </Breadcrumbs>
                    <Typography
                        component="h1"
                        sx={{
                            fontFamily: "Georgia, serif",
                            fontSize: {xs: 36, md: 56},
                            lineHeight: 1.02,
                            color: "#fff",
                            maxWidth: 900,
                        }}
                    >
                        {productName}
                    </Typography>
                </Box>

                <Grid container spacing={{xs: 4, lg: 6}} alignItems="flex-start">
                    <Grid item xs={12} lg={9}>
                        <Box
                            sx={{
                                border: `1px solid ${borderColor}`,
                                backgroundColor: panelBg,
                                backdropFilter: "blur(18px)",
                                p: {xs: 2, md: 3},
                                minHeight: {lg: 560},
                                boxShadow: "0 30px 90px rgba(0,0,0,0.36)",
                            }}
                        >
                            <Grid container spacing={{xs: 3, md: 5}} alignItems="flex-start">
                                <Grid item xs={12} md={6}>
                                    <Box sx={{display: "flex", flexDirection: {xs: "column-reverse", sm: "row"}, gap: 2}}>
                                        {tempComponentContent?.showAllImages && (
                                            <Stack spacing={1.5} direction={{xs: "row", sm: "column"}} sx={{flexShrink: 0, overflowX: {xs: "auto", sm: "visible"}, pb: {xs: 0.5, sm: 0}}}>
                                                {thumbnailImages.map((img, idx) => (
                                                    <Box
                                                        key={img}
                                                        onClick={() => setSelectedImageIndex(idx)}
                                                        sx={{
                                                            border: selectedImageIndex === idx ? `2px solid ${accent}` : "1px solid rgba(255,255,255,0.14)",
                                                            borderRadius: 1,
                                                            width: 64,
                                                            height: 64,
                                                            flexShrink: 0,
                                                            overflow: "hidden",
                                                            cursor: "pointer",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            backgroundColor: "rgba(255,255,255,0.92)",
                                                        }}
                                                    >
                                                        <img src={img} alt={`thumb-${idx}`} style={{maxWidth: 56, maxHeight: 56}}/>
                                                    </Box>
                                                ))}
                                            </Stack>
                                        )}
                                        <Box
                                            sx={{
                                                flex: 1,
                                                position: "relative",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                backgroundColor: "rgba(255,255,255,0.04)",
                                                overflow: "hidden",
                                            }}
                                        >
                                            <IconButton
                                                sx={{
                                                    position: "absolute",
                                                    left: 8,
                                                    zIndex: 2,
                                                    bgcolor: "rgba(0,0,0,0.36)",
                                                    color: "#fff",
                                                    "&:hover": {bgcolor: "rgba(0,0,0,0.54)"},
                                                    "&.Mui-disabled": {bgcolor: "transparent", color: "rgba(255,255,255,0.2)"},
                                                }}
                                                onClick={handlePreviousImage}
                                                disabled={selectedImageIndex === 0}
                                                size="small"
                                            >
                                                <ArrowBackIosIcon fontSize="small"/>
                                            </IconButton>
                                            <img
                                                src={thumbnailImages[selectedImageIndex]}
                                                alt="main"
                                                style={{width: "100%", maxWidth: 420, maxHeight: 500, objectFit: "contain"}}
                                            />
                                            <IconButton
                                                sx={{
                                                    position: "absolute",
                                                    right: 8,
                                                    zIndex: 2,
                                                    bgcolor: "rgba(0,0,0,0.36)",
                                                    color: "#fff",
                                                    "&:hover": {bgcolor: "rgba(0,0,0,0.54)"},
                                                    "&.Mui-disabled": {bgcolor: "transparent", color: "rgba(255,255,255,0.2)"},
                                                }}
                                                onClick={handleNextImage}
                                                disabled={selectedImageIndex === thumbnailImages.length - 1}
                                                size="small"
                                            >
                                                <ArrowForwardIosIcon fontSize="small"/>
                                            </IconButton>
                                        </Box>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Box sx={{pt: {md: 1}, pr: {lg: 4}}}>
                                        <Typography component="h2" sx={{fontSize: {xs: 28, md: 36}, fontWeight: 800, color: "#fff", mb: 1}}>
                                            {productName}
                                        </Typography>
                                        <Typography sx={{fontSize: 18, color: "rgba(255,255,255,0.78)", mb: 3}}>
                                            {productSummary}
                                        </Typography>
                                        <Box sx={{display: "flex", alignItems: "center", gap: 1.5, color: "rgba(255,255,255,0.76)", mb: 4}}>
                                            <Typography sx={{fontSize: 18}}>5.0</Typography>
                                            <Typography sx={{fontSize: 20, letterSpacing: 0, color: "rgba(255,255,255,0.74)"}}>★★★★★</Typography>
                                            <Typography sx={{fontSize: 18}}>Ratings</Typography>
                                        </Box>

                                        {tempComponentContent?.showAvailableStock && (
                                            <Box sx={{display: "flex", alignItems: "center", gap: 2, mb: 4, flexWrap: "wrap"}}>
                                                <Typography sx={{fontSize: 24, fontWeight: 800, color: "#fff"}}>Quantity</Typography>
                                                <Box sx={{bgcolor: "rgba(255,255,255,0.08)", px: 2, py: 0.8, borderRadius: 999, color: "rgba(255,255,255,0.86)", fontSize: 18, fontWeight: 700}}>
                                                    1800 items
                                                </Box>
                                            </Box>
                                        )}

                                        <Box sx={{mb: 4}}>
                                            <Typography sx={{fontSize: 18, mb: 2, color: "rgba(255,255,255,0.86)"}}>
                                                Minimum order quantity (2)
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: "grid",
                                                    gridTemplateColumns: "48px minmax(80px, 1fr) 48px",
                                                    alignItems: "center",
                                                    width: "min(100%, 360px)",
                                                    height: 48,
                                                    bgcolor: "rgba(255,255,255,0.08)",
                                                    borderRadius: 1,
                                                }}
                                            >
                                                <IconButton onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} sx={{color: "rgba(255,255,255,0.72)"}} size="small">
                                                    <RemoveIcon/>
                                                </IconButton>
                                                <Typography sx={{textAlign: "center", color: "#fff", fontSize: 22}}>
                                                    {quantity}
                                                </Typography>
                                                <IconButton onClick={() => setQuantity(quantity + 1)} sx={{color: "rgba(255,255,255,0.72)"}} size="small">
                                                    <AddIcon/>
                                                </IconButton>
                                            </Box>
                                        </Box>

                                        <Box sx={{display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap"}}>
                                            <Box sx={{display: "flex", alignItems: "baseline", gap: 2, flexWrap: "wrap"}}>
                                                <Typography sx={{fontSize: {xs: 34, md: 42}, fontWeight: 900, color: "#fff"}}>
                                                    RS.7,000
                                                </Typography>
                                                <Typography sx={{textDecoration: "line-through", color: "rgba(255,255,255,0.42)", fontSize: 22, fontWeight: 600}}>
                                                    RS.10,000
                                                </Typography>
                                            </Box>
                                            <IconButton sx={{width: 56, height: 56, bgcolor: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.66)", "&:hover": {bgcolor: "rgba(255,255,255,0.13)"}}}>
                                                <FavoriteBorderIcon/>
                                            </IconButton>
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    </Grid>

                    <Grid item xs={12} lg={3}>
                        <Stack spacing={3} sx={{position: {lg: "sticky"}, top: {lg: 28}}}>
                            <Box sx={{border: `1px solid ${borderColor}`, backgroundColor: "rgba(255,255,255,0.045)", p: 2.5}}>
                                {createButtons()}
                            </Box>
                            <EleganceDeliveryCard accent={accent}/>
                        </Stack>
                    </Grid>
                </Grid>

                <Box sx={{mt: {xs: 6, md: 8}, pb: 4}}>
                    <Box sx={{display: "flex", gap: {xs: 2.5, md: 4}, borderBottom: `1px solid ${borderColor}`, overflowX: "auto"}}>
                        {productTabs.map((tab) => (
                            <Button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                sx={{
                                    position: "relative",
                                    minWidth: "max-content",
                                    pb: 1.5,
                                    px: 0,
                                    borderRadius: 0,
                                    color: activeTab === tab ? accent : "rgba(255,255,255,0.54)",
                                    fontSize: 12,
                                    letterSpacing: "0.24em",
                                    textTransform: "uppercase",
                                    "&:hover": {backgroundColor: "transparent", color: activeTab === tab ? accent : "rgba(255,255,255,0.82)"},
                                    "&::after": activeTab === tab ? {
                                        content: '""',
                                        position: "absolute",
                                        left: 0,
                                        right: 0,
                                        bottom: -1,
                                        height: "1px",
                                        backgroundColor: accent,
                                    } : {},
                                }}
                            >
                                {tab}
                            </Button>
                        ))}
                    </Box>

                    <Box sx={{py: 4}}>
                        <Box
                            sx={{
                                maxWidth: activeTab === "Specifications" ? "100%" : 900,
                                color: "rgba(255,255,255,0.72)",
                                border: `1px solid ${borderColor}`,
                                backgroundColor: "rgba(18,17,15,0.58)",
                                p: {xs: 2, md: 3},
                                "& .MuiTypography-root": {color: "rgba(255,255,255,0.78)"},
                                "& h1, & h2, & h3, & h4, & h5, & h6": {color: "#fff"},
                                "& p, & span, & li, & td, & div": {color: "rgba(255,255,255,0.72)", lineHeight: 1.8},
                                "& a": {color: accent},
                            }}
                        >
                            {activeTab === "Description" && (
                                <Typography sx={{lineHeight: 1.8}}>
                                    Lorem ipsum dolor sit amet consectetur. Ultrices lacus non facilisi maecenas est enim. Venenatis eleifend et tortor convallis sit ultricies nunc fermentum. Non nisi montes id habitasse diam leo a quisque cum.
                                </Typography>
                            )}
                            {activeTab === "Customer Reviews" && <Typography>No customer reviews yet.</Typography>}
                            {activeTab === "Specifications" && <Typography>No specifications available.</Typography>}
                        </Box>
                        {activeTab === "Description" && <RelatedTags accent={accent}/>}
                    </Box>
                </Box>
            </Container>
        </Box>
    );

    return (
        <>
            {preview}
            {isEditMode && (
                <Box sx={{mt: 2}}>
                    {renderToggleSettings({tempComponentContent, handelValueChange})}
                </Box>
            )}
        </>
    );
};

DeliveryRow.propTypes = {
    icon: PropTypes.elementType.isRequired,
    label: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    accent: PropTypes.bool,
    accentColor: PropTypes.string.isRequired,
};
EleganceDeliveryCard.propTypes = {accent: PropTypes.string.isRequired};
RelatedTags.propTypes = {accent: PropTypes.string.isRequired};
EditProductComBlack.propTypes = templateProps;

export default EditProductComBlack;
