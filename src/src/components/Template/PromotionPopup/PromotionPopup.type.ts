/**
 * TypeScript definitions and schemas for Discount & Promotion Popup Manager
 */

export type PromotionLayout = "image_left" | "image_right" | "form_only";

export type FloatingIconPosition = "bottom-right" | "bottom-left";

export type ContactMethod = "phone" | "email";

export interface PromotionBannerImage {
    file: File | null;
    preview: string;
    url?: string;
    name?: string;
}

export interface PromotionFloatingIcon {
    file: File | null;
    preview: string;
    url?: string;
    name?: string;
    position: FloatingIconPosition;
}

export interface PromotionContent {
    offerTitle: string;
    offerDescription: string;
    namePlaceholder: string;
    contactMethod: ContactMethod;
    defaultCountry: string;
    ctaButtonText: string;
    disclaimerText: string;
}

export interface PromotionTheme {
    primaryColor?: string;
    textColor?: string;
    backgroundColor?: string;
    cardBorderRadius?: number | string;
}

export interface PromotionConfig {
    layout: PromotionLayout;
    bannerImage: PromotionBannerImage;
    floatingIcon: PromotionFloatingIcon;
    content: PromotionContent;
    theme?: PromotionTheme;
    isActive?: boolean;
}

export interface LeadSubmissionData {
    name: string;
    contact: string;
    contactMethod: ContactMethod;
    countryCode?: string;
    submittedAt: string;
}

export interface PromotionPopupModalProps {
    open: boolean;
    onClose: () => void;
    config: PromotionConfig;
    selectedColorPalette?: {
        primary?: string;
        secondary?: string;
        [key: string]: any;
    };
    onSubmitLead?: (lead: LeadSubmissionData) => Promise<boolean | void> | boolean | void;
    isPreview?: boolean;
    previewMode?: "desktop" | "mobile";
}

export interface PromotionFloatingTriggerProps {
    config: PromotionConfig;
    onClick: () => void;
    selectedColorPalette?: {
        primary?: string;
        secondary?: string;
        [key: string]: any;
    };
    isPreview?: boolean;
}
