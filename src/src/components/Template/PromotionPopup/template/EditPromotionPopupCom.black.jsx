import PropTypes from "prop-types";
import { Box } from "@mui/material";
import PromotionPopupManager from "../PromotionPopupManager.jsx";

const EditPromotionPopupComBlack = ({
    selectedColorPalette,
    isEditMode,
    config,
    onConfigChange,
}) => {
    const darkPalette = {
        primary: selectedColorPalette?.primary || "#FF2A6D",
        ...selectedColorPalette,
    };

    return (
        <Box sx={{ width: "100%", minHeight: "100%", backgroundColor: "#1E1E1E" }}>
            <PromotionPopupManager
                config={config}
                onChange={onConfigChange}
                selectedColorPalette={darkPalette}
                isEditMode={isEditMode}
            />
        </Box>
    );
};

EditPromotionPopupComBlack.propTypes = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool,
    config: PropTypes.object,
    onConfigChange: PropTypes.func,
    isThumbnail: PropTypes.bool,
};

export default EditPromotionPopupComBlack;
