import {AppBar, Box, Button, IconButton, InputAdornment, TextField, Toolbar, Typography,} from "@mui/material";
import PropTypes from "prop-types";
import {Search, ShoppingCart} from "@mui/icons-material";
import {useSelector} from "react-redux";
import {getLogoImageSrc, getLogoRadiusStyle} from "../../../../utils/logoSettings.js";

function TopBar({headerData}) {
  const logoSettings = useSelector((state) => state.basic.logoSettings);
  const logoSrc = getLogoImageSrc(logoSettings, headerData?.logo || "/Logo2.png");
  const logoRadius = getLogoRadiusStyle(logoSettings);
  const logoText = headerData?.logoText || "Shop Buddy";
  const loginText = headerData?.loginText || "Login";
    const elementsOrder = headerData?.elementsOrder || [
        {id: "logo", type: "logo", label: "Logo & Text", visible: true},
        {id: "search", type: "search", label: "Search Bar", visible: true},
        {id: "cart", type: "cart", label: "Cart", visible: true},
        {id: "login", type: "login", label: "Login Button", visible: true},
    ];


    // Helper to render each element by type
    const renderElement = (element) => {
        if (!element.visible) return null;
        switch (element.type) {
            case "logo":
                return (
                    <Box key="logo" sx={{display: "flex", alignItems: "center", mr: {xs: 0, sm: 2}, minWidth: 0}}>
                        <img
                            src={logoSrc}
                            alt="Logo"
                            style={{
                                height: 40,
                                marginRight: 8,
                                borderRadius: logoRadius,
                                objectFit: "contain",
                            }}
                        />
                        <Typography variant="h6" sx={{fontWeight: "bold", color: "#333"}}>
                            {logoText}
                        </Typography>
                    </Box>
                );
            case "search":
                return (
                    <TextField
                        key="search"
                        variant="outlined"
                        size="small"
                        placeholder="Search products..."
                        sx={{
                            flexGrow: 1,
                            maxWidth: {xs: "100%", sm: 400},
                            mr: {xs: 0, sm: 2},
                            width: "100%",
                            order: {xs: 3, sm: 0},
                            flexBasis: {xs: "100%", sm: "auto"},
                        }}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Search/>
                                </InputAdornment>
                            ),
                        }}
                    />
                );
            case "cart":
                return (
                    <IconButton key="cart" color="inherit">
            <ShoppingCart />
          </IconButton>
                );
            case "login":
                return (
          <Button
              key="login"
            variant="contained"
            color="error"
            size="small"
            sx={{
              ml: 1,
              px: 3,
              py: 1,
              fontWeight: "bold",
              textTransform: "none",
              fontSize: "0.875rem",
            }}
          >
            {loginText}
          </Button>
                );
            default:
                return null;
        }
    };

    return (
        <AppBar
            position="static"
            color="default"
            elevation={1}
            sx={{
                width: "100%",
                boxSizing: "border-box",
            }}
        >
            <Toolbar
                sx={{
                    width: "100%",
                    maxWidth: "100%",
                    px: {xs: 2, sm: 3},
                    py: {xs: 1, sm: 0},
                    gap: {xs: 1, sm: 0},
                    flexWrap: {xs: "wrap", sm: "nowrap"},
                    justifyContent: "space-between",
                }}
            >
                {elementsOrder.filter((el) => el.visible).map(renderElement)}
      </Toolbar>
    </AppBar>
  );
}

TopBar.propTypes = {
  headerData: PropTypes.shape({
    logo: PropTypes.any,
    logoText: PropTypes.string,
    loginText: PropTypes.string,
    elementsOrder: PropTypes.arrayOf(PropTypes.object),
  }),
};

export default TopBar;
