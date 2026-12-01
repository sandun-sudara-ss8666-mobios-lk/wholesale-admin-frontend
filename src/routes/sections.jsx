import { lazy, Suspense } from 'react';
import { Navigate, Outlet, useRoutes } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { ProtectedRoute } from '../routes/components/ProtectedRoute';
import MySubscription from '../components/Settings/MySubscription';
import MyBundle from '../components/Settings/MyBundle';

const ForgotPassword = lazy(() => import('../pages/Login/ForgotPassword'));
const OtpVerification = lazy(() => import('../pages/Login/OtpVerification'));
const ResetPassword = lazy(() => import('../pages/Login/ResetPassword'));

// Settings
const Settings = lazy(() => import('../pages/Settings/Settings'));
const BasicInformation = lazy(() => import('../components/Settings/BasicInformation'));
const Password = lazy(() => import('../components/Settings/Password'));
const ShopInformation = lazy(() => import('../components/Settings/ShopInformation'));
const BankInformation = lazy(() => import('../components/Settings/BankInformation'));

{/* Admin Role */ }

// Lazy-loaded components for Admin
const AdminLogin = lazy(() => import('../pages/Login/AdminLogin'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
const ForbiddenPage = lazy(() => import('../pages/ForbiddenPage'));
// const Dashboard = lazy(() => import('../pages/Admin/Dashboard/Dashboard'));
const Dashboard = lazy(() => import('../pages/Admin/Dashboard/BizzDashboard'));
const Pos = lazy(() => import('../pages/Admin/POS/Pos'));
const Templates = lazy(() => import('../pages/Admin/Template/Templates'));
const DomainConfiguration = lazy(() => import('../pages/Admin/Domain/DomainConfiguration'));
const ThemeCustomization = lazy(() => import('../pages/Admin/Template/ThemeCustomization'));
//Templates
const TemplateManagement = lazy(() => import('../pages/Admin/Template/TemplateManagement'));
const EditLogin = lazy(() => import('../pages/Admin/Template/EditLogin'));
const PromotionPopupPage = lazy(() => import('../pages/Admin/Template/PromotionPopupPage'));

const AllOrders = lazy(() => import('../pages/Admin/Orders/AllOrders'));
const PendingOrders = lazy(() => import('../pages/Admin/Orders/PendingOrders'));
const CompletedOrders = lazy(() => import('../pages/Admin/Orders/CompletedOrders'));
const DeliveredOrders = lazy(() => import('../pages/Admin/Orders/DeliveredOrders'));
const CanceledOrders = lazy(() => import('../pages/Admin/Orders/CanceledOrders'));
const PackagingOrders = lazy(() => import('../pages/Admin/Orders/PackagingOrders'));
const OutOfDeliveryOrders = lazy(() => import('../pages/Admin/Orders/OutOfDeliveryOrders'));
const ReturnedOrders = lazy(() => import('../pages/Admin/Orders/ReturnedOrders'));
const FailedToDeliverOrders = lazy(() => import('../pages/Admin/Orders/FailedToDeliverOrders'));
const OrderDetails = lazy(() => import('../pages/Admin/Orders/OrderDetails'));

// Refund Requests
const PendingRefunds = lazy(() => import('../pages/Admin/RefundRequests/Pending'));
const ApprovedRefunds = lazy(() => import('../pages/Admin/RefundRequests/Approved'));
const RejectedRefunds = lazy(() => import('../pages/Admin/RefundRequests/Rejected'));
const RefundDetails = lazy(() => import('../pages/Admin/RefundRequests/RefundDetails'));

// Category Setup
const Category = lazy(() => import('../pages/Admin/CategorySetup/Category'));
const SubCategory = lazy(() => import('../pages/Admin/CategorySetup/SubCategory'));
const SubSubCategory = lazy(() => import('../pages/Admin/CategorySetup/SubSubCategory'));
const SubSubSubCategory = lazy(() => import('../pages/Admin/CategorySetup/SubSubSubCategory'));

// Edit Category Setup
const EditCategory = lazy(() => import('../pages/Admin/CategorySetup/Edit/EditCategory'));
const EditSubCategory = lazy(() => import('../pages/Admin/CategorySetup/Edit/EditSubCategory'));
const EditSubSubCategory = lazy(() => import('../pages/Admin/CategorySetup/Edit/EditSubSubCategory'));
const EditSubSubSubCategory = lazy(() => import('../pages/Admin/CategorySetup/Edit/EditSubSubSubCategory'));

// Brands
const AddNewBrand = lazy(() => import('../pages/Admin/Brands/AddNewBrand'));
const BrandsList = lazy(() => import('../pages/Admin/Brands/BrandsList'));

// Product Attributes
const ProductAttributes = lazy(() => import('../pages/Admin/ProductAttributes/ProductAttributes'));

// In-House Products
const ProductsList = lazy(() => import('../pages/Admin/InHouseProducts/ProductsList'));
const AdminBulkImport = lazy(() => import('../pages/Admin/InHouseProducts/BulkImport'));
const AdminRequestRestockList = lazy(() => import('../pages/Admin/InHouseProducts/RequestRestockList'));
const ProductDetails = lazy(() => import('../pages/Admin/InHouseProducts/ProductDetails'));

// vendor Products
const VendorApprovedProducts = lazy(() => import('../pages/Admin/VendorProducts/ApprovedProducts'));
const VendorDeniedProducts = lazy(() => import('../pages/Admin/VendorProducts/DeniedProducts'));
const VendorNewProductRequests = lazy(() => import('../pages/Admin/VendorProducts/NewProductRequest'));
const VendorProductUpdateRequests = lazy(() => import('../pages/Admin/VendorProducts/ProductUpdateRequest'));
const VendorProductsView = lazy(() => import('../pages/Admin/VendorProducts/VendorProductsView'));

// Customers
const CustomerDetailView = lazy(() => import('../pages/Admin/Customers/CustomerDetailView'));
const CustomerList = lazy(() => import('../pages/Admin/Customers/CustomerList'));
const CustomerReviews = lazy(() => import('../pages/Admin/Customers/CustomerReviews'));
const CustomerWallet = lazy(() => import('../pages/Admin/Customers/CustomerWallet'));
const CustomerWalletBonusSetup = lazy(() => import('../pages/Admin/Customers/CustomerWalletBonusSetup'));
const CustomerLoyaltyPointReport = lazy(() => import('../pages/Admin/Customers/CustomerLoyaltyPointReport'));

// DELIVERY
const AddNewDeliveryMan = lazy(() => import('../pages/Admin/Delivery/AddNewDeliveryMan'));
const DeliveryManList = lazy(() => import('../pages/Admin/Delivery/DeliveryManList'));
const DeliveryManWithdrawRequest = lazy(() => import('../pages/Admin/Delivery/DeliveryManWithdrawRequest'));
const DeliveryManEmergencyContact = lazy(() => import('../pages/Admin/Delivery/DeliveryManEmergencyContact'));

// Banner Setup
const BannerSetup = lazy(() => import('../pages/Admin/BannerSetup/BannerSetup'));
const CategoryBannerSetup = lazy(() => import('../pages/Admin/BannerSetup/CategoryBannerSetup'));

// Vendor Banners
const ApprovedBanners = lazy(() => import('../pages/Admin/VendorBanners/ApprovedBanners'));
const PendingBanners = lazy(() => import('../pages/Admin/VendorBanners/PendingBanners'));
const RejectedBanners = lazy(() => import('../pages/Admin/VendorBanners/RejectedBanners'));

// Offers and Deals
const Coupons = lazy(() => import('../pages/Admin/OffersAndDeals/Coupons'));
const FlashDeals = lazy(() => import('../pages/Admin/OffersAndDeals/FlashDeals'));
const DealOfTheDay = lazy(() => import('../pages/Admin/OffersAndDeals/DealOfTheDay')); 4
const FeaturedDeals = lazy(() => import('../pages/Admin/OffersAndDeals/FeaturedDeals'));
const ClearanceSale = lazy(() => import('../pages/Admin/OffersAndDeals/ClearanceSale'));

// Notifications
const SendNotification = lazy(() => import('../pages/Admin/Notification/SendNotification'));
const PushNotificationSetup = lazy(() => import('../pages/Admin/Notification/PushNotificationsSetup'));

// Product Gallery
const ProductGallery = lazy(() => import('../pages/Admin/ProductGallery/ProductGallery'));

// Announcement
const Announcement = lazy(() => import('../pages/Admin/Announcement/Announcement'));

// Packages
const Subscription = lazy(() => import('../pages/Admin/Subscription/Subscription'));
const SubscriptionFeatures = lazy(() => import('../pages/Admin/Subscription/SubscriptionFeatures'));
const VendorSubscription = lazy(() => import('../pages/Admin/Subscription/VendorSubscription'));
const VendorSubscriptionView = lazy(() => import('../pages/Admin/Subscription/VendorSubscriptionView'));

// Bundles
const Bundles = lazy(() => import('../pages/Admin/Bundles/Bundles'));
const VendorBundle = lazy(() => import('../pages/Admin/Bundles/VendorBundle'));
const VendorBundleView = lazy(() => import('../pages/Admin/Bundles/VendorBundleView'));

// Help And Support
const Inbox = lazy(() => import('../pages/Admin/HelpAndSupport/Inbox'));
const AdInbox = lazy(() => import('../pages/Admin/HelpAndSupport/AdInbox'));
const Messages = lazy(() => import('../pages/Admin/HelpAndSupport/Messages'));
const MessageView = lazy(() => import('../pages/Admin/HelpAndSupport/MessageView'));
const SupportTickets = lazy(() => import('../pages/Admin/HelpAndSupport/SupportTicket'));

// Sales and Transactions
const EarningReport = lazy(() => import('../pages/Admin/SalesAndTransaction/EarningReport'));
const InhouseSales = lazy(() => import('../pages/Admin/SalesAndTransaction/InhouseSales'));
const VendorSales = lazy(() => import('../pages/Admin/SalesAndTransaction/VendorSales'));
const TransactionReport = lazy(() => import('../pages/Admin/SalesAndTransaction/TransactionReport'));

// Vendors
const AddNewVendor = lazy(() => import('../pages/Admin/Vendors/AddNewVendor'));
const VendorList = lazy(() => import('../pages/Admin/Vendors/VendorList'));
const VendorDetails = lazy(() => import('../pages/Admin/Vendors/VendorDetails'));
const VendorWithdraw = lazy(() => import('../pages/Admin/Vendors/Withdraw'));
const VendorWithdrawMethodList = lazy(() => import('../pages/Admin/Vendors/WithdrawMethodList'));

// Employee
const EmployeeRoleSetup = lazy(() => import('../pages/Admin/Employee/EmployeeRoleSetup'));
const Employes = lazy(() => import('../pages/Admin/Employee/Employees'));
const AddNewEmployee = lazy(() => import('../pages/Admin/Employee/AddNewEmployee'))

// Business Settings
const InhouseShop = lazy(() => import('../pages/Admin/BusinessSettings/InhouseShop'));
const SEOSettings = lazy(() => import('../pages/Admin/BusinessSettings/SEOSettings'));

// System Setup
const SystemSettings = lazy(() => import('../pages/Admin/SystemSetup/SystemSettings'));
const LoginSettings = lazy(() => import('../pages/Admin/SystemSetup/LoginSettings'));
const ThemsAndAddons = lazy(() => import('../pages/Admin/SystemSetup/ThemesAndAddons'));
const ExchangeRates = lazy(() => import('../pages/Admin/SystemSetup/ExchangeRates'));
const EmailConfiguration = lazy(() => import('../pages/Admin/SystemSetup/EmailConfiguration'));

// Third Party
const PaymentMethods = lazy(() => import('../pages/Admin/ThirdParty/PaymentMethods'));
const MarketingTool = lazy(() => import('../pages/Admin/ThirdParty/MarketingTool'));
const OtherConfigurations = lazy(() => import('../pages/Admin/ThirdParty/OtherConfigurations'));

// Pages And Media
const BusinessPages = lazy(() => import('../pages/Admin/PagesAndMedia/BusinessPages'));
const SocialMediaLinks = lazy(() => import('../pages/Admin/PagesAndMedia/SocialMediaLinks'));
const Gallery = lazy(() => import('../pages/Admin/PagesAndMedia/Gallery'));
const VendorRegidtration = lazy(() => import('../pages/Admin/PagesAndMedia/VendorRegistration'));

{/* Vendor Role */ }

const VendorLogin = lazy(() => import('../pages/Login/VendorLogin'));

// Products
const ProductList = lazy(() => import('../pages/Vendor/Product/ProductList'));
const DeniedProducts = lazy(() => import('../pages/Vendor/Product/DeniedProduct'));
const AddNewProduct = lazy(() => import('../pages/Vendor/AddNewProduct/AddNewProduct'));
const VendorProductGallery = lazy(() => import('../pages/Vendor/Product/VendorProductGallery'));
const VendorBulkImport = lazy(() => import('../pages/Vendor/Product/VendorBulkImport'));
const RequestRestockList = lazy(() => import('../pages/Vendor/Product/RequestRestockList'));
const VendorAddNewProduct = lazy(() => import('../pages/Vendor/AddNewProduct/VendorAddNewProduct'));

// Product Reviews
const ProductReviews = lazy(() => import('../pages/Vendor/ProductReviews/ProductReviews'));

// Quotation
const QuotationList = lazy(() => import('../pages/Vendor/Quotation/Quotation'));
const QuotationOverview = lazy(() => import('../pages/Vendor/Quotation/QuotationOverview'));

// Report And Analysis
const VendorTransactionReports = lazy(() => import('../pages/Vendor/ReportAndAnalysis/VendorTransactionReports'));
const ProductReport = lazy(() => import('../pages/Vendor/ReportAndAnalysis/ProductReport.jsx'));
const OrderReport = lazy(() => import('../pages/Vendor/ReportAndAnalysis/OrderReports'));
const SalesReport = lazy(() => import('../pages/Vendor/ReportAndAnalysis/SalesReport'));

// Business Setup
const Withdraws = lazy(() => import('../pages/Vendor/BusinessSetup/Withdraws'));
const VendorBankInformation = lazy(() => import('../pages/Vendor/BusinessSetup/BankInformation'));
const VendorShopSettings = lazy(() => import('../pages/Vendor/BusinessSetup/ShopSettings'));

//Payment
const PaymentPage = lazy(() => import('../pages/PaymentPage/PaymentPage'));
const BundlePaymentPage = lazy(() => import('../pages/PaymentPage/BundlePaymentPage'));

//Recycle Bin
const RecycleBin = lazy(() => import('../pages/Vendor/RecycleBin/RecycleBin'));

// Vendor Offers
const VendorOffers = lazy(() => import('../pages/Vendor/Offers/Offers'));


// eslint-disable-next-line react/prop-types
function SuspenseWrapper({ children }) {
  return (
    <Suspense
      fallback={
        <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
          <l-cardio size="50" stroke="4" speed="2" color="black" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}


export default function Sections() {
  const routes = useRoutes([
    {
      element: (
        <ProtectedRoute>
          <Layout>
            <Suspense>
              <Outlet />
            </Suspense>
          </Layout>
        </ProtectedRoute>
      ),
      children: [
        {
          path: 'settings',
          element: <ProtectedRoute roles={['Vendor']}><Settings /></ProtectedRoute>,
          children: [
            {
              path: 'basic-information',
              element: <BasicInformation />,
            },
            {
              path: 'password',
              element: <Password />,
            },
            {
              path: 'shop-information',
              element: <ShopInformation />,
            },
            {
              path: 'bank-information',
              element: <BankInformation />,
            },
            {
              path: 'my-subscription',
              element: <MySubscription />,
            },
            {
              path: 'my-bundle',
              element: <MyBundle />,
            },
            {
              path: '',
              element: <Navigate to="basic-information" replace />,
            },
          ],
        },
        {
          path: 'dashboard',
          element: <ProtectedRoute><Dashboard /></ProtectedRoute>,
        },
        {
          path: 'pos',
          element: <ProtectedRoute><Pos /></ProtectedRoute>,
        },
        {
          path: 'templates',
          element: <ProtectedRoute><Templates /></ProtectedRoute>,
        },
        {
          path: 'templates-management',
          element: <ProtectedRoute roles={['Admin']}><TemplateManagement /></ProtectedRoute>,
        },
        {
          path: 'domain',
          element: <ProtectedRoute><DomainConfiguration /></ProtectedRoute>,
        },

        {
          path: 'template-theme/:templateId',
          element: <ProtectedRoute><ThemeCustomization /></ProtectedRoute>
        },
        {
          path: 'template-theme/:templateId/edit-template',
          element: <ProtectedRoute><EditLogin /></ProtectedRoute>
        },
        {
          path: 'admin/promotions',
          element: <ProtectedRoute><PromotionPopupPage /></ProtectedRoute>,
        },
        {
          path: 'promotions',
          element: <ProtectedRoute><PromotionPopupPage /></ProtectedRoute>,
        },
        {
          path: 'orders/all',
          element: <ProtectedRoute><AllOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/pending',
          element: <ProtectedRoute><PendingOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/completed',
          element: <ProtectedRoute><CompletedOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/delivered',
          element: <ProtectedRoute><DeliveredOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/canceled',
          element: <ProtectedRoute><CanceledOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/packaging',
          element: <ProtectedRoute><PackagingOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/out-of-delivery',
          element: <ProtectedRoute><OutOfDeliveryOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/returned',
          element: <ProtectedRoute><ReturnedOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/failed-to-deliver',
          element: <ProtectedRoute><FailedToDeliverOrders /></ProtectedRoute>,
        },
        {
          path: 'orders/all/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'orders/pending/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'orders/completed/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'orders/delivered/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'orders/canceled/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'orders/packaging/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'orders/out-of-delivery/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'orders/returned/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'orders/failed-to-deliver/details/:orderId',
          element: <ProtectedRoute><OrderDetails /></ProtectedRoute>,
        },
        {
          path: 'refunds/pending',
          element: <ProtectedRoute><PendingRefunds /></ProtectedRoute>,
        },
        {
          path: 'refunds/approved',
          element: <ProtectedRoute><ApprovedRefunds /></ProtectedRoute>,
        },
        {
          path: 'refunds/rejected',
          element: <ProtectedRoute><RejectedRefunds /></ProtectedRoute>,
        },
        {
          path: 'refunds/pending/details/:refundId',
          element: <ProtectedRoute><RefundDetails /></ProtectedRoute>,
        },
        {
          path: 'refunds/approved/details/:refundId',
          element: <ProtectedRoute><RefundDetails /></ProtectedRoute>,
        },
        {
          path: 'refunds/refunded/details/:refundId',
          element: <ProtectedRoute><RefundDetails /></ProtectedRoute>,
        },
        {
          path: 'refunds/rejected/details/:refundId',
          element: <ProtectedRoute><RefundDetails /></ProtectedRoute>,
        },

        {
          path: 'category-setup/category',
          element: <ProtectedRoute><Category /></ProtectedRoute>,
        },
        {
          path: 'category-setup/sub-category',
          element: <ProtectedRoute><SubCategory /></ProtectedRoute>,
        },
        {
          path: 'category-setup/sub-sub-category',
          element: <ProtectedRoute><SubSubCategory /></ProtectedRoute>,
        },
        {
          path: 'category-setup/sub-sub-sub-category',
          element: <ProtectedRoute><SubSubSubCategory /></ProtectedRoute>,
        },
        {
          path: 'category-setup/category/edit-category/:id',
          element: <ProtectedRoute><EditCategory /></ProtectedRoute>,
        },
        {
          path: 'category-setup/sub-category/edit-sub-category/:id',
          element: <ProtectedRoute><EditSubCategory /></ProtectedRoute>,
        },
        {
          path: 'category-setup/sub-sub-category/edit-sub-sub-category/:id',
          element: <ProtectedRoute><EditSubSubCategory /></ProtectedRoute>,
        },
        {
          path: 'category-setup/sub-sub-sub-category/edit-sub-sub-sub-category/:id',
          element: <ProtectedRoute><EditSubSubSubCategory /></ProtectedRoute>,
        },

        {
          path: 'brands/add-new-brand',
          element: <ProtectedRoute><AddNewBrand /></ProtectedRoute>,
        },
        {
          path: 'brands/brands-list',
          element: <ProtectedRoute><BrandsList /></ProtectedRoute>,
        },
        {
          path: 'product-attributes',
          element: <ProtectedRoute><ProductAttributes /></ProtectedRoute>,
        },
        {
          path: 'in-house-products/products-list',
          element: <ProtectedRoute><ProductsList /></ProtectedRoute>,
        },
        {
          path: 'in-house-products/products-list/:id/details',
          element: <ProtectedRoute><ProductDetails /></ProtectedRoute>,
        },
        {
          path: 'vendors/add-new-vendors',
          element: <ProtectedRoute><AddNewVendor /></ProtectedRoute>,
        },
        {
          path: 'vendors/vendors-list',
          element: <ProtectedRoute><VendorList /></ProtectedRoute>,
        },
        {
          path: 'vendors/vendors-list/:vendorId/details/:tab?',
          element: <ProtectedRoute><VendorDetails /></ProtectedRoute>,
        },
        {
          path: 'vendors/vendors-withdraw',
          element: <ProtectedRoute><VendorWithdraw /></ProtectedRoute>,
        },
        {
          path: 'vendors/vendors-withdraw-method-list',
          element: <ProtectedRoute><VendorWithdrawMethodList /></ProtectedRoute>,
        },
        {
          path: 'in-house-products/add-new-product',
          element: <ProtectedRoute><VendorAddNewProduct /></ProtectedRoute>,
        },
        {
          path: '/in-house-products/edit-product/:id',
          element: <ProtectedRoute><VendorAddNewProduct /></ProtectedRoute>,
        },
        {
          path: '/products/edit-product/:id',
          element: <ProtectedRoute><VendorAddNewProduct /></ProtectedRoute>,
        },
        {
          path: 'customers/customer-list/customer-detail-view/:sl',
          element: <ProtectedRoute><CustomerDetailView /></ProtectedRoute>,
        },
        {
          path: 'customers/customer-list',
          element: <ProtectedRoute><CustomerList /></ProtectedRoute>,
        },
        {
          path: 'customers/customer-reviews',
          element: <ProtectedRoute><CustomerReviews /></ProtectedRoute>,
        },
        {
          path: 'customers/wallet',
          element: <ProtectedRoute><CustomerWallet /></ProtectedRoute>,
        },
        {
          path: 'customers/wallet-bonus-setup',
          element: <ProtectedRoute><CustomerWalletBonusSetup /></ProtectedRoute>,
        },
        {
          path: 'customers/customer-loyalty-point-report',
          element: <ProtectedRoute><CustomerLoyaltyPointReport /></ProtectedRoute>,
        },
        {
          path: 'delivery/add-new-delivery-man',
          element: <ProtectedRoute><AddNewDeliveryMan /></ProtectedRoute>,
        },
        {
          path: 'delivery/delivery-man-list',
          element: <ProtectedRoute><DeliveryManList /></ProtectedRoute>
        },
        {
          path: 'delivery/delivery-man-withdraw-request',
          element: <ProtectedRoute><DeliveryManWithdrawRequest /></ProtectedRoute>
        },
        {
          path: 'delivery/delivery-man-emergency-contact',
          element: <ProtectedRoute><DeliveryManEmergencyContact /></ProtectedRoute>
        },
        {
          path: 'banner-setup',
          element: <ProtectedRoute><BannerSetup /></ProtectedRoute>,
        },
        {
          path: 'category-banner-setup',
          element: <ProtectedRoute><CategoryBannerSetup /></ProtectedRoute>,
        },
        {
          path: 'pending-banner',
          element: <ProtectedRoute><PendingBanners /></ProtectedRoute>,
        },
        {
          path: 'approve-banners',
          element: <ProtectedRoute><ApprovedBanners /></ProtectedRoute>,
        },
        {
          path: 'reject-banners',
          element: <ProtectedRoute><RejectedBanners /></ProtectedRoute>,
        },
        {
          path: 'product-gallery',
          element: <ProtectedRoute><ProductGallery /></ProtectedRoute>,
        },
        {
          path: 'employees/employee-role-setup',
          element: <ProtectedRoute><EmployeeRoleSetup /></ProtectedRoute>,
        },
        {
          path: 'products/product-list',
          element: <ProtectedRoute><ProductList /></ProtectedRoute>,
        },
        {
          path: 'products/products-list/:id/details',
          element: <ProtectedRoute><ProductDetails /></ProtectedRoute>,
        },
        {
          path: 'products/approved-product-list',
          element: <ProtectedRoute><VendorApprovedProducts /></ProtectedRoute>,
        },
        {
          path: 'products/new-product-requests',
          element: <ProtectedRoute><VendorNewProductRequests /></ProtectedRoute>,
        },
        {
          path: 'products/denied-products',
          element: <ProtectedRoute><VendorDeniedProducts /></ProtectedRoute>,
        },
        {
          path: 'products/denied-product',
          element: <ProtectedRoute><DeniedProducts /></ProtectedRoute>,
        },
        {
          path: 'products/vendor-product-details/:productId',
          element: <ProtectedRoute><VendorProductsView /></ProtectedRoute>,
        },
        {
          path: 'products/add-new-product',
          element: <ProtectedRoute><AddNewProduct /></ProtectedRoute>,
        },
        {
          path: 'products/product-gallery',
          element: <ProtectedRoute><VendorProductGallery /></ProtectedRoute>,
        },
        {
          path: 'products/bulk-import',
          element: <ProtectedRoute><VendorBulkImport /></ProtectedRoute>,
        },
        {
          path: 'products/request-restock-list',
          element: <ProtectedRoute><RequestRestockList /></ProtectedRoute>,
        },
        {
          path: 'product-reviews',
          element: <ProtectedRoute><ProductReviews /></ProtectedRoute>,
        },
        {
          path: 'in-house-products/bulk-import',
          element: <ProtectedRoute><AdminBulkImport /></ProtectedRoute>,
        },
        {
          path: 'in-house-products/request-restock-list',
          element: <ProtectedRoute><AdminRequestRestockList /></ProtectedRoute>,
        },
        {
          path: 'vendor-products/new-product-requests',
          element: <ProtectedRoute><VendorNewProductRequests /></ProtectedRoute>,
        },
        {
          path: 'vendor-products/product-update-requests',
          element: <ProtectedRoute><VendorProductUpdateRequests /></ProtectedRoute>,
        },
        {
          path: 'vendor-products/approved-products',
          element: <ProtectedRoute><VendorApprovedProducts /></ProtectedRoute>,
        },
        {
          path: 'vendor-products/denied-products',
          element: <ProtectedRoute><VendorDeniedProducts /></ProtectedRoute>,
        },
        {
          path: 'QuotationList',
          element: <ProtectedRoute><QuotationList /></ProtectedRoute>,
        },
        {
          path: 'QuotationList/QuotationOverview/:id',
          element: <ProtectedRoute><QuotationOverview /></ProtectedRoute>,
        },
        {
          path: 'offers-deals/coupons',
          element: <ProtectedRoute><Coupons /></ProtectedRoute>,
        },
        {
          path: 'offers-deals/flash-deals',
          element: <ProtectedRoute><FlashDeals /></ProtectedRoute>,
        },
        {
          path: 'offers-deals/deal-of-the-day',
          element: <ProtectedRoute><DealOfTheDay /></ProtectedRoute>,
        },
        {
          path: 'offers-deals/featured-deals',
          element: <ProtectedRoute><FeaturedDeals /></ProtectedRoute>,
        },
        {
          path: 'offers-deals/clearance-sale',
          element: <ProtectedRoute><ClearanceSale /></ProtectedRoute>,
        },
        {
          path: 'notification/send-notifications',
          element: <ProtectedRoute><SendNotification /></ProtectedRoute>,
        },
        {
          path: 'notification/push-notifications-setup',
          element: <ProtectedRoute><PushNotificationSetup /></ProtectedRoute>,
        },
        {
          path: 'announcement',
          element: <ProtectedRoute><Announcement /></ProtectedRoute>,
        },
        {
          path: 'subscription',
          element: <ProtectedRoute><Subscription /></ProtectedRoute>,
        },
        {
          path: 'subscription-features',
          element: <ProtectedRoute roles={['Admin']}><SubscriptionFeatures /></ProtectedRoute>,
        },
        {
          path: 'vendor-subscription',
          element: <ProtectedRoute><VendorSubscription /></ProtectedRoute>,
        },
        {
          path: 'vendor-subscription/details/:id',
          element: <ProtectedRoute><VendorSubscriptionView /></ProtectedRoute>,
        },
        {
          path: 'bundles',
          element: <ProtectedRoute><Bundles /></ProtectedRoute>,
        },
        {
          path: 'vendor-bundle',
          element: <ProtectedRoute><VendorBundle /></ProtectedRoute>,
        },
        {
          path: 'vendor-bundle/details/:id',
          element: <ProtectedRoute><VendorBundleView /></ProtectedRoute>,
        },
        {
          path: 'inbox',
          element: <ProtectedRoute><Inbox /></ProtectedRoute>,
        },
        {
          path: 'admin-inbox',
          element: <ProtectedRoute><AdInbox /></ProtectedRoute>,
        },
        {
          path: 'messages',
          element: <ProtectedRoute><Messages /></ProtectedRoute>,
        },
        {
          path: 'messages/message-view/:messageId',
          element: <ProtectedRoute><MessageView /></ProtectedRoute>,
        },
        {
          path: 'support-ticket',
          element: <ProtectedRoute><SupportTickets /></ProtectedRoute>,
        },
        {
          path: 'sales-transaction/earning-report',
          element: <ProtectedRoute><EarningReport /></ProtectedRoute>,
        },
        {
          path: 'sales-transaction/inhouse-sales',
          element: <ProtectedRoute><InhouseSales /></ProtectedRoute>,
        },
        {
          path: 'sales-transaction/vendor-sales',
          element: <ProtectedRoute><VendorSales /></ProtectedRoute>,
        },
        {
          path: 'sales-transaction/transactions-reports',
          element: <ProtectedRoute><TransactionReport /></ProtectedRoute>,
        },
        {
          path: 'transactions-reports',
          element: <ProtectedRoute><VendorTransactionReports /></ProtectedRoute>,
        },
        {
          path: 'stock-reports',
          element: <ProtectedRoute><VendorTransactionReports /></ProtectedRoute>,
        },
        {
          path: 'product-reports',
          element: <ProtectedRoute><ProductReport /></ProtectedRoute>,
        },
        {
          path: 'order-reports',
          element: <ProtectedRoute><OrderReport /></ProtectedRoute>,
        },
        {
          path: 'sales-reports',
          element: <ProtectedRoute><SalesReport /></ProtectedRoute>,
        },
        {
          path: 'employees/employes',
          element: <ProtectedRoute><Employes /></ProtectedRoute>,
        },
        {
          path: 'employees/add-new-employee',
          element: <ProtectedRoute><AddNewEmployee /></ProtectedRoute>,
        },
        {
          path: 'business-setup/withdraws',
          element: <ProtectedRoute><Withdraws /></ProtectedRoute>,
        },
        {
          path: 'business-setup/bank-information',
          element: <ProtectedRoute><VendorBankInformation /></ProtectedRoute>,
        },
        {
          path: 'business-setup/shop-settings',
          element: <ProtectedRoute><VendorShopSettings /></ProtectedRoute>,
        },

        {
          path: 'business-settings/in-house-shop',
          element: <ProtectedRoute><InhouseShop /></ProtectedRoute>,
        },
        {
          path: 'business-settings/seo-settings',
          element: <ProtectedRoute><SEOSettings /></ProtectedRoute>,
        },
        {
          path: 'system-setup/system-settings',
          element: <ProtectedRoute><SystemSettings /></ProtectedRoute>,
        },
        {
          path: 'system-setup/login-settings',
          element: <ProtectedRoute><LoginSettings /></ProtectedRoute>,
        },
        {
          path: 'system-setup/themes-and-addons',
          element: <ProtectedRoute><ThemsAndAddons /></ProtectedRoute>,
        },
        {
          path: 'system-setup/exchange-rates',
          element: <ProtectedRoute><ExchangeRates /></ProtectedRoute>,
        },
        {
          path: 'system-setup/email-configuration',
          element: <ProtectedRoute><EmailConfiguration /></ProtectedRoute>,
        },
        {
          path: 'third-party/payment-methods',
          element: <ProtectedRoute><PaymentMethods /></ProtectedRoute>,
        },
        {
          path: 'third-party/marketing-tool',
          element: <ProtectedRoute><MarketingTool /></ProtectedRoute>,
        },
        {
          path: 'third-party/other-configurations',
          element: <ProtectedRoute><OtherConfigurations /></ProtectedRoute>,
        },
        {
          path: 'pages-media/business-pages',
          element: <ProtectedRoute><BusinessPages /></ProtectedRoute>,
        },
        {
          path: 'pages-media/social-media-links',
          element: <ProtectedRoute><SocialMediaLinks /></ProtectedRoute>,
        },
        {
          path: 'pages-media/gallery',
          element: <ProtectedRoute><Gallery /></ProtectedRoute>,
        },
        {
          path: 'pages-media/vendor-registration',
          element: <ProtectedRoute><VendorRegidtration /></ProtectedRoute>,
        },
        {
          path: 'payment',
          element: <ProtectedRoute><PaymentPage /></ProtectedRoute>,
        },
        {
          path: 'bundle-payment',
          element: <ProtectedRoute><BundlePaymentPage /></ProtectedRoute>,
        },
        {
          path: 'offers',
          element: <ProtectedRoute><VendorOffers /></ProtectedRoute>,
        },
        {
          path: 'recycle-bin',
          element: <ProtectedRoute><RecycleBin /></ProtectedRoute>,
        }
      ],
    },
    {
      path: '/',
      element: <SuspenseWrapper><VendorLogin /></SuspenseWrapper>,
    },
    {
      path: '/Adminlogin',
      element: <SuspenseWrapper><AdminLogin /></SuspenseWrapper>,
    },
    {
      path: '/forgot-password',
      element: <SuspenseWrapper><ForgotPassword /></SuspenseWrapper>,
    },
    {
      path: '/otp-verification',
      element: <SuspenseWrapper><OtpVerification /></SuspenseWrapper>,
    },
    {
      path: '/reset-password',
      element: <SuspenseWrapper><ResetPassword /></SuspenseWrapper>,
    },
    {
      path: '/404',
      element: <NotFoundPage />,
    },
    {
      path: '/403',
      element: <ForbiddenPage />,
    },
    {
      path: '*',
      element: <Navigate to="/404" replace />,
    },
  ]);

  return routes;
}
