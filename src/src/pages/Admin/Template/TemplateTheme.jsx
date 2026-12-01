import { useLocation, useParams } from "react-router-dom";
import {
  Container,
  Card,
  CardMedia,
  Box,
  Grid,
  Typography,
} from "@mui/material";
import { createIcon } from "../../../utils/IconHelper";
import { templateImageMap } from "./TemplateImageMap";
import { useNavigate } from "react-router-dom";

import React from "react";

function TemplateTheme() {
  const navigate = useNavigate();
  const { templateId } = useParams();
  const location = useLocation();
  const selectedTheme = location.state?.selectedTheme;
  const tempId = location.state?.tempId;
  const tempColor = location.state?.color;

  // Create the icon component and store it in a variable
  const SelectIcon = createIcon("grommet-icons:select", { fontSize: 28 });

  const currentImages = templateImageMap[templateId] || {};

  // const handleTemplateClick = (templateId, tempId, selectedTheme, color) => {
  //   navigate(`/template-theme/${templateId}`, {
  //     state: {
  //       templateId: templateId,
  //       tempId: tempId,
  //       selectedTheme: selectedTheme,
  //       color:color
  //     },
  //   });
  // };


  const handleTemplateSelect = (template) => {
    console.log("Selected taemplate: ",template);

    switch(template.name){
      case "Login":
        navigate('/template-theme/${templateId}/edit-login',{
          state: {
            templateId: templateId,
            tempId: tempId,
            selectedTheme: selectedTheme,
            color: tempColor,
            templateType: "Login"
          }
        });
    }
  };

  return (
    <Box
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        padding: 0,
        paddingX: { xs: 2 },
      }}
    >
      {/* Header */}
      {/* Header Section */}
      <Grid container spacing={2} sx={{ pt: 3, pb: 3 }}>
        <Grid item xs={12}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <SelectIcon />
            <Typography variant="h5">
              Template {tempId}/
              <Typography
                component="span"
                variant="h5"
                sx={{ color: tempColor }}
              >
                {" "}
                {selectedTheme}
              </Typography>
            </Typography>
          </Box>
        </Grid>
      </Grid>
      {/* Main Grid Layout */}
      <Grid container spacing={3}>
        {/* Left Column - Login and Signup */}
        <Grid item xs={12} md={4}>
          {/* Login Section */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 500 }}>
              Login
            </Typography>
            <Box
              sx={{
                borderRadius: 1,
                backgroundColor: "white",
                cursor: "pointer",
                "&:hover": {
                  borderColor: "#29b6f6",
                },
              }}
              onClick={() => handleTemplateSelect({ name: "Login" })}
            >
              <img
                src={currentImages.login}
                alt="Login template"
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                }}
              />
            </Box>
          </Box>

          {/* Signup Section */}
          <Box>
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 500 }}>
              Signup
            </Typography>
            <Box
              sx={{
                borderRadius: 1,
                backgroundColor: "white",
                cursor: "pointer",
                "&:hover": {
                  borderColor: "#29b6f6",
                },
              }}
              onClick={() => handleTemplateSelect({ name: "Signup" })}
            >
              <img
                src={currentImages.signup}
                alt="Signup template"
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                }}
              />
            </Box>
          </Box>
        </Grid>

        {/* Middle Column - Home Page */}
        <Grid item xs={12} md={4}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 500 }}>
            Home Page
          </Typography>
          <Box
            sx={{
              borderRadius: 1,
              backgroundColor: "white",
              cursor: "pointer",
              "&:hover": {
                borderColor: "#29b6f6",
              },
            }}
            onClick={() => handleTemplateSelect({ name: "Home Page" })}
          >
            <img
              src={currentImages.home}
              alt="Home Page template"
              style={{
                width: "100%",
                height: "auto",
                display: "block",
              }}
            />
          </Box>
        </Grid>

        {/* Right Column - Cart */}
        <Grid item xs={12} md={4}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 500 }}>
            Cart
          </Typography>
          <Box
            sx={{
              borderRadius: 1,
              backgroundColor: "white",
              cursor: "pointer",
              "&:hover": {
                borderColor: "#29b6f6",
              },
            }}
            onClick={() => handleTemplateSelect({ name: "Cart" })}
          >
            <img
              src={currentImages.cart}
              alt="Cart template"
              style={{
                width: "100%",
                height: "auto",
                display: "block",
              }}
            />
          </Box>
        </Grid>
      </Grid>

      {/* Bottom right dimension indicator */}
      <Box
        sx={{
          position: "fixed",
          bottom: 20,
          right: 20,
          backgroundColor: "#2196f3",
          color: "white",
          px: 2,
          py: 1,
          borderRadius: 1,
          fontSize: "16px",
          fontWeight: 600,
        }}
      >
        362 × 286.33
      </Box>
    </Box>
  );
}

export default TemplateTheme;
