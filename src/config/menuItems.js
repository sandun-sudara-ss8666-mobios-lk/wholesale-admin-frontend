import dashboardIcon from "@mui/icons-material/DashboardOutlined";
import ordersIcon from "@mui/icons-material/ShoppingCartOutlined";
import refundRequestsIcon from "@mui/icons-material/AutorenewOutlined";
import TemplateIcon from "@mui/icons-material/BackupTableOutlined";
import LocalOfferOutlined from "@mui/icons-material/LocalOfferOutlined";

// import dashboardIcon from '../assets/icons/dashboard.png';
// import ordersIcon from '../assets/icons/orders.png';
import bannerSetupIcon from "@mui/icons-material/AdUnitsOutlined";
import annoucementIcon from "@mui/icons-material/CampaignOutlined";
// import categorySetupIcon from '../assets/icons/categorySetup.png';
import brandsIcon from "@mui/icons-material/CategoryOutlined";
import categorySetupIcon from "@mui/icons-material/CategoryOutlined";
import customerIcon from "@mui/icons-material/CategoryOutlined";
import employeesIcon from "@mui/icons-material/CategoryOutlined";
import inHouseProductsIcon from "@mui/icons-material/CategoryOutlined";
import productAttributesIcon from "@mui/icons-material/CategoryOutlined";
import systemSetupIcon from "@mui/icons-material/CategoryOutlined";
import vendorsIcon from "@mui/icons-material/CategoryOutlined";
import CrownIcon from "@mui/icons-material/CategoryOutlined";
import BundlesIcon from "@mui/icons-material/CategoryOutlined";
import inboxIcon from "@mui/icons-material/ArchiveOutlined";
// import refundRequestsIcon from '../assets/icons/refundRequests.png';
import businessSetupIcon from "@mui/icons-material/SettingsOutlined";
import Language from '@mui/icons-material/Language';
import { reportMenuItems } from "./reportNavigation";

export const menuItems = [
  // Dashboard
  {
    id: "dashboard",
    title: "DASHBOARD",
    icon: dashboardIcon,
    path: "/dashboard",
    roles: ["Admin", "Vendor"],
    permission: "is_dashboard",
  },
  //add new side menu item
  // {
  //   id: "pos",
  //   title: "POS",
  //   icon: PosIcon,
  //   path: "/pos",
  //   roles: ["Admin", "Vendor"],
  //   permission: "is_pos",
  // },

  //
  {
    id: "templates",
    title: "TEMPLATES",
    icon: TemplateIcon,
    path: "/templates",
    roles: ["Vendor"],
    permission: "is_templates",
  },
  {
    id: "domain",
    title: "DOMAIN",
    icon: Language,
    path: "/domain",
    roles: ["Admin", "Vendor"],
  },

  {
    id: "templates-management",
    title: "TEMPLATE MANAGEMENT",
    icon: TemplateIcon,
    path: "/templates-management",
    roles: ["Admin"],
  },

  // Order Management
  {
    id: "order-management-title",
    title: "ORDER MANAGEMENT",
    icon: ordersIcon,
    isTitle: true,
    permission: "is_order_management",
    children: [
      {
        id: "orders",
        title: "ORDERS",
        icon: ordersIcon,
        roles: ["Admin"],
        children: [
          {
            id: "all-orders",
            title: "All",
            icon: "",
            path: "/orders/all",
            count: 0,
          },
          {
            id: "pending-orders",
            title: "Pending",
            icon: "",
            path: "/orders/pending",
            count: 0,
          },
          {
            id: "packaging-orders",
            title: "Packaging",
            icon: "",
            path: "/orders/packaging",
            count: 0,
          },
          {
            id: "out-of-delivery-orders",
            title: "Out of Delivery",
            icon: "",
            path: "/orders/out-of-delivery",
            count: 0,
          },
          {
            id: "delivered-orders",
            title: "Delivered",
            icon: "",
            path: "/orders/delivered",
            count: 0,
          },
          {
            id: "completed-orders",
            title: "Completed",
            icon: "",
            path: "/orders/completed",
            count: 0,
          },
          {
            id: "returned-orders",
            title: "Returned",
            icon: "",
            path: "/orders/returned",
            count: 0,
          },
          {
            id: "failed-to-deliver-orders",
            title: "Failed to Deliver",
            icon: "",
            path: "/orders/failed-to-deliver",
            count: 0,
          },
          {
            id: "canceled-orders",
            title: "Canceled",
            icon: "",
            path: "/orders/canceled",
            count: 0,
          },
        ],
      },
      {
        id: "vendor-dropship-orders",
        title: "MY DROPSHIP ORDERS",
        icon: ordersIcon,
        path: "/vendor/dropship-orders",
        roles: ["VendorAdmin"],
      },
      {
        id: "refund-requests",
        title: "REFUND REQUESTS",
        icon: refundRequestsIcon,
        roles: ["Admin", "Vendor"],
        children: [
          {
            id: "pending-refunds",
            title: "Pending",
            icon: "",
            path: "/refunds/pending",
          },
          {
            id: "approved-refunds",
            title: "Approved",
            icon: "",
            path: "/refunds/approved",
          },
          {
            id: "rejected-refunds",
            title: "Rejected",
            icon: "",
            path: "/refunds/rejected",
          },
        ],
      },
    ],
  },

  // Product Management
  {
    id: "product-management-title",
    title: "PRODUCT MANAGEMENT",
    icon: inHouseProductsIcon,
    isTitle: true,
    permission: "is_product_management",
    children: [
      {
        id: "dropship-catalog",
        title: "MY STORE PRODUCTS",
        icon: categorySetupIcon,
        roles: ["Vendor"],
        children: [
          {
            id: "browse-catalog",
            title: "Browse Central Catalog",
            icon: "",
            path: "/catalog/browse",
          },
          {
            id: "my-store-products",
            title: "My Store Listings",
            icon: "",
            path: "/catalog/my-products",
          },
        ],
      },

      {
        id: "category-setup",
        title: "CATEGORY SETUP",
        icon: categorySetupIcon,
        roles: ["Admin"],
        children: [
          {
            id: "category",
            title: "Category",
            icon: "",
            path: "/category-setup/category",
          },
          {
            id: "sub-category",
            title: "Sub Category",
            icon: "",
            path: "/category-setup/sub-category",
          },
          // {
          //   id: "sub-sub-category",
          //   title: "Sub Sub Category",
          //   icon: "",
          //   path: "/category-setup/sub-sub-category",
          // },
          // {
          //   id: "sub-sub-sub-category",
          //   title: "Sub Sub Sub Category",
          //   icon: "",
          //   path: "/category-setup/sub-sub-sub-category",
          // },
        ],
      },
      {
        id: "brands",
        title: "BRANDS",
        icon: brandsIcon,
        roles: ["Admin"],
        children: [
          {
            id: "add-new-brand",
            title: "Add New",
            icon: "",
            path: "/brands/add-new-brand",
          },
          {
            id: "brands-list",
            title: "List",
            icon: "",
            path: "/brands/brands-list",
          },
        ],
      },
      {
        id: "product-attributes",
        title: "PRODUCT ATTRIBUTES",
        icon: productAttributesIcon,
        path: "/product-attributes",
        roles: ["Admin"],
      },
      {
        id: "central-catalog",
        title: "CENTRAL CATALOG",
        icon: inHouseProductsIcon,
        roles: ["Admin"],
        children: [
          {
            id: "catalog-products",
            title: "Master Catalog",
            icon: "",
            path: "/central-catalog/products",
          },
          {
            id: "add-catalog-product",
            title: "Add Master Product",
            icon: "",
            path: "/central-catalog/products/create",
          },
          // {
          //   id: "dropship-warehouse-fulfillment",
          //   title: "Warehouse Fulfillment",
          //   icon: "",
          //   path: "/admin/dropship-orders",
          // },
        ],
      },
      // {
      //   id: "vendor-products",
      //   title: "VENDOR PRODUCTS",
      //   icon: vendorProductsIcon,
      //   roles: ["Admin"],
      //   children: [
      //     {
      //       id: "new-product-requests",
      //       title: "New Product Requests",
      //       icon: "",
      //       path: "/vendor-products/new-product-requests",
      //     },
      //     {
      //       id: "approved-products",
      //       title: "Approved Products",
      //       icon: "",
      //       path: "/vendor-products/approved-products",
      //     },
      //     {
      //       id: "denied-products",
      //       title: "Denied Products",
      //       icon: "",
      //       path: "/vendor-products/denied-products",
      //     },
      //   ],
      // },
    ],
  },

  // Quotation Management
  // {
  //   id: "quotation-management-title",
  //   title: "QUOTATION MANAGEMENT",
  //   isTitle: true,
  // },
  // {
  //   id: "quotation-list",
  //   title: "QUOTATION LIST",
  //   icon: QuotationIcon,
  //   path: "/QuotationList",
  //   roles: ["Admin", "Vendor"],
  // },

  // Promotion Management
  {
    id: "promotion-management-title",
    title: "PROMOTION MANAGEMENT",
    icon: LocalOfferOutlined,
    isTitle: true,
    permission: "is_promotion_management",
    children: [
      {
        id: "banner-setup",
        title: "BANNER SETUP",
        icon: bannerSetupIcon,
        path: "/banner-setup",
        roles: ["Vendor"],
      },
      {
        id: "offers",
        title: "OFFERS",
        icon: LocalOfferOutlined,
        path: "/offers",
        roles: ["Vendor"],
      },
      // {
      //   id: "banner-setup",
      //   title: "BANNER SETUP",
      //   icon: bannerSetupIcon,
      //   roles: ["Admin"],
      //   children: [
      //     {
      //       id: "main-banners",
      //       title: "Main Banners",
      //       icon: "",
      //       path: "/banner-setup",
      //     },
      //     {
      //       id: "category-banners",
      //       title: "Category Banners",
      //       icon: "",
      //       path: "/category-banner-setup",
      //     },
      //   ],
      // },
      {
        id: "vendor-banner-setup",
        title: "VENDOR BANNERS",
        icon: bannerSetupIcon,
        roles: ["Admin"],
        children: [
          {
            id: "pending-banners",
            title: "New Banner Request",
            icon: "",
            path: "/pending-banner",
          },
          {
            id: "approve-banners",
            title: "Approve Banners",
            icon: "",
            path: "/approve-banners",
          },
          {
            id: "reject-banners",
            title: "Reject Banners",
            icon: "",
            path: "/reject-banners",
          },
        ],
      },
      {
        id: "announcement",
        title: "ANNOUNCEMENT",
        icon: annoucementIcon,
        path: "/announcement",
        roles: ["Admin", "Vendor"],
      },
      {
        id: "subscription",
        title: "SUBSCRIPTION",
        icon: CrownIcon,
        roles: ["Admin"],
        children: [
          {
            id: "add-subscription",
            title: "Add Subscription",
            icon: "",
            path: "/subscription",
          },
          {
            id: "vendor-subscription",
            title: "Vendor Subscription",
            icon: "",
            path: "/vendor-subscription",
          },
        ],
      },
      {
        id: "bundles",
        title: "BUNDLES",
        icon: BundlesIcon,
        roles: ["Admin"],
        children: [
          {
            id: "add-bundles",
            title: "Add Bundle",
            icon: "",
            path: "/bundles",
          },
          {
            id: "vendor-bundles",
            title: "Vendor Bundle",
            icon: "",
            path: "/vendor-bundle",
          },
        ],
      },
      // {
      //   id: 'bundles',
      //   title: 'BUNDLES',
      //   icon: BundlesIcon,
      //   path: '/bundles',
      //   roles: ['Admin'],
      // },
    ],
  },

  // User Management
  {
    id: "user-management-title",
    title: "USER MANAGEMENT",
    icon: customerIcon,
    isTitle: true,
    roles: ["Admin"],
    permission: "is_user_management",
    children: [
      {
        id: "customers",
        title: "CUSTOMERS",
        icon: customerIcon,
        roles: ["Admin"],
        children: [
          {
            id: "customer-list",
            title: "Customer List",
            icon: "",
            path: "/customers/customer-list",
          },
          {
            id: "customer-reviews",
            title: "Customer Reviews",
            icon: "",
            path: "/customers/customer-reviews",
          },
        ],
      },
      {
        id: "vendors",
        title: "VENDORS",
        icon: vendorsIcon,
        roles: ["Admin"],
        children: [
          {
            id: "vendors-list",
            title: "Vendor Management",
            icon: "",
            path: "/vendors/vendors-list",
          },
          {
            id: "add-new-vendors",
            title: "Add New Vendor",
            icon: "",
            path: "/vendors/add-new-vendors",
          },
        ],
      },
      {
        id: "employees",
        title: "EMPLOYEES",
        icon: employeesIcon,
        roles: ["Admin"],
        children: [
          {
            id: "employee-role-setup",
            title: "Employee Role Setup",
            icon: "",
            path: "/employees/employee-role-setup",
          },
        ],
      },
    ],
  },

  ...reportMenuItems,

  // Help & Support
  {
    id: "help-and-support-title",
    title: "HELP & SUPPORT",
    icon: inboxIcon,
    isTitle: true,
    permission: "is_help_and_support",
    children: [
      {
        id: "inbox",
        title: "INBOX",
        icon: inboxIcon,
        path: "/inbox",
        roles: ["Vendor"],
      },
      {
        id: "admin-inbox",
        title: "INBOX",
        icon: inboxIcon,
        path: "/admin-inbox",
        roles: ["Admin"],
      },
    ],
  },

  // System Settings
  {
    id: "system-settings-title",
    title: "SYSTEM SETTINGS",
    icon: businessSetupIcon,
    isTitle: true,
    permission: "is_system_settings",
    children: [
      {
        id: "business-setup",
        title: "BUSINESS SETUP",
        icon: businessSetupIcon,
        roles: ["Vendor"],
        children: [
          {
            id: "settings",
            title: "Settings",
            icon: "",
            path: "/settings",
          },
        ],
      },
      {
        id: "system-setup",
        title: "SYSTEM SETUP",
        icon: systemSetupIcon,
        roles: ["Admin"],
        children: [
          {
            id: "exchange-rates",
            title: "Currency Exchange Rates",
            icon: "",
            path: "/system-setup/exchange-rates",
          },
          {
            id: "email-configuration",
            title: "Email Configuration",
            icon: "",
            path: "/system-setup/email-configuration",
          },
        ],
      },
    ],
  },
];
