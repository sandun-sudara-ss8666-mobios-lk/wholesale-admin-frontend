import PropTypes from "prop-types";

export const imageShape = PropTypes.shape({
    name: PropTypes.string,
    preview: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    file: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
});

export const contentShape = PropTypes.shape({
    title_1: PropTypes.string,
    title_2: PropTypes.string,
    title_3: PropTypes.string,
    image: imageShape,
});

export const paletteShape = PropTypes.shape({
    primary: PropTypes.string,
    secondary: PropTypes.string,
});

export const indexProps = {
    selectedColorPalette: paletteShape,
    isEditMode: PropTypes.bool,
    templateId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export const templateProps = {
    selectedColorPalette: paletteShape,
    isEditMode: PropTypes.bool,
    tempContent: contentShape.isRequired,
    imageInputId: PropTypes.string.isRequired,
    renderEditableText: PropTypes.func.isRequired,
    handleImageUpload: PropTypes.func.isRequired,
    handleImageInputClick: PropTypes.func.isRequired,
    handleRestoreDefaultImage: PropTypes.func.isRequired,
    getImagePreview: PropTypes.func.isRequired,
};
