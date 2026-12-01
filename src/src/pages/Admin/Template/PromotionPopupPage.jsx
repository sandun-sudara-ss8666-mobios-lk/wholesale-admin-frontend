import { useRef } from "react";
import { Box, Breadcrumbs, Container, Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectSelectedPalette } from "../../../reducers/palletteReducer";
import EditPromotionPopupCom from "../../../components/Template/PromotionPopup/index.jsx";

const PromotionPopupPage = () => {
    const selectedColorPalette = useSelector(selectSelectedPalette);
    const promoRef = useRef(null);

    return (
        <Container
            maxWidth={false}
            sx={{
                py: 3,
                px: { xs: 1.5, sm: 3 },
                minHeight: "85vh",
            }}
        >
            {/* Breadcrumb Navigation */}
            <Breadcrumbs sx={{ mb: 2 }}>
                <Link
                    component={RouterLink}
                    to="/templates"
                    underline="hover"
                    color="inherit"
                    sx={{ fontSize: "0.875rem" }}
                >
                    Templates
                </Link>
                <Typography color="text.primary" sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                    Discount &amp; Promotion Popup Manager
                </Typography>
            </Breadcrumbs>

            {/* Promotion Popup Component */}
            <Box sx={{ width: "100%", height: "100%" }}>
                <EditPromotionPopupCom
                    ref={promoRef}
                    selectedColorPalette={selectedColorPalette}
                    isEditMode={true}
                    setIsEditMode={() => {}}
                    pageName="Promotion Popup"
                    path="promotion-popup"
                />
            </Box>
        </Container>
    );
};

export default PromotionPopupPage;
