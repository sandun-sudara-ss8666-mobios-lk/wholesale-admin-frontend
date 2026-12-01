import {
  Container,
  Box,
  Avatar,
  Typography,
  Tabs,
  Tab,
  CircularProgress,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EnterpreneurIcon from "../../../assets/icons/enterpreneur.png";
import ShopOverview from "../../../components/Vendor/VendorDetails/ShopOverview";
import OrdersContent from "../../../components/Vendor/VendorDetails/OrdersContent";
import ProductsContent from "../../../components/Vendor/VendorDetails/ProductsContent";
import SettingsContent from "../../../components/Vendor/VendorDetails/SettingsContent";
import VenderUsersContent from "../../../components/Vendor/VendorDetails/VenderUsers";
import TransactionContent from "../../../components/Vendor/VendorDetails/TransactionContent";
// import ReviewContent from "../../../components/Vendor/VendorDetails/ReviewContent";
import BannersOverview from "../../../components/Vendor/VendorDetails/BannersOverview";
import InboxContent from "../../../components/Vendor/VendorDetails/InboxContent";
import SubscriptionContent from "../../../components/Vendor/VendorDetails/SubscriptionContent";
import BundleContent from "../../../components/Vendor/VendorDetails/BundleContent";
import { apiPost } from "../../../api/apiManager";

function VendorDetailsView() {
  const [activeTab, setActiveTab] = useState(0);
  const [vendorInfo, setVendorInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { vendorId, tab } = useParams();

  useEffect(() => {
    const fetchVendorInfo = async () => {
      try {
        const response = await apiPost({
          path: "/vendor/view",
          requestBody: { id: vendorId },
        });

        if (response.data.status === 201) {
          setVendorInfo(response.data.data);
        } else {
          console.error(
            response.data.message || "Failed to fetch vendor information."
          );
        }
      } catch (err) {
        console.error("API Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVendorInfo();
  }, [vendorId]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    const tabs = [
      "shop-overview",
      "banners",
      "orders",
      "products",
      "Inbox",
      "Subscription",
      "settings",
      "transaction",
      "review",
      "users",
    ];
    navigate(`/vendors/vendors-list/${vendorId}/details/${tabs[newValue]}`);
  };

  useEffect(() => {
    const tabs = [
      "shop-overview",
      "banners",
      "orders",
      "products",
      "Inbox",
      "Subscription",
      "settings",
      "transaction",
      "review",
      "users",
    ];
    setActiveTab(tabs.indexOf(tab));
  }, [tab]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
        }}
      >
        <Typography>
          <CircularProgress />
        </Typography>
      </Box>
    );
  }

  return (
    <Container
      maxWidth={false}
      sx={{
        width: "100%",
        minWidth: 0,
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
      }}
    >
      {/* Top Section with Icon and Title */}
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: 2 }}
      >
        <Avatar sx={{ width: 50, height: 50, backgroundColor: "transparent" }}>
          <img src={EnterpreneurIcon} alt="Vendor List" />
        </Avatar>
        <Typography variant="h5" color="textPrimary">
          Vendor Details
        </Typography>
      </Box>
      {/* Tabs Section */}
      <Box>
        <Tabs
          value={activeTab}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          sx={{
            marginBottom: 3,
            "&:focus": {
              outline: "none",
            },
          }}
        >
          {[
            "Shop Overview",
            "Banners",
            "Orders",
            "Products",
            "Inbox",
            "Subscription",
            "Bundles",
            "Transaction",
            "Settings",
            "Users",
          ].map((label) => (
            <Tab
              key={label}
              label={label}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                "&:focus": { outline: "none" },
              }}
            />
          ))}
        </Tabs>
        {/* Content Section */}
        <Box>
          {activeTab === 0 && <ShopOverview vendorInfo={vendorInfo} />}
          {activeTab === 1 && <BannersOverview vendorInfo={vendorInfo} />}
          {activeTab === 2 && <OrdersContent vendorInfo={vendorInfo} />}
          {activeTab === 3 && <ProductsContent vendorInfo={vendorInfo} />}
          {activeTab === 4 && <InboxContent vendorInfo={vendorInfo} />}
          {activeTab === 5 && <SubscriptionContent vendorInfo={vendorInfo} />}
          {activeTab === 6 && <BundleContent vendorInfo={vendorInfo} />}
          {activeTab === 7 && <TransactionContent vendorInfo={vendorInfo} />}
          {activeTab === 8 && <SettingsContent vendorInfo={vendorInfo} />}
          {activeTab === 9 && <VenderUsersContent vendorInfo={vendorInfo} />}
          {/* {activeTab === 9 && <ReviewContent vendorInfo={vendorInfo} />} */}
        </Box>
      </Box>
    </Container>
  );
}

export default VendorDetailsView;
