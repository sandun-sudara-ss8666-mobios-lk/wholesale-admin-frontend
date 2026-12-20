import {useEffect, useState} from 'react';
import {Box, Card, CircularProgress, Container, Grid, Typography} from '@mui/material';
import {StatCard} from '../../../components/Dashboard/StatCard';
import {OrderStatusCard} from '../../../components/Dashboard/OrderStatusCard';
import {ChartSection} from '../../../components/Dashboard/ChartSection';
import {OrderChart} from '../../../components/Dashboard/Charts/OrderChart';
import {EarningStatisticsChart} from '../../../components/Dashboard/Charts/EarningStatisticsChart';
import UserOverviewChart from '../../../components/Dashboard/Charts/UserOverviewChart';
import {TopSection} from '../../../components/Dashboard/TopSection';
import {useDashboardUserName, useOrderShopId} from '../../../hooks/useSpecialData';
import {useUserRole} from '../../../hooks/useUserData';
import {useNavigate} from "react-router-dom";
import {
  ChartNoAxesCombined,
  CheckCircle,
  Clock,
  Package,
  PackageCheck,
  PackageOpen,
  PackageX,
  ShoppingCart,
  Store,
  Truck,
  Users,
  XCircle,
} from 'lucide-react';
import {apiPost} from '../../../api/apiManager';

const BASE_URL = import.meta.env.VITE_BASE_URL;

export default function Dashboard() {
  const userName = useDashboardUserName();
  const userRole = useUserRole();
  const shopId = useOrderShopId();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoadingShopId, setIsLoadingShopId] = useState(true);
  const [orderChartData, setOrderChartData] = useState([]);
  const [earningChartData, setEarningChartData] = useState([]);
  const [orderTimeRange, setOrderTimeRange] = useState("year");
  const [earningTimeRange, setEarningTimeRange] = useState("year");
  const [topSectionData, setTopSectionData] = useState(null);
  const navigate = useNavigate();

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  useEffect(() => {
    if (shopId !== null) {
      setIsLoadingShopId(false);
    }
  }, [shopId]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (shopId !== null) {
        try {
          const response = await apiPost({
            path: '/dashboard/count',
            requestBody: { shop_id: shopId },
          });
          setDashboardData(response.data.data.count);
        } catch (error) {
          console.error('Error fetching dashboard data:', error);
        }
      }
    };

    fetchDashboardData();
  }, [shopId]);

  useEffect(() => {
    const fetchOrderChartData = async () => {
      if (shopId !== null) {
        try {
          const response = await apiPost({
            path: '/dashboard/chart/orders',
            requestBody: { type: orderTimeRange.toUpperCase(), shop_id: shopId },
          });
          const chartData = Object.keys(response.data.data).map(key => ({
            name: key,
            Order: parseInt(response.data.data[key].total_order_count),
            CompleteOrder: parseInt(response.data.data[key].completed_order_count),
          }));
          setOrderChartData(chartData);
        } catch (error) {
          console.error('Error fetching order chart data:', error);
        }
      }
    };

    fetchOrderChartData();
  }, [shopId, orderTimeRange]);

  useEffect(() => {
    const fetchEarningChartData = async () => {
      if (shopId !== null) {
        try {
          const response = await apiPost({
            path: '/dashboard/chart/earnings',
            requestBody: { type: earningTimeRange.toUpperCase(), shop_id: shopId },
          });
          const chartData = Object.keys(response.data.data).map(key => ({
            name: key,
            Total: parseFloat(response.data.data[key].total_order_earn_price) || 0,
            Refunds: parseFloat(response.data.data[key].total_refund_price) || 0,
          }));
          setEarningChartData(chartData);
        } catch (error) {
          console.error('Error fetching earning chart data:', error);
        }
      }
    };

    fetchEarningChartData();
  }, [shopId, earningTimeRange]);

  useEffect(() => {
    const fetchTopSectionData = async () => {
      if (shopId !== null) {
        try {
          const response = await apiPost({
            path: '/dashboard/statistics',
            requestBody: { shop_id: shopId },
          });
          setTopSectionData(response.data.data);
        } catch (error) {
          console.error('Error fetching top section data:', error);
        }
      }
    };

    fetchTopSectionData();
  }, [shopId]);

  // useEffect(() => {
  //       console.log('getPaymentDetails call');
  //       const gatewayUrl = localStorage.getItem("gatewayUrl");
  //       const paymentMethod = localStorage.getItem("paymentMethod"); // also retrieve this
  //       const status = localStorage.getItem("response");
      
  //       if (paymentMethod === 'card') {
  //         console.log('getPaymentDetails call paymentID',gatewayUrl);
          
  //         console.log('getPaymentDetails call',paymentMethod);
  //         navigate("/settings/my-subscription"); 
          
          
  //         console.log('getPaymentDetails call done');
  //         const getPaymentDetails = async () => {
  //           try {
  //             console.log("paymentID", id);
              
  //             if (status === 200 || status === 201 ) {
    //               showAlterToast({
  //                 icon: "success",
  //                 title: "Card Payment Successful!",
  //               });
  //             } else {
    //               showAlterToast({
  //                 icon: "error",
  //                 title: "Card Payment Failed",
  //               });
  //             }
  //             localStorage.removeItem("paymentMethod");
  //             localStorage.removeItem("gatewayUrl");
  //             localStorage.removeItem("response");
  //             navigate("/settings/my-subscription"); 
           
      
  //           } catch (error) {
  //             console.error("Failed to fetch payment details", error);
  //           }
  //         };
      
  //         getPaymentDetails();
  //       };
  //     }, []);

  if (isLoadingShopId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!dashboardData || !topSectionData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  const {
    orders,
    products,
    vendors,
    users,
  } = dashboardData;

  const {
    topCustomers,
    mostPopularProducts,
    topSellingProducts,
  } = topSectionData;

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', pt: 2, paddingX: { xs: 2 }}}>
      <Typography variant="h4" sx={{ mb: 1 }}>
        Welcome {userName || "User"}
      </Typography>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Monitor your business analytics and statistics.  
      </Typography>

      <Card sx={{ mt: 2, px: { xs: 2, sm: 3 }, py: 3 }}>
        <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', mb: 3 , gap: 1 }}>
          <ChartNoAxesCombined sx={{ mr: 1 }} />
          Business Analytics
        </Typography>
        <Grid container spacing={3} justifyContent="center">
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Total Orders" value={orders.totalOrderCount} icon={ShoppingCart} />
          </Grid>
          {userRole !== 'Vendor' && (
            <Grid item xs={12} sm={6} md={3}>
              <StatCard title="Total Stores" value={vendors.totalVendors} icon={Store} />
            </Grid>
          )}
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Total Products" value={products.totalProducts} icon={Package} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Total Customers" value={users.totalUsers} icon={Users} />
          </Grid>
        </Grid>

        <Grid container spacing={3} justifyContent="center" sx={{ mt: 0 }}>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Confirmed" count={orders.confirmedCount} icon={CheckCircle} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Delivery Not Complete" count={orders.deliveryNotCompleteCount} icon={Truck} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Pending" count={orders.pendingCount} icon={Clock} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Cash Handed Over" count={orders.handOverCount} icon={CheckCircle} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Processing" count={orders.packagingCount} icon={PackageOpen} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Dispatched" count={orders.outOfDeliveryCount} icon={Truck} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Delivered" count={orders.deliveredCount} icon={PackageCheck} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Cancelled" count={orders.canceledCount} icon={XCircle} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Returned" count={orders.returnCount} icon={PackageX} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <OrderStatusCard title="Failed to Deliver" count={orders.failedToDeliverCount} icon={XCircle} />
          </Grid>
        </Grid>
      </Card>

      <Grid container spacing={3} sx={{ py: 3 }}>
        <Grid item xs={12} md={userRole === 'Admin' ? 8 : 12}>
          <ChartSection title="Order Statistics" timeRange={orderTimeRange} setTimeRange={setOrderTimeRange}>
            <OrderChart data={orderChartData} />
          </ChartSection>
        </Grid>

        {userRole === 'Admin' && (
          <Grid item xs={12} md={4}>
            <UserOverviewChart totalVendors={vendors.totalVendors} totalUsers={users.totalUsers} />
          </Grid>
        )}
      </Grid>

      <Grid container spacing={3} >
        <Grid item xs={12}>
          <ChartSection title="Earning Statistics" timeRange={earningTimeRange} setTimeRange={setEarningTimeRange}>
            <EarningStatisticsChart data={earningChartData} />
          </ChartSection>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ py: 3 }}>
        <Grid item xs={12} md={4}>
          <TopSection title="Top Customer" items={topCustomers.map(customer => ({
            title: customer.name,
            subtitle: customer.email,
            imageSrc: `${BASE_URL}/media/${customer.image}?type=profile`,
            amount: `${formatPrice(customer.total_purchase_amount)}` 
          }))} />
        </Grid>
        <Grid item xs={12} md={4}>
          <TopSection title="Most Popular Product" items={mostPopularProducts.map(product => ({
            title: product.product_name,
            subtitle: product.store_name,
            imageSrc: `${BASE_URL}/media/${product.product_image}?type=brand`,
            amount: `${product.order_count} Orders`
          }))} />
        </Grid>
        <Grid item xs={12} md={4}>
          <TopSection title="Top Selling Product" items={topSellingProducts.map(product => ({
            title: product.product_name,
            subtitle: product.store_name,
            imageSrc: `${BASE_URL}/media/${product.shop_image}?type=brand`,
            amount: `${product.total_sold} Sold`
          }))} />
        </Grid>
      </Grid>
    </Container>
  );
}
