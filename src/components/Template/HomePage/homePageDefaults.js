import { getDefaultResponsiveHeights } from "./utils/responsiveBanner.js";

export const DEFAULT_NAV_ITEMS = [
    {name: "Home", path: "home", visible: true},
    {name: "About", path: "about", visible: true, isCustomPage: true},
    {name: "Contact", path: "contact", visible: true},
];

export const DEFAULT_HEADER_DATA = {
    navItems: DEFAULT_NAV_ITEMS,
    navLayout: "categories-left",
    logo: "",
    style: "modern",
    cartText: "Cart",
    logoText: "",
    showLogoText: false,
    position: "sticky",
    alignment: "center",
    loginText: "",
    showTopBar: true,
    showNavigation: true,
    showAllCategories: true,
    allCategoriesText: "All Categories",
    categoryPosition: "left",
    showCategorySidebar: true,
    maxVisibleNavItems: 3,
    moreMenuLabel: "More",
};

export const createDefaultHeaderData = () => ({
    ...DEFAULT_HEADER_DATA,
    navItems: DEFAULT_NAV_ITEMS.map((item) => ({...item})),
});

export const DEFAULT_BANNER_DATA = {
    showBanner: true,
    autoPlay: true,
    autoPlayInterval: 3000,
    borderRadius: 20,
    height: 340,
    showIndicators: true,
    alignment: "center",
    style: "modern",
    position: "center",
    allCategoriesText: "",
    title: "ELEGANCE & TIMELESS LUXURY",
    subtitle: "Discover exceptional craftsmanship, refined designs, and exclusive collections tailored for distinction.",
    showTextSection: true,
    textPosition: "left",
    responsiveHeight: {
        desktop: 340,
        tablet: 280,
        mobile: 200,
    },
    responsiveBanners: {
        desktop: null,
        tablet: null,
        mobile: null,
    },
};

export const createDefaultBannerData = (desktopHeight = 340) => {
    const responsiveHeight = getDefaultResponsiveHeights(desktopHeight);
    return {
        ...DEFAULT_BANNER_DATA,
        height: responsiveHeight.desktop,
        responsiveHeight,
        responsiveBanners: {...DEFAULT_BANNER_DATA.responsiveBanners},
    };
};

export const DEFAULT_BANNER_EDITOR_DATA = {
    ...DEFAULT_BANNER_DATA,
    banners: [
        {
            id: 1,
            image: "",
            title: "",
            subtitle: "",
            link: "",
            active: true,
        },
    ],
};

export const createDefaultBannerEditorData = () => ({
    ...DEFAULT_BANNER_EDITOR_DATA,
    responsiveHeight: {...DEFAULT_BANNER_DATA.responsiveHeight},
    responsiveBanners: {...DEFAULT_BANNER_DATA.responsiveBanners},
    banners: DEFAULT_BANNER_EDITOR_DATA.banners.map((banner) => ({...banner})),
});

export const DEFAULT_FEATURES_DATA = [
    {
        key: "fastShipping",
        icon: "LocalShipping",
        link: "#",
        title: "Fast Shipping",
        iconSrc: null,
        description: "Experience Lightning-Fast Shipping Of All Your Orders",
    },
    {
        key: "qualityProducts",
        icon: "Security",
        link: "#",
        title: "Quality Products",
        iconSrc: null,
        description: "We Believe In Offering Nothing But The Best",
    },
    {
        key: "onlineSupport",
        icon: "Support",
        link: "#",
        title: "Online Support",
        iconSrc: null,
        description: "24/7 Customer Support To Assist You",
    },
    {
        key: "securePayment",
        icon: "Payment",
        link: "#",
        title: "Secure Payment",
        iconSrc: null,
        description: "Safe With State-Of-The-Art Encryption As Well As Secure Payment",
    },
];

export const createDefaultFeaturesData = (position = "below_banner") => {
    const list = DEFAULT_FEATURES_DATA.map((feature) => ({...feature}));
    list.position = position;
    return list;
};

export const normalizeFeaturesData = (features, defaultPosition = "below_banner") => {
    const fallback = createDefaultFeaturesData();
    let source = fallback;
    let position = defaultPosition;

    if (Array.isArray(features) && features.length > 0) {
        source = features;
        if (features.position) {
            position = features.position;
        }
    } else if (features && typeof features === "object" && !Array.isArray(features)) {
        if (features.position) {
            position = features.position;
        }
        if (Array.isArray(features.features) && features.features.length > 0) {
            source = features.features;
        }
    }

    const normalized = source.map((feature, index) => ({
        key: feature?.key ?? fallback[index]?.key ?? `feature-${index}`,
        icon: feature?.icon ?? fallback[index]?.icon ?? "LocalShipping",
        link: feature?.link ?? fallback[index]?.link ?? "#",
        title: feature?.title ?? fallback[index]?.title ?? "",
        iconSrc: feature?.iconSrc ?? fallback[index]?.iconSrc ?? null,
        description:
            feature?.description ?? feature?.subText ?? feature?.about ?? fallback[index]?.description ?? "",
    }));

    normalized.position = position;
    return normalized;
};

export const DEFAULT_FOOTER_DATA = {
    logo: "/Logo2.png",
    style: "modern",
    alignment: "left",
    showNewsletter: true,
    aboutText:
        "Discover A Seamless Marketplace Where Multiple Vendors Offer Top-Quality Products At Competitive Prices. Shop With Confidence And Enjoy Your One-Stop Destination For Diverse Shopping Needs!",
    columns: [
        {
            title: "About",
            links: [
                {label: "About Us", path: "about", isLink: false},
                {label: "Company Info", path: "about", isLink: false},
                {label: "FAQ", path: "contact", isLink: false},
                {label: "Privacy Policy", path: "privacy-policy", isLink: false},
                {label: "Terms & Conditions", path: "terms-and-conditions", isLink: false},
            ],
        },
        {
            title: "Buy",
            links: [
                {label: "Registration", path: "signup", isLink: false},
                {label: "Help", path: "contact", isLink: false},
                {label: "Stores", path: "home", isLink: false},
            ],
        },
        {
            title: "Help & Contact",
            links: [
                {label: "Contact Us", path: "contact", isLink: false},
                {label: "Announcements", path: "home", isLink: false},
                {label: "Stores", path: "home", isLink: false},
            ],
        },
        {
            title: "Stay Connected",
            links: [
                {
                    label: "Follow us on social media for updates and special offers.",
                    path: "https://facebook.com",
                    isLink: true,
                },
            ],
        },
    ],
    copyright: "Biz Buddy Shops © Copyright Reserved.",
};

export const normalizeFooterLink = (link) => {
    if (typeof link === "string") {
        const isExt = /^https?:\/\//i.test(link);
        return {
            label: link,
            path: link,
            isLink: isExt,
            to: link,
            isExternal: isExt,
        };
    }

    const rawPath = link?.path ?? link?.to ?? link?.href ?? "";
    const isExt = Boolean(
        link?.isLink === true ||
        link?.isLink === "true" ||
        link?.isExternal === true ||
        link?.isExternal === "true" ||
        (typeof rawPath === "string" && /^https?:\/\//i.test(rawPath))
    );
    const label = link?.label ?? link?.text ?? (typeof rawPath === "string" ? rawPath : "");

    return {
        label: typeof label === "string" ? label : "",
        path: typeof rawPath === "string" ? rawPath : "",
        isLink: isExt,
        to: typeof rawPath === "string" ? rawPath : "",
        isExternal: isExt,
        icon: link?.icon ?? null,
    };
};

export const normalizeFooterColumns = (columns) => {
    if (!Array.isArray(columns)) {
        return createDefaultFooterData().columns;
    }
    return columns.map((column, colIdx) => ({
        title: typeof column?.title === "string" ? column.title : `Column ${colIdx + 1}`,
        links: Array.isArray(column?.links)
            ? column.links.map(normalizeFooterLink)
            : [],
    }));
};

export const createDefaultFooterData = () => ({
    ...DEFAULT_FOOTER_DATA,
    columns: DEFAULT_FOOTER_DATA.columns.map((column) => ({
        ...column,
        links: (column.links || []).map((link) => normalizeFooterLink(link)),
    })),
});

export const normalizeFooterData = (data = {}) => {
    const fallback = createDefaultFooterData();
    const source = data || {};

    let columns = source.columns;
    if (Array.isArray(columns)) {
        columns = normalizeFooterColumns(columns);
    } else {
        columns = fallback.columns;
    }

    return {
        ...fallback,
        ...source,
        columns,
        aboutText: source.aboutText ?? fallback.aboutText,
        copyright: source.copyright ?? fallback.copyright,
        logo: source.logo ?? fallback.logo,
        style: source.style ?? fallback.style,
        alignment: source.alignment ?? fallback.alignment,
        showNewsletter: source.showNewsletter ?? fallback.showNewsletter,
    };
};

export const DEFAULT_SECTIONS = [
    {type: "STOCK_CLEARANCE", title: "Stock Clearance"},
    {type: "NEW_ARRIVALS", title: "New Arrivals"},
    {type: "JUST_FOR_YOU", title: "Just For You"},
];

export const getDefaultSections = () =>
    DEFAULT_SECTIONS.map((section, idx) => ({
        sectionKey: `${section.type}-${idx}-${Date.now()}`,
        ...section,
        props: section.props || {},
    }));

export const DEFAULT_PAGE_OPTIONS = [
    {id: "home", name: "Home", path: "home"},
    {id: "contact", name: "Contact", path: "contact"},
    {id: "about", name: "About", path: "about", isCustomPage: true},
];

export const DEFAULT_SECTION_TYPE_OPTIONS = [
    {type: "STOCK_CLEARANCE", label: "Stock Clearance"},
    {type: "NEW_ARRIVALS", label: "New Arrivals"},
    {type: "JUST_FOR_YOU", label: "Just For You"},
    {type: "PROMOTION", label: "Promotion"},
    {type: "VIDEO", label: "Videos"},
];

