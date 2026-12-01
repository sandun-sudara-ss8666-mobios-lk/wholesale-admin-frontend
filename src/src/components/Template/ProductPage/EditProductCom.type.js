import PropTypes from "prop-types";

const typographyStyleShape = PropTypes.shape({
    fontFamily: PropTypes.string,
    fontSize: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    fontStyle: PropTypes.string,
    fontWeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    color: PropTypes.string,
    lineHeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
});

const productStylesShape = PropTypes.shape({
    palette: PropTypes.shape({
        primary: PropTypes.string,
        secondary: PropTypes.string,
    }),
    typography: PropTypes.shape({
        breadcrumb: typographyStyleShape,
        title: typographyStyleShape,
        sectionHeading: typographyStyleShape,
        body: typographyStyleShape,
        meta: typographyStyleShape,
        price: typographyStyleShape,
    }),
    button: PropTypes.shape({
        fontFamily: PropTypes.string,
        fontSize: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        fontStyle: PropTypes.string,
        fontWeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        borderRadius: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        paddingY: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        minHeight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        textTransform: PropTypes.string,
        primary: PropTypes.object,
        secondary: PropTypes.object,
    }),
    layout: PropTypes.object,
});

export const templateProps = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool.isRequired,
    isLoading: PropTypes.bool.isRequired,
    tempComponentContent: PropTypes.object,
    handelValueChange: PropTypes.func.isRequired,
    handleRestoreDefault: PropTypes.func.isRequired,
    selectedImageIndex: PropTypes.number.isRequired,
    setSelectedImageIndex: PropTypes.func.isRequired,
    quantity: PropTypes.number.isRequired,
    setQuantity: PropTypes.func.isRequired,
    renderToggleSettings: PropTypes.func,
    fontSettings: PropTypes.object,
    buttonSettings: PropTypes.object,
    productStyles: productStylesShape,
};

export const indexProps = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool.isRequired,
};
