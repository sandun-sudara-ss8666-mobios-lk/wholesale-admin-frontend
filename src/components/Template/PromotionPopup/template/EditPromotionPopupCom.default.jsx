import PropTypes from "prop-types";
import { Box } from "@mui/material";
import PromotionPopupManager from "../PromotionPopupManager.jsx";

const EditPromotionPopupComDefault = ({
    selectedColorPalette,
    isEditMode,
    config,
    onConfigChange,
}) => {
    return (
        <Box sx={{ width: "100%", minHeight: "100%", backgroundColor: "#F8FAFC" }}>
            <PromotionPopupManager
                config={config}
                onChange={onConfigChange}
                selectedColorPalette={selectedColorPalette}
                isEditMode={isEditMode}
            />
        </Box>
    );
};

EditPromotionPopupComDefault.propTypes = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool,
    config: PropTypes.object,
    onConfigChange: PropTypes.func,
    isThumbnail: PropTypes.bool,
};

export default EditPromotionPopupComDefault;
