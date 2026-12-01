import PropTypes from "prop-types";

export const cartProductShape = PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    price: PropTypes.number.isRequired,
    quantity: PropTypes.number.isRequired,
    image: PropTypes.string,
});

export const textContentShape = PropTypes.shape({
    pageTitle: PropTypes.string,
    orderSummaryTitle: PropTypes.string,
    subTotalText: PropTypes.string,
    discountText: PropTypes.string,
    totalText: PropTypes.string,
    payButtonText: PropTypes.string,
});

export const pageSettingsShape = PropTypes.shape({
    isShowDeleteButtonEachRow: PropTypes.bool,
    isShowProductImage: PropTypes.bool,
    isShowDiscount: PropTypes.bool,
});

export const fontSettingsShape = PropTypes.shape({
    header1: PropTypes.shape({
        font: PropTypes.string,
        style: PropTypes.string,
        size: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        color: PropTypes.string,
    }),
    header2: PropTypes.shape({
        font: PropTypes.string,
        style: PropTypes.string,
        size: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        color: PropTypes.string,
    }),
    header3: PropTypes.shape({
        font: PropTypes.string,
        style: PropTypes.string,
        size: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        color: PropTypes.string,
    }),
});

export const paletteShape = PropTypes.shape({
    primary: PropTypes.string,
    secondary: PropTypes.string,
});

export const indexProps = {
    isEditMode: PropTypes.bool,
    selectedTheme: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    templateId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export const templateProps = {
    isEditMode: PropTypes.bool,
    products: PropTypes.arrayOf(cartProductShape).isRequired,
    selectedItems: PropTypes.arrayOf(PropTypes.number).isRequired,
    selectAll: PropTypes.bool.isRequired,
    deliveryMethod: PropTypes.string.isRequired,
    tempTextContent: textContentShape,
    tempPageSettings: pageSettingsShape,
    fontSettings: fontSettingsShape.isRequired,
    selectedColorPalette: paletteShape,
    selectedPalette: paletteShape.isRequired,
    accentColor: PropTypes.string.isRequired,
    tableHeaderColor: PropTypes.string,
    subtotal: PropTypes.number.isRequired,
    discount: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired,
    renderEditableText: PropTypes.func.isRequired,
    renderTableSettings: PropTypes.func.isRequired,
    handlePageSettingChange: PropTypes.func.isRequired,
    handleSelectAll: PropTypes.func.isRequired,
    handleSelectItem: PropTypes.func.isRequired,
    handleDeliveryMethodChange: PropTypes.func.isRequired,
};
