import PropTypes from "prop-types";

export const getContactLabel = (type) => {
    if (type === "phone") return "Phone";
    if (type === "email") return "E-mail";
    if (type === "address") return "Address";
    return type || "Contact";
};

export const templateProps = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool.isRequired,
    isLoading: PropTypes.bool.isRequired,
    componentContent: PropTypes.object,
    tempComponentContent: PropTypes.object,
    contacts: PropTypes.array,
    handelValueChange: PropTypes.func.isRequired,
    handleRestoreDefault: PropTypes.func.isRequired,
    handleAddContact: PropTypes.func.isRequired,
    handleContactChange: PropTypes.func.isRequired,
    handleRemoveContact: PropTypes.func.isRequired,
    handleDragEnd: PropTypes.func.isRequired,
    renderContactManager: PropTypes.func.isRequired,
    formData: PropTypes.object,
    onInputChange: PropTypes.func,
    onSendMessage: PropTypes.func,
};

export const indexProps = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool.isRequired,
};
