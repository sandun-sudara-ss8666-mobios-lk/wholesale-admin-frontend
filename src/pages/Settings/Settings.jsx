import { useMemo } from "react";
import { useTheme } from "@mui/material/styles";
import PropTypes from "prop-types";
import { Container, Box, Typography, Tabs, Tab, useMediaQuery } from "@mui/material";
// import UserIcon from "../../assets/icons/user.png";
import SettingsIcon from "@mui/icons-material/Settings";
import BasicInformation from "../../components/Settings/BasicInformation";
import Password from "../../components/Settings/Password";
import ShopInformation from "../../components/Settings/ShopInformation";
import BankInformation from "../../components/Settings/BankInformation";
import FacebookSettings from "../../components/Settings/FacebookSettings";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import StoreIcon from "@mui/icons-material/Store";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import FacebookIcon from "@mui/icons-material/Facebook";
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Crown } from "lucide-react";
import MySubscription from "../../components/Settings/MySubscription";
import { isMainVendorOwner } from "../../utils/metaConnection";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: { xs: 1.5, sm: 3 } }}>{children}</Box>}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
};

function a11yProps(index) {
  return {
    id: `vertical-tab-${index}`,
    "aria-controls": `vertical-tabpanel-${index}`,
  };
}

function Settings() {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const location = useLocation();
  const userData = useSelector((state) => state.auth?.userData);
  const canManageFacebook = isMainVendorOwner(userData);

  const tabs = useMemo(() => {
    const baseTabs = [
      {
        key: "basic-information",
        label: "Basic Information",
        icon: <PersonIcon />,
        panel: <BasicInformation />,
      },
      {
        key: "password",
        label: "Password",
        icon: <LockIcon />,
        panel: <Password />,
      },
      {
        key: "shop-information",
        label: "Shop Information",
        icon: <StoreIcon />,
        panel: <ShopInformation />,
      },
      {
        key: "bank-information",
        label: "Bank Information",
        icon: <AccountBalanceIcon />,
        panel: <BankInformation />,
      },
      {
        key: "my-subscription",
        label: "My Subscription",
        icon: <Crown />,
        panel: <MySubscription />,
      },
    ];

    if (canManageFacebook) {
      baseTabs.push({
        key: "facebook",
        label: "Facebook",
        icon: <FacebookIcon />,
        panel: <FacebookSettings />,
      });
    }

    return baseTabs;
  }, [canManageFacebook]);

  const activeTab = useMemo(() => {
    const path = location.pathname;
    const matched = tabs.find((tab) => path.includes(tab.key));
    return matched ? matched.key : "basic-information";
  }, [location.pathname, tabs]);

  if (!canManageFacebook && location.pathname.includes("facebook")) {
    return <Navigate to="/403" replace />;
  }

  const handleChange = (event, newValue) => {
    navigate(`/settings/${newValue}`);
  };

  return (
    <Container
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
        gap: 2,
      }}
    >
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: 2 }}
      >
        <SettingsIcon sx={{ fontSize: 24 }} />

        <Typography variant="h5" color="textPrimary">
          Settings
        </Typography>
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
          mt: 3,
        }}
      >
        <Tabs
          orientation={isSmallScreen ? "horizontal" : "vertical"}
          variant={isSmallScreen ? "scrollable" : "standard"}
          scrollButtons="auto"
          value={activeTab}
          onChange={handleChange}
          aria-label="Profile Information Tabs"
          sx={{
            minWidth: { xs: "100%", md: 240 },
            maxWidth: "100%",
            "& .MuiTab-root": {
              border: "none",
              "&.Mui-selected": {
                border: "none",
                backgroundColor: "transparent",
              },
              "&:focus": {
                outline: "none",
              },
            },
          }}
        >
          {tabs.map((tab, idx) => (
            <Tab
              key={tab.key}
              value={tab.key}
              icon={tab.icon}
              label={tab.label}
              {...a11yProps(tab.key)}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "left",
                gap: 1,
                bgcolor: theme.palette.background.paper,
                borderRadius: 1,
                color: theme.palette.text.primary,
                mt: idx === 0 ? 0 : { xs: 0, md: 1 },
                mr: { xs: 1, md: 0 },
                fontSize: theme.typography.body1.fontSize,
                fontWeight: theme.typography.h6.fontWeight,
              }}
            />
          ))}
        </Tabs>
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            bgcolor: "background.paper",
            p: { xs: 1.5, sm: 2 },
            borderRadius: 2,
            boxShadow: 1,
          }}
        >
          {tabs.map((tab) => (
            <TabPanel key={tab.key} value={activeTab} index={tab.key}>
              {tab.panel}
            </TabPanel>
          ))}
        </Box>
      </Box>
    </Container>
  );
}

export default Settings;
