import { useState } from "react";
import { useTheme } from "@mui/material/styles";
import PropTypes from "prop-types";
import { Container, Box, Typography, Tabs, Tab, useMediaQuery } from "@mui/material";
// import UserIcon from "../../assets/icons/user.png";
import SettingsIcon from "@mui/icons-material/Settings";
import BasicInformation from "../../components/Settings/BasicInformation";
import Password from "../../components/Settings/Password";
import ShopInformation from "../../components/Settings/ShopInformation";
import BankInformation from "../../components/Settings/BankInformation";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import StoreIcon from "@mui/icons-material/Store";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import { useNavigate, useLocation } from "react-router-dom";
import { Crown } from "lucide-react";
import MySubscription from "../../components/Settings/MySubscription";
import MyBundle from "../../components/Settings/MyBundle";
import SubscriptionsIcon from "@mui/icons-material/Subscriptions";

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
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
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
  const [value, setValue] = useState(() => {
    const path = location.pathname;
    if (path.includes("basic-information")) return 0;
    if (path.includes("password")) return 1;
    if (path.includes("shop-information")) return 2;
    if (path.includes("bank-information")) return 3;
    if (path.includes("my-subscription")) return 4;
    if (path.includes("my-bundle")) return 5;
    return 0;
  });

  const handleChange = (event, newValue) => {
    setValue(newValue);
    switch (newValue) {
      case 0:
        navigate("/settings/basic-information");
        break;
      case 1:
        navigate("/settings/password");
        break;
      case 2:
        navigate("/settings/shop-information");
        break;
      case 3:
        navigate("/settings/bank-information");
        break;
      case 4:
        navigate("/settings/my-subscription");
        break;
      case 5:
        navigate("/settings/my-bundle");
        break;
      default:
        navigate("/settings/basic-information");
    }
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
        {/* <img alt="Category Icon" src={SettingsIcon} style={{ width: 24 }} /> */}

        <SettingsIcon sx={{ fontSize: 24 }} />

        <Typography variant="h5" color="textPrimary">
          {/* Profile Information */}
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
          value={value}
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
            // "& .MuiTabs-indicator": {
            //   display: "none",
            // },
          }}
        >
          <Tab
            icon={<PersonIcon />}
            label="Basic Information"
            {...a11yProps(0)}
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "left",
              gap: 1,
              bgcolor: theme.palette.background.paper,
              borderRadius: 1,
              color: theme.palette.text.primary,
              mr: { xs: 1, md: 0 },
              fontSize: theme.typography.body1.fontSize,
              fontWeight: theme.typography.h6.fontWeight,
            }}
          />
          <Tab
            icon={<LockIcon />}
            label="Password"
            {...a11yProps(1)}
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "left",
              gap: 1,
              bgcolor: theme.palette.background.paper,
              borderRadius: 1,
              color: theme.palette.text.primary,
              mt: { xs: 0, md: 1 },
              mr: { xs: 1, md: 0 },
              fontSize: theme.typography.body1.fontSize,
              fontWeight: theme.typography.h6.fontWeight,
            }}
          />
          <Tab
            icon={<StoreIcon />}
            label="Shop Information"
            {...a11yProps(2)}
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "left",
              gap: 1,
              bgcolor: theme.palette.background.paper,
              borderRadius: 1,
              color: theme.palette.text.primary,
              mt: { xs: 0, md: 1 },
              mr: { xs: 1, md: 0 },
              fontSize: theme.typography.body1.fontSize,
              fontWeight: theme.typography.h6.fontWeight,
            }}
          />
          <Tab
            icon={<AccountBalanceIcon />}
            label="Bank Information"
            {...a11yProps(3)}
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "left",
              gap: 1,
              bgcolor: theme.palette.background.paper,
              borderRadius: 1,
              color: theme.palette.text.primary,
              mt: { xs: 0, md: 1 },
              mr: { xs: 1, md: 0 },
              fontSize: theme.typography.body1.fontSize,
              fontWeight: theme.typography.h6.fontWeight,
            }}
          />
          <Tab
            icon={<Crown />}
            label="My Subscription"
            {...a11yProps(4)}
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "left",
              gap: 1,
              bgcolor: theme.palette.background.paper,
              borderRadius: 1,
              color: theme.palette.text.primary,
              mt: { xs: 0, md: 1 },
              fontSize: theme.typography.body1.fontSize,
              fontWeight: theme.typography.h6.fontWeight,
            }}
          />
          {/*<Tab*/}
          {/*  icon={<SubscriptionsIcon />}*/}
          {/*  label="My Bundles"*/}
          {/*  {...a11yProps(5)}*/}
          {/*  sx={{*/}
          {/*    display: "flex",*/}
          {/*    flexDirection: "row",*/}
          {/*    alignItems: "center",*/}
          {/*    justifyContent: "left",*/}
          {/*    gap: 1,*/}
          {/*    bgcolor: theme.palette.background.paper,*/}
          {/*    borderRadius: 1,*/}
          {/*    color: theme.palette.text.primary,*/}
          {/*    mt: 1,*/}
          {/*    fontSize: theme.typography.body1.fontSize,*/}
          {/*    fontWeight: theme.typography.h6.fontWeight,*/}
          {/*  }}*/}
          {/*/>*/}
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
          {/* Tab Panels */}
          <TabPanel value={value} index={0}>
            <BasicInformation />
          </TabPanel>
          <TabPanel value={value} index={1}>
            <Password />
          </TabPanel>
          <TabPanel value={value} index={2}>
            <ShopInformation />
          </TabPanel>
          <TabPanel value={value} index={3}>
            <BankInformation />
          </TabPanel>
          <TabPanel value={value} index={4}>
            <MySubscription />
          </TabPanel>
          {/*<TabPanel value={value} index={5}>*/}
          {/*  <MyBundle />*/}
          {/*</TabPanel>*/}
        </Box>
      </Box>
    </Container>
  );
}

export default Settings;
