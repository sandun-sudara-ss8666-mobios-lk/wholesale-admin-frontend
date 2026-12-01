import PropTypes from "prop-types";

export const promotionBannerImagePropType = PropTypes.shape({
    file: PropTypes.any,
    preview: PropTypes.string,
    url: PropTypes.string,
    name: PropTypes.string,
});

export const promotionFloatingIconPropType = PropTypes.shape({
    file: PropTypes.any,
    preview: PropTypes.string,
    url: PropTypes.string,
    name: PropTypes.string,
    position: PropTypes.oneOf(["bottom-right", "bottom-left"]),
});

export const promotionContentPropType = PropTypes.shape({
    offerTitle: PropTypes.string,
    offerDescription: PropTypes.string,
    namePlaceholder: PropTypes.string,
    contactMethod: PropTypes.oneOf(["phone", "email"]),
    defaultCountry: PropTypes.string,
    ctaButtonText: PropTypes.string,
    disclaimerText: PropTypes.string,
});

export const promotionConfigPropType = PropTypes.shape({
    layout: PropTypes.oneOf(["image_left", "image_right", "form_only"]),
    bannerImage: promotionBannerImagePropType,
    floatingIcon: promotionFloatingIconPropType,
    content: promotionContentPropType,
    isActive: PropTypes.boolean,
});

export const indexProps = {
    selectedColorPalette: PropTypes.object,
    isEditMode: PropTypes.bool,
    setIsEditMode: PropTypes.func,
    templateId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    pageName: PropTypes.string,
    path: PropTypes.string,
};
