import OrderStatusChip from '../../../components/Orders/OrderStatusChip';
import { orderStatuses } from '../../../config/orderStatuses';
import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectUserData } from "../../../reducers/auth.reducer";
import {
  Box,
  Container,
  Grid,
  Typography,
  Paper,
  Button,
  IconButton,
  Chip,
  Avatar,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Alert,
  Divider,
  Tabs,
  Tab,
  useTheme,
  alpha,
} from "@mui/material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  ShoppingCart,
  Package,
  Users,
  DollarSign,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
  PackageCheck,
  Boxes,
  Store,
  Plus,
  ExternalLink,
  RefreshCw,
  ArrowRight,
  ShoppingBag,
  Activity,
  Layers,
  ChevronRight,
  Eye,
  Sparkles,
  Calendar,
  ShieldCheck,
  AlertTriangle, Ban, BarChart3, CirclePlus, Headset, Send, TrendingUp,
} from "lucide-react";
import { apiPost } from "../../../api/apiManager";
import {
  useDashboardUserName,
  useOrderShopId,
} from "../../../hooks/useSpecialData";
import {
  useIsMainVendor, useIsSuperAdmin, useIsVendorAdmin, useUserId, useVendorId,
} from "../../../hooks/useUserData";
import useDashboardData from "./useDashboardData";
import {
  Actions, Adoption, Categories, Insights, Invite, Metrics, Notifications, Overview,
  Partner, Performance, Rankings, Recommendations, Support, Trend,
} from "./DashboardPanels";
import { compareOrders, money, number } from "./dashboardMetrics";
import { buildCustomerStorefrontUrl } from "../../../utils/customerStorefrontUrl.js";
import { dashboardNotices, insightLines, productGrowth, productsForPanels, selectionGrowth, stockSummary } from "./dashboardContent";
import "./dashboard.css";
import PlatformBillingOverview from "./PlatformBillingOverview";
import "./platformBilling.css";

export default function BizzDashboard() {
  const user = useSelector(selectUserData);
  const admin = useIsSuperAdmin();
  const mainVendor = useIsMainVendor();
  const vendor = useIsVendorAdmin();
  const mode = user?.roleType === "sub-vendor" ? null :
    admin ? "admin" : mainVendor ? "main" : vendor ? "reseller" : null;
  const [range, setRange] = useState(30);
  const [period, setPeriod] = useState(30);
  const data = useDashboardData(user, mode, range, period);

  if (!user) return <Skeleton height={120} />;
  if (!mode) return <StaffOverview />;
  if (!data.enabled) return <Alert severity="warning">No store is linked to this account. Dashboard data cannot be loaded.</Alert>;

  const main = mode !== "reseller";
  const { orders, listings, sales, today, hasShop, reports } = data;
  const url = buildCustomerStorefrontUrl(user.shop?.slug);
  const monthly = compareOrders(orders.data?.rows, today);
  const performance = compareOrders(orders.data?.rows, today, period);
  const products = productsForPanels(data, range, admin, main);
  const stock = stockSummary(data, admin, range);
  const publicStock = main && !admin && !hasShop;
  const catalogPath = admin ? "/central-catalog/products" : hasShop ? "/catalog/browse" : undefined;
  const salesPath = reports ? "/sales-report" : undefined;
  const overviewPath = reports ? admin ? "/business-overview" : "/shop-overview" : undefined;
  const totalResult = admin ? data.stats : publicStock ? data.selections : data.recent;
  const periodHint = "Month to date vs. the same dates last month";
  const metrics = main ? [
    { label: "Total Products", value: number(stock.total), detail: admin ? "Master Catalogue" : publicStock ? "Public · " + range + " days" : "Visible Catalogue",
      color: "blue", icon: Package, result: totalResult, to: catalogPath },
    { label: admin ? "Active Products" : "In Stock", value: number(stock.active), detail: stock.share(stock.active),
      color: "green", icon: ShoppingBag, result: admin || publicStock || !totalResult.data ? totalResult : data.out, to: catalogPath },
    { label: "Low Stock", value: number(stock.low), detail: stock.share(stock.low), color: "amber",
      icon: AlertTriangle, result: publicStock ? totalResult : data.low, to: catalogPath, hint: "1 to 20 units remaining" },
    { label: "Out of Stock", value: number(stock.out), detail: stock.share(stock.out),
      color: "red", icon: Ban, result: publicStock ? totalResult : data.out, to: catalogPath },
  ] : [
    { label: "Total Products Added", value: number(listings.data?.length), detail: "View Products",
      color: "blue", icon: ShoppingBag, result: listings, to: "/catalog/my-products",
      delta: productGrowth(data), hint: "Draft and published listings · growth from this month’s additions" },
    { label: "Total Sales This Month", value: money(monthly.sales, orders.data?.currency),
      detail: reports ? "View Report" : "Reports restricted", color: "green", icon: ShoppingCart,
      result: orders, to: salesPath, delta: monthly.salesGrowth, hint: "Delivered order value · " + periodHint },
    { label: "Total Orders This Month", value: number(monthly.count), detail: "View Orders", color: "purple",
      icon: Package, result: orders, to: "/vendor/dropship-orders", delta: monthly.orderGrowth, hint: periodHint },
    { label: "Your Store Performance", value: performance.rate == null ? "—" : performance.rate + "%",
      detail: performance.count === 0 ? "No orders in period" : "View Details", color: "amber", icon: TrendingUp,
      result: orders, to: overviewPath, delta: performance.rateChange, unit: " pp",
      hint: "Delivery rate · last " + period + " days vs. the preceding period" },
  ];
  const actions = main ? [
    ...(admin ? [
      { label: "Add Product", icon: CirclePlus, to: "/central-catalog/products/create" },
      { label: "Send Notification", icon: Send, to: "/notification/send-notifications" },
    ] : hasShop ? [
      { label: "Add Products", icon: CirclePlus, to: "/catalog/browse" },
      { label: "My Listings", icon: Package, to: "/catalog/my-products" },
    ] : [{ label: "Get Support", icon: Headset, to: "/support-ticket" }]),
    ...(reports ? [{ label: "View Reports", icon: BarChart3, to: overviewPath }] : []),
    { label: catalogPath ? "Refresh Stock" : "Refresh", icon: RefreshCw, onClick: catalogPath ? data.reloadStock : data.refresh,
      hint: "Reload the latest available stock. Catalogue edits already sync automatically." },
  ] : [
    { label: "Add Products", icon: CirclePlus, to: "/catalog/browse" },
    { label: "View Orders", icon: ShoppingCart, to: "/vendor/dropship-orders" },
    { label: "Check Stock", icon: Package, to: "/catalog/my-products" },
    { label: "Get Support", icon: Headset, to: "/support-ticket" },
  ];
  const rankingResult = admin ? data.popular : main ? data.selections : sales;
  const rankingCaption = admin ? "By stores · all time" : main ? "Public listings · " + range + " days" : "Net sales · " + range + " days";
  const trend = <Trend {...{ data, range, main }} onRange={setRange} trending={products.trending} />;
  const rankings = <Rankings items={main ? products.popular : products.selling} result={rankingResult}
    caption={rankingCaption} currency={main ? undefined : sales.data?.currency || "LKR"} to={main ? undefined : salesPath} />;
  const notices = <Notifications main={main} {...dashboardNotices(data, admin, main, stock)} />;
  const categories = <Categories products={products.categories} main={main}
    caption={admin ? "Top 20 · share of selections" : main ? "All public listings" : rankingCaption}
    result={main && !admin ? data.publicCategories : rankingResult} to={admin && reports ? "/dropshipper-performance" : undefined} />;

  return (
    <Container maxWidth="xl" className="bd-dashboard" key={[mode, user.id, user.shop?.id].join("-")}>
      <div className="bd-toolbar">
        <h1>{main ? "Super Vendor Dashboard" : user.shop?.name || "Reseller Dashboard"}</h1>
        {!main && url && <a href={url} target="_blank" rel="noreferrer">Visit Store <ExternalLink size={13} /></a>}
        <Tooltip title="Refresh dashboard">
          <IconButton size="small" aria-label="Refresh dashboard" aria-busy={data.refreshing} onClick={data.refresh}>
            <RefreshCw size={16} />
          </IconButton>
        </Tooltip>
      </div>
      {main && !admin && <Alert severity="info">
        {hasShop ? "Stock and sales reflect your accessible catalogue and shop. " : "Stock covers distinct products listed publicly in the selected period. Sales require a linked shop. "}
        Selections include public listings only. Master catalogue controls require Super Admin access.
      </Alert>}
      {!reports && (admin || hasShop) && <Alert severity="info">This account does not have reporting access.</Alert>}
      {data.categories.error && <Alert severity="warning">Some category names could not be loaded.</Alert>}
      {data.selections.error && !main && <Alert severity="warning">Product growth could not be loaded.</Alert>}
      <Metrics items={metrics} />
      {main ? <>
        <div className="bd-row bd-main-top">
          {trend}
          <Adoption result={data.adoption} admin={admin} selections={data.stats.data?.adoptions} growth={selectionGrowth(data)} />
        </div>
        <div className="bd-row bd-main-middle">{notices}{categories}{rankings}</div>
        <div className="bd-row bd-main-bottom">
          <Insights lines={insightLines(data, products.trending[0], admin, stock, range)} loading={data.selections.loading} />
          <Actions items={actions} />
          <Partner to={admin ? "/vendors/add-new-vendors" : catalogPath || "/settings/shop-information"} />
        </div>
      </> : <>
        <div className="bd-store-billing-row"><PlatformBillingOverview user={user} /><div className="bd-billing-notices">{notices}</div></div>
        <div className="bd-row bd-store-top">{trend}{rankings}</div>
        <div className="bd-row bd-store-middle">
          <Performance stats={performance} result={orders} period={period} setPeriod={setPeriod} />
          <Overview result={data.counts} />
          {categories}
          <Invite url={url} />
        </div>
        <div className="bd-row bd-store-bottom">
          <Recommendations items={products.recommended} result={data.recommendations} shopId={Number(user.shop.id)} refresh={data.refresh} />
          <Actions items={actions} />
          <Support />
        </div>
      </>}
    </Container>
  );
}

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Helper to format currency in Sri Lankan Rupees (LKR)
const formatCurrency = (amount) => {
  const num = typeof amount === "number" ? amount : parseFloat(amount) || 0;
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

// Helper for friendly greeting
const getGreetingTime = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

// Helper for formatted readable date
const getFormattedToday = () => {
  try {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString();
  }
};

// Helper for consistent avatar initials
const getCustomerInitials = (name) => {
  if (!name) return "CU";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

// Existing view for sub-admins and sub-vendors.
function StaffOverview() {
  const theme = useTheme();
  const navigate = useNavigate();
  const userName = useDashboardUserName();
  const shopId = useOrderShopId();
  const userId = useUserId();
  const vendorId = useVendorId();
  const authUser = useSelector(selectUserData);
  const shopDetails = authUser?.shop;

  // Primary data states
  const [dashboardData, setDashboardData] = useState(null);
  const [topSectionData, setTopSectionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  // Chart states
  const [chartTab, setChartTab] = useState(0); // 0 = Earnings, 1 = Orders
  const [timeRange, setTimeRange] = useState("year"); // "week", "month", "year"
  const [orderChartData, setOrderChartData] = useState([]);
  const [earningChartData, setEarningChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);

  // Intelligence section tab
  const [intelligenceTab, setIntelligenceTab] = useState(0); // 0 = Top Selling, 1 = Most Popular, 2 = Top Customers

  // Operational auxiliary data
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentOrdersLoading, setRecentOrdersLoading] = useState(false);
  const [pendingRefundsCount, setPendingRefundsCount] = useState(0);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  // Fetch core count and top statistics
  const fetchDashboardStats = useCallback(
    async (isManualRefresh = false, signal = undefined) => {
      if (authUser?.role === "vendor" && !shopId) {
        setFetchError("Your store is not available, so dashboard data cannot be scoped.");
        setLoading(false);
        return;
      }
      if (shopId === null && userId === null) return;

      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }
      setFetchError(null);

      try {
        const [countRes, statsRes] = await Promise.all([
          apiPost({
            signal,
            path: "/dashboard/count",
            requestBody: { shop_id: shopId },
          }),
          apiPost({
            signal,
            path: "/dashboard/statistics",
            requestBody: { shop_id: shopId },
          }),
        ]);

        if (countRes?.data?.data?.count) {
          setDashboardData(countRes.data.data.count);
        }
        if (statsRes?.data?.data) {
          setTopSectionData(statsRes.data.data);
        }
      } catch (err) {
        if (signal?.aborted) return;
        console.error("Dashboard core fetch error:", err);
        setFetchError("Unable to load dashboard metrics. Please try again.");
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [authUser?.role, shopId, userId]
  );

  // Fetch chart data based on active timeRange
  const fetchCharts = useCallback(async (signal = undefined) => {
    if (shopId == null) return;
    setChartLoading(true);
    try {
      const [orderRes, earnRes] = await Promise.all([
        apiPost({
          signal,
          path: "/dashboard/chart/orders",
          requestBody: {
            type: timeRange.toUpperCase(),
            shop_id: shopId,
          },
        }),
        apiPost({
          signal,
          path: "/dashboard/chart/earnings",
          requestBody: {
            type: timeRange.toUpperCase(),
            shop_id: shopId,
          },
        }),
      ]);

      if (orderRes?.data?.data) {
        const formattedOrders = Object.keys(orderRes.data.data).map((key) => ({
          name: key,
          Order: parseInt(orderRes.data.data[key].total_order_count, 10) || 0,
          CompleteOrder:
            parseInt(orderRes.data.data[key].completed_order_count, 10) || 0,
        }));
        setOrderChartData(formattedOrders);
      }

      if (earnRes?.data?.data) {
        const formattedEarnings = Object.keys(earnRes.data.data).map((key) => ({
          name: key,
          Total:
            parseFloat(earnRes.data.data[key].total_order_earn_price) || 0,
          Refunds:
            parseFloat(earnRes.data.data[key].total_refund_price) || 0,
          Net:
            (parseFloat(earnRes.data.data[key].total_order_earn_price) || 0) -
            (parseFloat(earnRes.data.data[key].total_refund_price) || 0),
        }));
        setEarningChartData(formattedEarnings);
      }
    } catch (err) {
      if (signal?.aborted) return;
      console.error("Chart data fetch error:", err);
    } finally {
      if (!signal?.aborted) setChartLoading(false);
    }
  }, [shopId, timeRange]);

  // Fetch recent orders for quick operational view
  const fetchRecentOrders = useCallback(async (signal = undefined) => {
    if (shopId == null || vendorId == null) return;
    setRecentOrdersLoading(true);
    try {
      const response = await apiPost({
        signal,
        path: "/order/list",
        requestBody: {
          limit: 6,
          page: 1,
          status: "",
          order_type: vendorId ? "VENDOR" : "",
          vendor_id: vendorId,
          shop_id: shopId,
        },
      });

      if (
        response?.data?.status === 201 &&
        Array.isArray(response?.data?.data?.data)
      ) {
        const mapped = response.data.data.data.map((item) => ({
          id: item.id,
          orderId: item.order_id || `#${item.id}`,
          date: item.created_datetime
            ? new Date(item.created_datetime).toLocaleDateString()
            : "N/A",
          customerName: item.user?.name || "Guest Customer",
          customerEmail: item.user?.email || "",
          total: parseFloat(item.total) || 0,
          status: item.status || "PENDING",
        }));
        setRecentOrders(mapped);
      }
    } catch (err) {
      if (!signal?.aborted) console.warn("Recent orders fetch notice:", err);
    } finally {
      if (!signal?.aborted) setRecentOrdersLoading(false);
    }
  }, [shopId, vendorId]);

  // Fetch pending refunds & low stock alerts
  const fetchAuxiliaryAlerts = useCallback(async (signal = undefined) => {
    if (!userId) return;

    // Check pending refunds
    try {
      const refundRes = await apiPost({
        signal,
        path: "/refund-request/list",
        requestBody: {
          status: "PENDING",
          vendor_id: userId,
          page: 1,
          limit: 10,
        },
      });
      if (refundRes?.data?.data?.data) {
        setPendingRefundsCount(refundRes.data.data.data.length);
      }
    } catch (err) {
      if (signal?.aborted) return;
      console.warn("Refund alert fetch notice:", err);
    }

    // Check low stock products (<= 5)
    try {
      const productsRes = await apiPost({
        signal,
        path: "/products/list",
        requestBody: {
          page: "1",
          limit: "10",
          vendor_id: userId,
          sort_by: "LATEST",
          status: "ALL",
        },
      });
      if (Array.isArray(productsRes?.data?.data?.data)) {
        const low = productsRes.data.data.data.filter(
          (p) => typeof p.current_stock === "number" && p.current_stock <= 5
        );
        setLowStockProducts(low);
      }
    } catch (err) {
      if (!signal?.aborted) console.warn("Product stock fetch notice:", err);
    }
  }, [userId]);

  // Initial load
  useEffect(() => {
    const controller = new AbortController();
    fetchDashboardStats(false, controller.signal);
    fetchRecentOrders(controller.signal);
    fetchAuxiliaryAlerts(controller.signal);
    return () => controller.abort();
  }, [fetchDashboardStats, fetchRecentOrders, fetchAuxiliaryAlerts]);

  // Chart load on range changes
  useEffect(() => {
    const controller = new AbortController();
    fetchCharts(controller.signal);
    return () => controller.abort();
  }, [fetchCharts]);

  // Aggregate sales calculations from earnings data
  const aggregatedStats = useMemo(() => {
    const totalGross = earningChartData.reduce((sum, item) => sum + (item.Total || 0), 0);
    const totalRefunds = earningChartData.reduce((sum, item) => sum + (item.Refunds || 0), 0);
    const netRevenue = Math.max(0, totalGross - totalRefunds);
    const orderCount = dashboardData?.orders?.totalOrderCount || 0;
    const aov = orderCount > 0 ? totalGross / orderCount : 0;
    const completedCount = dashboardData?.orders?.completedCount || 0;
    const completionRate = orderCount > 0 ? Math.round((completedCount / orderCount) * 100) : 0;

    return {
      totalGross,
      totalRefunds,
      netRevenue,
      aov,
      completionRate,
    };
  }, [earningChartData, dashboardData]);

  const handleOpenStore = () => {
    const storefrontUrl = buildCustomerStorefrontUrl(shopDetails?.slug);
    if (storefrontUrl) window.open(storefrontUrl, "_blank", "noopener,noreferrer");
  };

  const orders = dashboardData?.orders || {
    totalOrderCount: 0,
    pendingCount: 0,
    completedCount: 0,
    packagingCount: 0,
    outOfDeliveryCount: 0,
    deliveredCount: 0,
    canceledCount: 0,
    returnCount: 0,
    failedToDeliverCount: 0,
  };
  const productsCount = dashboardData?.products?.totalProducts || 0;
  const customersCount = dashboardData?.users?.totalUsers || 0;

  const topCustomers = topSectionData?.topCustomers || [];
  const mostPopularProducts = topSectionData?.mostPopularProducts || [];
  const topSellingProducts = topSectionData?.topSellingProducts || [];

  // Urgent action items calculation (attention needed banner)
  const actionItems = [];
  if (orders.pendingCount > 0) {
    actionItems.push({
      id: "pending_orders",
      title: `${orders.pendingCount} Pending Order${orders.pendingCount > 1 ? "s" : ""}`,
      desc: "Ready to confirm and package",
      actionText: "Fulfill",
      path: "/orders/pending",
      icon: <Clock size={16} />,
      color: "#d97706",
      tint: "rgba(245, 158, 11, 0.06)",
      border: "rgba(245, 158, 11, 0.2)",
    });
  }
  if (pendingRefundsCount > 0) {
    actionItems.push({
      id: "pending_refunds",
      title: `${pendingRefundsCount} Refund Request${pendingRefundsCount > 1 ? "s" : ""}`,
      desc: "Requires merchant review",
      actionText: "Review",
      path: "/refunds/pending",
      icon: <RotateCcw size={16} />,
      color: "#7c3aed",
      tint: "rgba(124, 58, 237, 0.06)",
      border: "rgba(124, 58, 237, 0.2)",
    });
  }
  if (lowStockProducts.length > 0) {
    actionItems.push({
      id: "low_stock",
      title: `${lowStockProducts.length} Low Stock Item${lowStockProducts.length > 1 ? "s" : ""}`,
      desc: "Inventory running low (≤ 5 units)",
      actionText: "Restock",
      path: "/products/product-list",
      icon: <AlertCircle size={16} />,
      color: "#dc2626",
      tint: "rgba(220, 38, 38, 0.06)",
      border: "rgba(220, 38, 38, 0.2)",
    });
  }
  if (orders.failedToDeliverCount > 0 || orders.returnCount > 0) {
    actionItems.push({
      id: "delivery_issues",
      title: `${orders.failedToDeliverCount + orders.returnCount} Delivery Exceptions`,
      desc: "Courier returns or failed attempts",
      actionText: "Inspect",
      path: "/orders/returned",
      icon: <Truck size={16} />,
      color: "#ea580c",
      tint: "rgba(234, 88, 12, 0.06)",
      border: "rgba(234, 88, 12, 0.2)",
    });
  }

  // SKELETON LOADING STATE
  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ pt: 3, pb: 6, px: { xs: 2, sm: 3 } }}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Skeleton variant="text" width={280} height={36} />
            <Skeleton variant="text" width={380} height={20} />
          </Box>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <Skeleton variant="rounded" width={110} height={38} sx={{ borderRadius: 2 }} />
            <Skeleton variant="rounded" width={130} height={38} sx={{ borderRadius: 2 }} />
          </Box>
        </Paper>

        <Skeleton variant="rounded" width="100%" height={48} sx={{ mb: 3, borderRadius: 2.5 }} />

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Skeleton variant="rounded" width="100%" height={126} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>

        <Skeleton variant="rounded" width="100%" height={150} sx={{ mb: 3, borderRadius: 3 }} />

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid item xs={12} lg={8}>
            <Skeleton variant="rounded" width="100%" height={380} sx={{ borderRadius: 3 }} />
          </Grid>
          <Grid item xs={12} lg={4}>
            <Skeleton variant="rounded" width="100%" height={380} sx={{ borderRadius: 3 }} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ pt: 3, pb: 6, px: { xs: 2, sm: 3 } }}>
      {/* 1. PROFESSIONAL E-COMMERCE HERO HEADER */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: 3,
          border: "1px solid",
          borderColor: "rgba(47, 182, 206, 0.18)",
          bgcolor: "background.paper",
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.04)} 0%, rgba(255, 255, 255, 0.9) 60%)`,
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.03)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: 2.5,
          }}
        >
          <Box>
            {/* Top Meta: Status pill + Today's date + Store tag */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 1, flexWrap: "wrap" }}>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
                  px: 1.25,
                  py: 0.35,
                  borderRadius: 10,
                  bgcolor: "rgba(16, 185, 129, 0.08)",
                  border: "1px solid rgba(16, 185, 129, 0.2)",
                }}
              >
                <Box
                  sx={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    bgcolor: "#10b981",
                    boxShadow: "0 0 0 2.5px rgba(16, 185, 129, 0.2)",
                  }}
                />
                <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#065f46", letterSpacing: "0.2px" }}>
                  Live Store
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary" }}>
                <Calendar size={13} />
                <Typography sx={{ fontSize: "0.75rem", fontWeight: 500 }}>
                  {getFormattedToday()}
                </Typography>
              </Box>

              {shopDetails?.name && (
                <Chip
                  avatar={
                    shopDetails?.image ? (
                      <Avatar
                        src={`${BASE_URL}/media/${shopDetails.image}?type=profile`}
                        alt={shopDetails.name}
                        sx={{ width: 18, height: 18 }}
                      />
                    ) : (
                      <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.12), width: 18, height: 18 }}>
                        <Store size={11} color={theme.palette.primary.main} />
                      </Avatar>
                    )
                  }
                  label={shopDetails.name}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    bgcolor: "background.paper",
                    color: "text.primary",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                />
              )}
            </Box>

            {/* Merchant Greeting */}
            <Typography
              variant="h5"
              fontWeight={700}
              sx={{
                letterSpacing: "-0.4px",
                color: "text.primary",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              {getGreetingTime()}, {userName || "Merchant"}
              <Sparkles size={19} color={theme.palette.primary.main} />
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Here is your store summary, order pipeline, and live merchant metrics for today.
            </Typography>
          </Box>

          {/* Action CTAs */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap" }}>
            {/* Refresh Action */}
            <Tooltip title="Refresh metrics">
              <IconButton
                size="small"
                onClick={() => {
                  fetchDashboardStats(true);
                  fetchCharts();
                  fetchRecentOrders();
                  fetchAuxiliaryAlerts();
                }}
                disabled={isRefreshing}
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  p: 0.9,
                  color: "text.secondary",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    color: "primary.main",
                    borderColor: "primary.main",
                    bgcolor: alpha(theme.palette.primary.main, 0.04),
                  },
                }}
              >
                <RefreshCw
                  size={16}
                  style={{
                    transition: "transform 0.5s ease",
                    transform: isRefreshing ? "rotate(180deg)" : "none",
                  }}
                />
              </IconButton>
            </Tooltip>

            {/* Visit Store Button */}
            <Button
              size="small"
              variant="outlined"
              startIcon={<ExternalLink size={14} />}
              onClick={handleOpenStore}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8125rem",
                borderRadius: 2,
                borderColor: "divider",
                color: "text.primary",
                bgcolor: "background.paper",
                py: 0.8,
                px: 1.75,
                transition: "all 0.2s ease",
                "&:hover": {
                  borderColor: "primary.main",
                  color: "primary.main",
                  bgcolor: alpha(theme.palette.primary.main, 0.04),
                },
              }}
            >
              Visit Store
            </Button>

            {/* Add Product Button */}
            <Button
              size="small"
              variant="contained"
              startIcon={<Plus size={16} />}
              onClick={() => navigate("/products/add-new-product")}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8125rem",
                borderRadius: 2,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                boxShadow: `0 2px 8px ${alpha(theme.palette.primary.main, 0.25)}`,
                py: 0.8,
                px: 2,
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "primary.dark",
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.35)}`,
                },
              }}
            >
              Add Product
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Global Error Banner */}
      {fetchError && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => fetchDashboardStats(true)}>
              Retry
            </Button>
          }
        >
          {fetchError}
        </Alert>
      )}

      {/* 2. ATTENTION CENTER (Urgent Tasks / All Clear State) */}
      {actionItems.length > 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2.5,
            border: "1px solid",
            borderColor: "rgba(245, 158, 11, 0.25)",
            bgcolor: "background.paper",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                sx={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  bgcolor: "rgba(245, 158, 11, 0.12)",
                  color: "#d97706",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AlertCircle size={14} />
              </Box>
              <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                Actions Requiring Attention
              </Typography>
              <Chip
                label={`${actionItems.length} Pending`}
                size="small"
                sx={{
                  height: 20,
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  bgcolor: "rgba(245, 158, 11, 0.1)",
                  color: "#b45309",
                  border: "1px solid rgba(245, 158, 11, 0.25)",
                }}
              />
            </Box>
          </Box>

          <Grid container spacing={1.5}>
            {actionItems.map((item) => (
              <Grid item xs={12} sm={6} md={3} key={item.id}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: item.tint,
                    border: "1px solid",
                    borderColor: item.border,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    height: "100%",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-1px)",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                    },
                  }}
                >
                  <Box sx={{ mb: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5, color: item.color }}>
                      {item.icon}
                      <Typography variant="body2" fontWeight={700} noWrap sx={{ color: "text.primary" }}>
                        {item.title}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {item.desc}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="text"
                    endIcon={<ArrowRight size={13} />}
                    onClick={() => navigate(item.path)}
                    sx={{
                      alignSelf: "flex-start",
                      p: 0,
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      textTransform: "none",
                      color: item.color,
                      "&:hover": {
                        bgcolor: "transparent",
                        textDecoration: "underline",
                      },
                    }}
                  >
                    {item.actionText} Now
                  </Button>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            px: 2,
            mb: 3,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "rgba(16, 185, 129, 0.2)",
            bgcolor: "rgba(16, 185, 129, 0.03)",
            display: "flex",
            alignItems: "center",
            gap: 1.25,
          }}
        >
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              bgcolor: "rgba(16, 185, 129, 0.12)",
              color: "#059669",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ShieldCheck size={15} />
          </Box>
          <Box>
            <Typography variant="body2" fontWeight={600} color="#065f46">
              All caught up! Store is running smoothly.
            </Typography>
          </Box>
        </Paper>
      )}

      {/* 3. QUICK NAVIGATION SHORTCUTS */}
      <Paper
        elevation={0}
        sx={{
          p: 1.25,
          px: 1.75,
          mb: 3,
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          display: "flex",
          alignItems: "center",
          gap: 1,
          overflowX: "auto",
          whiteSpace: "nowrap",
          "& .MuiButton-root": { flexShrink: 0 },
          "&::-webkit-scrollbar": { height: 3 },
          "&::-webkit-scrollbar-thumb": { backgroundColor: "rgba(0,0,0,0.1)", borderRadius: 4 },
        }}
      >
        <Typography
          variant="caption"
          fontWeight={700}
          color="text.secondary"
          sx={{ pr: 0.5, textTransform: "uppercase", letterSpacing: "0.5px", fontSize: "0.68rem" }}
        >
          Shortcuts:
        </Typography>

        <Button
          size="small"
          variant="outlined"
          startIcon={<ShoppingCart size={13} color="#0891b2" />}
          onClick={() => navigate("/orders/all")}
          sx={{
            borderRadius: 1.75,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.75rem",
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            py: 0.45,
            px: 1.25,
            "&:hover": { borderColor: "primary.main", bgcolor: alpha(theme.palette.primary.main, 0.04) },
          }}
        >
          Orders ({orders.totalOrderCount})
        </Button>

        <Button
          size="small"
          variant="outlined"
          startIcon={<Package size={13} color="#d97706" />}
          onClick={() => navigate("/products/product-list")}
          sx={{
            borderRadius: 1.75,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.75rem",
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            py: 0.45,
            px: 1.25,
            "&:hover": { borderColor: "#d97706", bgcolor: "rgba(245, 158, 11, 0.04)" },
          }}
        >
          Catalog ({productsCount})
        </Button>

        <Button
          size="small"
          variant="outlined"
          startIcon={<Clock size={13} color="#f59e0b" />}
          onClick={() => navigate("/orders/pending")}
          sx={{
            borderRadius: 1.75,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.75rem",
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            py: 0.45,
            px: 1.25,
            "&:hover": { borderColor: "#f59e0b", bgcolor: "rgba(245, 158, 11, 0.04)" },
          }}
        >
          Pending ({orders.pendingCount})
        </Button>

        <Button
          size="small"
          variant="outlined"
          startIcon={<RotateCcw size={13} color="#7c3aed" />}
          onClick={() => navigate("/refunds/pending")}
          sx={{
            borderRadius: 1.75,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.75rem",
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            py: 0.45,
            px: 1.25,
            "&:hover": { borderColor: "#7c3aed", bgcolor: "rgba(124, 58, 237, 0.04)" },
          }}
        >
          Refunds
        </Button>

        <Button
          size="small"
          variant="outlined"
          startIcon={<Layers size={13} color="#4f46e5" />}
          onClick={() => navigate("/templates")}
          sx={{
            borderRadius: 1.75,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.75rem",
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            py: 0.45,
            px: 1.25,
            "&:hover": { borderColor: "#4f46e5", bgcolor: "rgba(99, 102, 241, 0.04)" },
          }}
        >
          Themes
        </Button>

        <Button
          size="small"
          variant="outlined"
          startIcon={<Store size={13} color="#059669" />}
          onClick={() => navigate("/settings/shop-information")}
          sx={{
            borderRadius: 1.75,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.75rem",
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            py: 0.45,
            px: 1.25,
            "&:hover": { borderColor: "#059669", bgcolor: "rgba(16, 185, 129, 0.04)" },
          }}
        >
          Settings
        </Button>
      </Paper>

      {/* 4. KEY PERFORMANCE INDICATORS (Matching Cohesive Color Palette) */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {/* KPI 1: Gross Sales (Teal Brand Accent) */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "rgba(47, 182, 206, 0.22)",
              bgcolor: "background.paper",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.2s ease",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              "&:hover": {
                transform: "translateY(-2px)",
                borderColor: "primary.main",
                boxShadow: `0 6px 18px -4px ${alpha(theme.palette.primary.main, 0.12)}`,
              },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                bgcolor: "primary.main",
              }}
            />
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.75 }}>
              <Typography variant="body2" fontWeight={600} color="text.secondary">
                Total Sales
              </Typography>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1.75,
                  bgcolor: "rgba(47, 182, 206, 0.1)",
                  color: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <DollarSign size={18} />
              </Box>
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: "-0.5px", color: "text.primary", mb: 0.75 }}>
                {formatCurrency(aggregatedStats.totalGross)}
              </Typography>
              <Chip
                size="small"
                label={`Net: ${formatCurrency(aggregatedStats.netRevenue)}`}
                sx={{
                  height: 22,
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  bgcolor: "rgba(16, 185, 129, 0.08)",
                  color: "#059669",
                  border: "1px solid rgba(16, 185, 129, 0.2)",
                }}
              />
            </Box>
          </Paper>
        </Grid>

        {/* KPI 2: Total Orders (Indigo Theme) */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            onClick={() => navigate("/orders/all")}
            sx={{
              p: 2.25,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "rgba(99, 102, 241, 0.22)",
              bgcolor: "background.paper",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              cursor: "pointer",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.2s ease",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              "&:hover": {
                transform: "translateY(-2px)",
                borderColor: "#6366f1",
                boxShadow: "0 6px 18px -4px rgba(99, 102, 241, 0.14)",
              },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                bgcolor: "#6366f1",
              }}
            />
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.75 }}>
              <Typography variant="body2" fontWeight={600} color="text.secondary">
                Total Orders
              </Typography>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1.75,
                  bgcolor: "rgba(99, 102, 241, 0.1)",
                  color: "#6366f1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ShoppingCart size={18} />
              </Box>
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: "-0.5px", color: "text.primary", mb: 0.75 }}>
                {orders.totalOrderCount}
              </Typography>
              <Chip
                size="small"
                label={`${orders.completedCount} fulfilled (${aggregatedStats.completionRate}%)`}
                sx={{
                  height: 22,
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  bgcolor: "rgba(99, 102, 241, 0.08)",
                  color: "#4f46e5",
                  border: "1px solid rgba(99, 102, 241, 0.2)",
                }}
              />
            </Box>
          </Paper>
        </Grid>

        {/* KPI 3: Total Products (Amber Theme) */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            onClick={() => navigate("/products/product-list")}
            sx={{
              p: 2.25,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "rgba(245, 158, 11, 0.22)",
              bgcolor: "background.paper",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              cursor: "pointer",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.2s ease",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              "&:hover": {
                transform: "translateY(-2px)",
                borderColor: "#f59e0b",
                boxShadow: "0 6px 18px -4px rgba(245, 158, 11, 0.14)",
              },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                bgcolor: "#f59e0b",
              }}
            />
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.75 }}>
              <Typography variant="body2" fontWeight={600} color="text.secondary">
                Total Products
              </Typography>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1.75,
                  bgcolor: "rgba(245, 158, 11, 0.1)",
                  color: "#d97706",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Package size={18} />
              </Box>
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: "-0.5px", color: "text.primary", mb: 0.75 }}>
                {productsCount}
              </Typography>
              <Chip
                size="small"
                label="Active in store"
                sx={{
                  height: 22,
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  bgcolor: "rgba(245, 158, 11, 0.08)",
                  color: "#b45309",
                  border: "1px solid rgba(245, 158, 11, 0.2)",
                }}
              />
            </Box>
          </Paper>
        </Grid>

        {/* KPI 4: Customers & AOV (Emerald Theme) */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            onClick={() => navigate("/customers/customer-list")}
            sx={{
              p: 2.25,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "rgba(16, 185, 129, 0.22)",
              bgcolor: "background.paper",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.2s ease",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              cursor: "pointer",
              "&:hover": {
                transform: "translateY(-2px)",
                borderColor: "#10b981",
                boxShadow: "0 6px 18px -4px rgba(16, 185, 129, 0.14)",
              },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                bgcolor: "#10b981",
              }}
            />
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.75 }}>
              <Typography variant="body2" fontWeight={600} color="text.secondary">
                Total Customers
              </Typography>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1.75,
                  bgcolor: "rgba(16, 185, 129, 0.1)",
                  color: "#059669",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Users size={18} />
              </Box>
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: "-0.5px", color: "text.primary", mb: 0.75 }}>
                {customersCount}
              </Typography>
              <Chip
                size="small"
                label={`AOV: ${formatCurrency(aggregatedStats.aov)}`}
                sx={{
                  height: 22,
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  bgcolor: "rgba(16, 185, 129, 0.08)",
                  color: "#047857",
                  border: "1px solid rgba(16, 185, 129, 0.2)",
                }}
              />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* 5. VISUAL ORDER FULFILLMENT PIPELINE */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.25, sm: 3 },
          mb: 3,
          borderRadius: 2.5,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1, mb: 2 }}>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                Order Fulfillment Pipeline
              </Typography>
              <Chip
                label="Fulfillment Flow"
                size="small"
                sx={{
                  height: 20,
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  color: "primary.main",
                }}
              />
            </Box>
            <Typography variant="caption" color="text.secondary">
              Track live processing stages of your store orders
            </Typography>
          </Box>

          <Button
            size="small"
            endIcon={<ChevronRight size={14} />}
            onClick={() => navigate("/orders/all")}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.8125rem",
              color: "text.secondary",
              "&:hover": { color: "primary.main" },
            }}
          >
            All Orders
          </Button>
        </Box>

        <Grid container spacing={1.5}>
          {[
            { status: 'PENDING', icon: <Clock size={16} />, statusDesc: 'Awaiting confirmation' },
            { status: 'CONFIRMED', icon: <CheckCircle2 size={16} />, statusDesc: 'Ready to process' },
            { status: 'PROCESSING', icon: <Boxes size={16} />, statusDesc: 'Preparing package' },
            { status: 'DISPATCHED', icon: <Truck size={16} />, statusDesc: 'With courier' },
            { status: 'DELIVERED', icon: <PackageCheck size={16} />, statusDesc: 'Delivered to customer' },
            { status: 'HAND_OVER', icon: <CheckCircle2 size={16} />, statusDesc: 'Courier handed over cash' },
          ].map(({ status, icon, statusDesc }) => {
            const { label, count, color, background } = orderStatuses[status];
            const stage = {
              label, icon, statusDesc, count: orders[count] ?? 0,
              path: '/orders/' + status.toLowerCase().replaceAll('_', '-'),
              accentColor: color, tintBg: background,
            };
            return (
            <Grid item xs={6} sm={4} md={2} key={status}>
              <Box
                onClick={() => navigate(stage.path)}
                sx={{
                  p: 1.75,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  position: "relative",
                  "&:hover": {
                    borderColor: stage.accentColor,
                    bgcolor: stage.tintBg,
                    transform: "translateY(-2px)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
                  },
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, color: stage.accentColor }}>
                    {stage.icon}
                    <Typography variant="body2" fontWeight={700} color="text.primary">
                      {stage.label}
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="h5" fontWeight={800} sx={{ color: "text.primary", mb: 0.25 }}>
                  {stage.count}
                </Typography>

                <Typography variant="caption" color="text.secondary" noWrap>
                  {stage.statusDesc}
                </Typography>
              </Box>
            </Grid>
            );
          })}
        </Grid>

        {/* Muted Exceptions Footer */}
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
          <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mr: 0.5 }}>
            Exceptions:
          </Typography>
          <Chip
            size="small"
            icon={<XCircle size={13} color="#dc2626" />}
            label={`Cancelled: ${orders.canceledCount}`}
            onClick={() => navigate("/orders/canceled")}
            sx={{
              fontWeight: 600,
              fontSize: "0.75rem",
              bgcolor: "background.paper",
              color: "text.secondary",
              border: "1px solid",
              borderColor: "divider",
              cursor: "pointer",
              "&:hover": { borderColor: "#dc2626", color: "#dc2626" },
            }}
          />
          <Chip
            size="small"
            icon={<RotateCcw size={13} color="#ea580c" />}
            label={`Returned: ${orders.returnCount}`}
            onClick={() => navigate("/orders/returned")}
            sx={{
              fontWeight: 600,
              fontSize: "0.75rem",
              bgcolor: "background.paper",
              color: "text.secondary",
              border: "1px solid",
              borderColor: "divider",
              cursor: "pointer",
              "&:hover": { borderColor: "#ea580c", color: "#ea580c" },
            }}
          />
          <Chip size="small" variant="outlined"
            label={`Delivery Not Complete: ${orders.deliveryNotCompleteCount ?? 0}`}
            onClick={() => navigate("/orders/delivery-not-complete")} />
          <Chip
            size="small"
            icon={<AlertCircle size={13} color="#d97706" />}
            label={`Failed to Deliver: ${orders.failedToDeliverCount}`}
            onClick={() => navigate("/orders/failed-to-deliver")}
            sx={{
              fontWeight: 600,
              fontSize: "0.75rem",
              bgcolor: "background.paper",
              color: "text.secondary",
              border: "1px solid",
              borderColor: "divider",
              cursor: "pointer",
              "&:hover": { borderColor: "#d97706", color: "#d97706" },
            }}
          />
        </Box>
      </Paper>

      {/* 6. ANALYTICS & FINANCIAL OVERVIEW (Theme Palette Cohesive Chart) */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {/* Chart Card */}
        <Grid item xs={12} lg={8}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.25, sm: 3 },
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header with Switcher & Period Controls */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                gap: 2,
                mb: 2,
              }}
            >
              <Tabs
                value={chartTab}
                onChange={(_, v) => setChartTab(v)}
                sx={{
                  minHeight: 34,
                  "& .MuiTab-root": {
                    minHeight: 34,
                    py: 0.25,
                    px: 1.5,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    color: "text.secondary",
                    "&.Mui-selected": { color: "primary.main" },
                  },
                  "& .MuiTabs-indicator": { bgcolor: "primary.main", height: 2.5, borderRadius: 2 },
                }}
              >
                <Tab label="Sales & Revenue" />
                <Tab label="Order Volume" />
              </Tabs>

              {/* Time Range Selector */}
              <Box sx={{ display: "flex", gap: 0.5, bgcolor: "action.hover", p: 0.35, borderRadius: 2 }}>
                {[
                  { key: "week", label: "Week" },
                  { key: "month", label: "Month" },
                  { key: "year", label: "Year" },
                ].map((item) => (
                  <Button
                    key={item.key}
                    size="small"
                    variant={timeRange === item.key ? "contained" : "text"}
                    onClick={() => setTimeRange(item.key)}
                    sx={{
                      minWidth: 54,
                      py: 0.25,
                      px: 1.25,
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "0.75rem",
                      borderRadius: 1.5,
                      boxShadow: "none",
                      bgcolor: timeRange === item.key ? "primary.main" : "transparent",
                      color: timeRange === item.key ? "primary.contrastText" : "text.secondary",
                      "&:hover": {
                        bgcolor: timeRange === item.key ? "primary.dark" : "transparent",
                        boxShadow: "none",
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
              </Box>
            </Box>

            {/* Chart Body */}
            <Box sx={{ flex: 1, minHeight: 310, width: "100%", position: "relative" }}>
              {chartLoading ? (
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "rgba(255,255,255,0.75)",
                    zIndex: 2,
                  }}
                >
                  <RefreshCw size={22} color={theme.palette.primary.main} />
                </Box>
              ) : null}

              {chartTab === 0 ? (
                earningChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={310}>
                    <AreaChart data={earningChartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="primaryAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.2} />
                          <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                      <XAxis
                        dataKey="name"
                        stroke={theme.palette.text.secondary}
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: theme.palette.divider }}
                      />
                      <YAxis
                        stroke={theme.palette.text.secondary}
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: theme.palette.divider }}
                        tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val)}
                      />
                      <RechartsTooltip
                        formatter={(val, name) => [formatCurrency(val), name === "Total" ? "Gross Sales" : name]}
                        contentStyle={{
                          backgroundColor: theme.palette.background.paper,
                          border: `1px solid ${theme.palette.divider}`,
                          borderRadius: 8,
                          fontSize: "0.8125rem",
                          boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                        }}
                      />
                      <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: "0.75rem", fontWeight: 600 }} />
                      <Area
                        type="monotone"
                        dataKey="Total"
                        name="Gross Sales"
                        stroke={theme.palette.primary.main}
                        fill="url(#primaryAreaGrad)"
                        strokeWidth={2.5}
                      />
                      <Area
                        type="monotone"
                        dataKey="Refunds"
                        name="Refunds"
                        stroke="#dc2626"
                        fill="transparent"
                        strokeDasharray="4 4"
                        strokeWidth={1.5}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <Box
                    sx={{
                      height: 310,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      color: "text.secondary",
                    }}
                  >
                    <Activity size={26} />
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      No sales data recorded in this period.
                    </Typography>
                  </Box>
                )
              ) : (
                orderChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={310}>
                    <AreaChart data={orderChartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="orderAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                      <XAxis
                        dataKey="name"
                        stroke={theme.palette.text.secondary}
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: theme.palette.divider }}
                      />
                      <YAxis
                        stroke={theme.palette.text.secondary}
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: theme.palette.divider }}
                        allowDecimals={false}
                      />
                      <RechartsTooltip
                        formatter={(val, name) => [`${val} orders`, name === "Order" ? "Total Orders" : "Fulfilled"]}
                        contentStyle={{
                          backgroundColor: theme.palette.background.paper,
                          border: `1px solid ${theme.palette.divider}`,
                          borderRadius: 8,
                          fontSize: "0.8125rem",
                          boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                        }}
                      />
                      <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: "0.75rem", fontWeight: 600 }} />
                      <Area
                        type="monotone"
                        dataKey="Order"
                        name="Total Orders"
                        stroke="#6366f1"
                        fill="url(#orderAreaGrad)"
                        strokeWidth={2.5}
                      />
                      <Area
                        type="monotone"
                        dataKey="CompleteOrder"
                        name="Fulfilled"
                        stroke="#10b981"
                        fill="transparent"
                        strokeDasharray="4 4"
                        strokeWidth={1.5}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <Box
                    sx={{
                      height: 310,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      color: "text.secondary",
                    }}
                  >
                    <Activity size={26} />
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      No order data recorded in this period.
                    </Typography>
                  </Box>
                )
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Financial Breakdown Card */}
        <Grid item xs={12} lg={4}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.25, sm: 3 },
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.25, color: "text.primary" }}>
                Financial Summary
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: "block" }}>
                Transaction & settlement performance
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "action.hover",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  <Typography variant="body2" fontWeight={500} color="text.secondary">
                    Gross Sales
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                    {formatCurrency(aggregatedStats.totalGross)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "action.hover",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  <Typography variant="body2" fontWeight={500} color="text.secondary">
                    Refunds Deducted
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={700} color="#dc2626">
                    {formatCurrency(aggregatedStats.totalRefunds)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: alpha(theme.palette.primary.main, 0.25),
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  <Typography variant="body2" fontWeight={600} color="primary.main">
                    Net Revenue
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={800} color="primary.main">
                    {formatCurrency(aggregatedStats.netRevenue)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "action.hover",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  <Typography variant="body2" fontWeight={500} color="text.secondary">
                    Average Order Value
                  </Typography>
                  <Typography variant="body2" fontWeight={700} color="text.primary">
                    {formatCurrency(aggregatedStats.aov)}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={{ pt: 2, mt: 2, borderTop: "1px solid", borderColor: "divider" }}>
              <Button
                fullWidth
                size="small"
                variant="outlined"
                onClick={() => navigate("/sales-reports")}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  borderColor: "divider",
                  color: "text.primary",
                  py: 0.85,
                  "&:hover": { borderColor: "primary.main", color: "primary.main", bgcolor: alpha(theme.palette.primary.main, 0.04) },
                }}
              >
                View Detailed Sales Reports
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* 7. RECENT ORDERS & MERCHANDISE INTELLIGENCE */}
      <Grid container spacing={2.5}>
        {/* Recent Orders Table (7 cols) */}
        <Grid item xs={12} lg={7}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.25, sm: 3 },
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              height: "100%",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
                mb: 2,
              }}
            >
              <Box>
                <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                  Recent Orders
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Latest customer orders and fulfillment states
                </Typography>
              </Box>
              <Button
                size="small"
                endIcon={<ArrowRight size={14} />}
                onClick={() => navigate("/orders/all")}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  color: "text.secondary",
                  "&:hover": { color: "primary.main" },
                }}
              >
                View All Orders
              </Button>
            </Box>

            <TableContainer sx={{ overflowX: "auto" }}>
              <Table size="small" sx={{ minWidth: 640 }}>
                <TableHead>
                  <TableRow sx={{ bgcolor: "action.hover" }}>
                    <TableCell sx={{ fontWeight: 700, fontSize: "0.72rem", color: "text.secondary", py: 1.25, textTransform: "uppercase" }}>Order ID</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: "0.72rem", color: "text.secondary", py: 1.25, textTransform: "uppercase" }}>Customer</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: "0.72rem", color: "text.secondary", py: 1.25, textTransform: "uppercase" }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: "0.72rem", color: "text.secondary", py: 1.25, textTransform: "uppercase" }}>Amount</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: "0.72rem", color: "text.secondary", py: 1.25, textTransform: "uppercase" }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, fontSize: "0.72rem", color: "text.secondary", py: 1.25, textTransform: "uppercase" }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentOrdersLoading ? (
                    [1, 2, 3, 4, 5].map((i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton width={60} /></TableCell>
                        <TableCell><Skeleton width={110} /></TableCell>
                        <TableCell><Skeleton width={80} /></TableCell>
                        <TableCell><Skeleton width={70} /></TableCell>
                        <TableCell><Skeleton width={65} /></TableCell>
                        <TableCell align="right"><Skeleton width={32} /></TableCell>
                      </TableRow>
                    ))
                  ) : recentOrders.length > 0 ? (
                    recentOrders.map((row) => {
                      return (
                        <TableRow key={row.id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                          <TableCell sx={{ fontWeight: 700, fontSize: "0.8125rem", color: "text.primary" }}>
                            {row.orderId}
                          </TableCell>
                          <TableCell sx={{ fontSize: "0.8125rem" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <Avatar
                                sx={{
                                  width: 26,
                                  height: 26,
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                                  color: "primary.main",
                                }}
                              >
                                {getCustomerInitials(row.customerName)}
                              </Avatar>
                              <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 120 }}>
                                {row.customerName}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ fontSize: "0.78rem", color: "text.secondary" }}>
                            {row.date}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700, fontSize: "0.8125rem", color: "text.primary" }}>
                            {formatCurrency(row.total)}
                          </TableCell>
                          <TableCell>
                            <OrderStatusChip status={row.status} />
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="View order details">
                              <IconButton
                                size="small"
                                onClick={() => navigate(`/orders/all/details/${row.id}`)}
                                sx={{
                                  color: "text.secondary",
                                  "&:hover": { color: "primary.main", bgcolor: alpha(theme.palette.primary.main, 0.08) },
                                }}
                              >
                                <Eye size={15} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4, color: "text.secondary" }}>
                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                          <ShoppingBag size={24} />
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            No orders placed yet.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Store Intelligence Column (5 cols) */}
        <Grid item xs={12} lg={5}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.25, sm: 3 },
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Intelligence Tabs Header */}
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                  Store Intelligence
                </Typography>
                <Chip
                  label="Leaderboard"
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    bgcolor: "rgba(99, 102, 241, 0.08)",
                    color: "#4f46e5",
                  }}
                />
              </Box>

              <Tabs
                value={intelligenceTab}
                onChange={(_, v) => setIntelligenceTab(v)}
                sx={{
                  minHeight: 32,
                  "& .MuiTab-root": {
                    minHeight: 32,
                    py: 0.2,
                    px: 1,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    color: "text.secondary",
                    "&.Mui-selected": { color: "primary.main" },
                  },
                  "& .MuiTabs-indicator": { bgcolor: "primary.main", height: 2 },
                }}
              >
                <Tab label="Top Selling" />
                <Tab label="Most Popular" />
                <Tab label="Top Customers" />
              </Tabs>
            </Box>

            {/* Tab 0: Top Selling Products */}
            {intelligenceTab === 0 && (
              <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1.25 }}>
                {topSellingProducts.length > 0 ? (
                  topSellingProducts.slice(0, 5).map((item, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        p: 1,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        bgcolor: "background.paper",
                        transition: "all 0.15s ease",
                        "&:hover": { bgcolor: "action.hover", borderColor: "primary.main" },
                      }}
                    >
                      <Box
                        sx={{
                          width: 22,
                          height: 22,
                          flexShrink: 0,
                          borderRadius: "50%",
                          bgcolor: idx === 0 ? "rgba(245, 158, 11, 0.15)" : "action.hover",
                          color: idx === 0 ? "#b45309" : "text.secondary",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {idx + 1}
                      </Box>
                      <Avatar
                        src={`${BASE_URL}/media/${item.product_image || item.shop_image}?type=brand`}
                        alt={item.product_name}
                        variant="rounded"
                        sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: 1.5, bgcolor: "action.hover" }}
                      >
                        <Package size={18} />
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={700} noWrap sx={{ color: "text.primary" }}>
                          {item.product_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                          {item.store_name || "Catalog Product"}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={`${item.total_sold || 0} sold`}
                        sx={{
                          height: 22,
                          flexShrink: 0,
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          bgcolor: alpha(theme.palette.primary.main, 0.08),
                          color: "primary.main",
                        }}
                      />
                    </Box>
                  ))
                ) : (
                  <Typography variant="caption" color="text.secondary" sx={{ py: 4, display: "block", textAlign: "center" }}>
                    No top selling product records available.
                  </Typography>
                )}
              </Box>
            )}

            {/* Tab 1: Most Popular Products */}
            {intelligenceTab === 1 && (
              <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1.25 }}>
                {mostPopularProducts.length > 0 ? (
                  mostPopularProducts.slice(0, 5).map((item, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        p: 1,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        bgcolor: "background.paper",
                        transition: "all 0.15s ease",
                        "&:hover": { bgcolor: "action.hover", borderColor: "#6366f1" },
                      }}
                    >
                      <Box
                        sx={{
                          width: 22,
                          height: 22,
                          flexShrink: 0,
                          borderRadius: "50%",
                          bgcolor: idx === 0 ? "rgba(99, 102, 241, 0.15)" : "action.hover",
                          color: idx === 0 ? "#4338ca" : "text.secondary",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {idx + 1}
                      </Box>
                      <Avatar
                        src={`${BASE_URL}/media/${item.product_image}?type=brand`}
                        alt={item.product_name}
                        variant="rounded"
                        sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: 1.5, bgcolor: "action.hover" }}
                      >
                        <Package size={18} />
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={700} noWrap sx={{ color: "text.primary" }}>
                          {item.product_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                          {item.store_name || "Catalog Product"}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={`${item.order_count || 0} orders`}
                        sx={{
                          height: 22,
                          flexShrink: 0,
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          bgcolor: "rgba(99, 102, 241, 0.08)",
                          color: "#4f46e5",
                        }}
                      />
                    </Box>
                  ))
                ) : (
                  <Typography variant="caption" color="text.secondary" sx={{ py: 4, display: "block", textAlign: "center" }}>
                    No popular product records available.
                  </Typography>
                )}
              </Box>
            )}

            {/* Tab 2: Top Customers */}
            {intelligenceTab === 2 && (
              <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1.25 }}>
                {topCustomers.length > 0 ? (
                  topCustomers.slice(0, 5).map((item, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        p: 1,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        bgcolor: "background.paper",
                        transition: "all 0.15s ease",
                        "&:hover": { bgcolor: "action.hover", borderColor: "#10b981" },
                      }}
                    >
                      <Box
                        sx={{
                          width: 22,
                          height: 22,
                          flexShrink: 0,
                          borderRadius: "50%",
                          bgcolor: idx === 0 ? "rgba(16, 185, 129, 0.15)" : "action.hover",
                          color: idx === 0 ? "#047857" : "text.secondary",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {idx + 1}
                      </Box>
                      <Avatar
                        src={`${BASE_URL}/media/${item.image}?type=profile`}
                        alt={item.name}
                        sx={{
                          width: 40,
                          height: 40,
                          flexShrink: 0,
                          bgcolor: alpha(theme.palette.primary.main, 0.12),
                          color: "primary.main",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                        }}
                      >
                        {getCustomerInitials(item.name)}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={700} noWrap sx={{ color: "text.primary" }}>
                          {item.name || "Customer"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                          {item.email || "Registered customer"}
                        </Typography>
                      </Box>
                      <Typography variant="subtitle2" fontWeight={800} color="#059669" sx={{ flexShrink: 0 }}>
                        {formatCurrency(item.total_purchase_amount)}
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Typography variant="caption" color="text.secondary" sx={{ py: 4, display: "block", textAlign: "center" }}>
                    No customer ranking data available.
                  </Typography>
                )}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
