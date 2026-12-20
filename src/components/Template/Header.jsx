import React from "react";
import {Box, Button} from "@mui/material";
import {Menu} from "@mui/icons-material";
import {useSelector} from "react-redux";
import TopBar from "./HomePage/component/TopBar.jsx";

function Header() {
  // Get header data from Redux store
    const headerData = useSelector((state) => state.basic.headerData);

  // Use Redux data if available, otherwise fall back to default
  const navItems = headerData?.navItems
    ? Object.values(headerData.navItems)
    : ["Home", "Shop", "Categories", "About", "Contact", "Blog", "Deals"];

  // Process navItems to handle both string and object formats
  const processedNavItems = navItems.map((item) => {
    if (typeof item === "object" && item !== null) {
      return item.name || item.label || item.title || "Menu Item";
    }
    return item;
  });

  return (
    <Box>
      {/* Top Bar */}
        <TopBar headerData={headerData}/>

      {/* Navigation Bar */}
      <Box
        sx={{
          borderBottom: "none",
          boxShadow: "none",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: "100%",
            px: { xs: 2, sm: 3 },
            py: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: { xs: 1.5, md: 2 },
            minHeight: "56px",
          }}
        >
          {/* All Categories Button */}
          <Button
            variant="contained"
            startIcon={<Menu />}
            sx={{
              backgroundColor: "#D9D9D9",
              color: "black",
              px: 3,
              py: 0,
              textTransform: "none",
              fontWeight: "normal",
              boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.2)",
              "&:hover": {
                backgroundColor: "#555",
                boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.3)",
              },
            }}
          >
            All Categories
          </Button>

          {/* Navigation Items */}
          <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: { xs: 0.5, sm: 1.5, md: 3 } }}>
            {processedNavItems.map((item, index) => (
              <Button
                key={`nav-item-${index}`}
                color="inherit"
                sx={{
                  textTransform: "none",
                  fontWeight: "normal",
                  color: "#333",
                  "&:hover": {
                    color: "#d32f2f",
                    backgroundColor: "transparent",
                  },
                }}
              >
                {item}
              </Button>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default Header;
