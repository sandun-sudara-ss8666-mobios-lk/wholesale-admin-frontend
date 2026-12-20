import React from "react";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  IconButton,
  Chip,
} from "@mui/material";
import { FavoriteBorder } from "@mui/icons-material";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import {templateProps} from "../ProductCard.type.js";

const ProductCardDefault = ({ product }) => (
  <Card
    sx={{
      maxWidth: { xs: "100%", sm: 250 },
      maxHeight: 350,
      m: { xs: 0, sm: 1 },
      position: "relative",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      transition: "all 0.3s ease-in-out",
      "&:hover": {
        boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
        transform: "translateY(-2px)",
      },
    }}
  >
    <Box sx={{ position: "relative" }}>
      <Chip
        label={product.discount}
        color="error"
        size="small"
        sx={{
          position: "absolute",
          top: 8,
          left: 8,
          zIndex: 1,
          fontSize: "0.7rem",
        }}
      />
      {product.isNew && (
        <Chip
          label="New"
          color="success"
          size="small"
          sx={{
            position: "absolute",
            top: 8,
            left: 8,
            zIndex: 1,
            fontSize: "0.7rem",
            mt: 4,
          }}
        />
      )}
      <IconButton
        sx={{
          position: "absolute",
          bottom: 50,
          right: 8,
          zIndex: 1,
          backgroundColor: "rgba(255,255,255,0.9)",
          width: 32,
          height: 32,
          "&:hover": {
            backgroundColor: "white",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          },
        }}
      >
        <FavoriteBorder sx={{ fontSize: 18, color: "#666" }} />
      </IconButton>
      <IconButton
        sx={{
          position: "absolute",
          bottom: 8,
          right: 8,
          zIndex: 1,
          backgroundColor: "rgba(255,255,255,0.9)",
          width: 32,
          height: 32,
          "&:hover": {
            backgroundColor: "white",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          },
        }}
      >
        <ShoppingCartOutlinedIcon sx={{ fontSize: 18, color: "#666" }} />
      </IconButton>
      <CardMedia
        component="img"
        height="180"
        image={product.image}
        alt={product.name}
        sx={{ objectFit: "contain" }}
      />
    </Box>
    <CardContent sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {product.name}
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          mb: 1,
          lineHeight: 1.3,
          fontSize: "0.75rem",
          overflow: "hidden",
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
        }}
      >
        {product.description}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="body1" color="primary" fontWeight="bold">
          {product.price}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ textDecoration: "line-through" }}
        >
          {product.originalPrice}
        </Typography>
      </Box>
      <Typography variant="caption" color="text.secondary">
        Min. Order: 1
      </Typography>
    </CardContent>
  </Card>
);

ProductCardDefault.propTypes = templateProps;

export default ProductCardDefault;
