import { useState, useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Grid,
  Paper,
  Chip,
  Tabs,
  Tab,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { apiPost } from '../../../api/apiManager';
import ImageService from '../../../service/ImageService';

const ProductPreviewModal = ({ open, onClose, product }) => {
  const [selectedImage, setSelectedImage] = useState(product.thumbnail);
  const [selectedTab, setSelectedTab] = useState(0);
  const [attributeNames, setAttributeNames] = useState({});

  const thumbnailImages = [
    ...(product.productImages || []),
    ...(product.combinations?.map((combo) => combo.image) || []),
  ];

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const attributeIdsString = useMemo(() => {
    return product.attributeValues
      .map(attr => attr.attributeId)
      .sort()
      .join(',');
  }, [product.attributeValues]);

  useEffect(() => {
    const fetchAttributeNames = async () => {
      if (product.attributeValues.length === 0) {
        setAttributeNames({});
        return;
      }
      const attributeIds = product.attributeValues.map(attr => attr.attributeId);
      const attributePromises = attributeIds.map(id =>
        apiPost({ path: '/attribute/get', requestBody: { id } })
      );

      try {
        const attributeResponses = await Promise.all(attributePromises);
        const attributeNamesMap = {};
        attributeResponses.forEach(response => {
          if (response.data?.data?.name) {
            attributeNamesMap[response.data.data.id] = response.data.data.name;
          } else {
            console.error("Unexpected API response:", response);
          }
        });
        setAttributeNames(prev =>
          JSON.stringify(prev) === JSON.stringify(attributeNamesMap)
            ? prev
            : attributeNamesMap
        );
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };

    fetchAttributeNames();
  }, [attributeIdsString]);

  const calculateFinalPrice = () => {
    const unitPrice = parseFloat(String(product.unitPrice || "").replaceAll(",", "")) || 0;
    const discountAmount = parseFloat(product.DiscountAmount) || 0;

    if (product.DiscountType === "FLAT") {
      return unitPrice - discountAmount;
    } else if (product.DiscountType === "PERCENT") {
      return unitPrice - (unitPrice * (discountAmount / 100));
    }
    return unitPrice;
  };

  const finalPrice = calculateFinalPrice();
  const unitPrice = parseFloat(String(product.unitPrice || "").replaceAll(",", "")) || 0;
  const hasDropshipPrice =
    product.dropshipPrice !== undefined &&
    product.dropshipPrice !== null &&
    String(product.dropshipPrice).trim() !== "";
  const dropshipPrice = parseFloat(String(product.dropshipPrice || "").replaceAll(",", "")) || 0;

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "calc(100vw - 24px)", md: 1000 },
          maxWidth: "calc(100vw - 24px)",
          maxHeight: "calc(100vh - 24px)",
          overflowY: "auto",
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 24,
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <IconButton
          sx={{ position: "absolute", top: 8, right: 8, zIndex: 1 }}
          onClick={onClose}
        >
          <CloseIcon />
        </IconButton>
        <Grid container spacing={2}>
          {/* Left: Image Section */}
          <Grid item xs={12} md={4}>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column-reverse", sm: "row" },
                gap: { xs: 1.5, sm: 0 },
              }}
            >
              {/* Scrollable Thumbnails */}
              {thumbnailImages.length > 0 ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "row", sm: "column" },
                    gap: 1,
                    mr: { xs: 0, sm: 2 },
                    height: { xs: "auto", sm: 300 },
                    overflowX: { xs: "auto", sm: "visible" },
                    overflowY: { xs: "visible", sm: "auto" },
                    pb: { xs: 0.5, sm: 0 },
                    "&::-webkit-scrollbar": {
                      width: "6px",
                      height: "6px",
                    },
                    "&::-webkit-scrollbar-thumb": {
                      backgroundColor: "#b0b0b0",
                      borderRadius: "4px",
                    },
                  }}
                >
                  {thumbnailImages.map((image, index) => (
                    <Paper
                      key={index}
                      elevation={selectedImage === image ? 4 : 1}
                      sx={{
                        cursor: "pointer",
                        borderRadius: 1,
                        overflow: "hidden",
                        flexShrink: 0,
                        border:
                          selectedImage === image
                            ? "2px solid #1976d2"
                            : "1px solid #e0e0e0",
                        width: "48px",
                        height: "48px",
                      }}
                      onClick={() => {
                        setSelectedImage(image);
                      }}
                    >
                      <img
                        src={ImageService.getImage({ name: image, type: "brand" })}
                        alt={`Thumbnail ${index + 1}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </Paper>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No images available
                </Typography>
              )}

              {/* Main Image */}
                <Box
                  sx={{
                    border: "1px solid #e0e0e0",
                    borderRadius: 1,
                    overflow: "hidden",
                    flexGrow: 1,
                    height: { xs: 200, sm: 250 },
                    width: "100%",
                  }}
                >
                  <img
                    src={ImageService.getImage({ name: product.thumbnail, type: "brand" })}
                    alt="Selected product"
                    style={{ width: "100%", height: "auto" }}
                    onError={() => {
                      console.error("Error loading image:", selectedImage);
                      setSelectedImage(null);
                    }}
                  />
                </Box>
            </Box>
          </Grid>

          {/* Middle: Details Section */}
          <Grid item xs={12} md={5}>
            <Typography
              variant="h5"
              gutterBottom
              sx={{ pr: { xs: 4, md: 0 }, overflowWrap: "anywhere" }}
            >
              {product.productName}
            </Typography>

            <Typography variant="body2" color="text.secondary" gutterBottom>
              {product.shortDescription}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", mb: 2 }}>
              <Box>
                {hasDropshipPrice && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    Recommended Selling Price (market price)
                  </Typography>
                )}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography variant="h6" color="primary">
                    Rs. {finalPrice.toFixed(2)}
                  </Typography>
                  {unitPrice !== finalPrice && (
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      sx={{ textDecoration: "line-through" }}
                    >
                      Rs. {unitPrice.toFixed(2)}
                    </Typography>
                  )}
                </Box>
              </Box>
              {hasDropshipPrice && (
                <Box sx={{ pl: 1.5, borderLeft: "1px solid #e0e0e0" }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    Drop Shipping Price
                  </Typography>
                  <Typography variant="h6" color="text.primary">
                    Rs. {dropshipPrice.toFixed(2)}
                  </Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ mt: 3 }}>
              {product.attributeValues.length > 0 ? (
                product.attributeValues.map((attr, attrIndex) => (
                  <Box key={attrIndex} sx={{ mb: 2 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: "bold", mb: 1 }}
                    >
                      {attributeNames[attr.attributeId] || `Attribute ${attr.attributeId}`}
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      {attr.values.map((value, valueIndex) => (
                        <Chip key={valueIndex} label={value} variant="outlined" />
                      ))}
                    </Box>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No attributes available
                </Typography>
              )}
            </Box>
          </Grid>

          {/* Right: Action Buttons */}
          <Grid item xs={12} md={3} sx={{ mt: { xs: 1, md: 25 } }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={!product.enableQuotation}>
                Request Quotation
              </Button>
              <Button
                variant="outlined"
                color="primary"
                fullWidth
                disabled={!product.enableBuyNow}>
                Add To Cart
              </Button>
              <Button
                variant="contained"
                color="secondary"
                fullWidth
                disabled={!product.enableBuyNow}>
                Buy Now
              </Button>
            </Box>
          </Grid>

          {/* Navigation Tabs */}
          <Grid item xs={12}>
            <Tabs value={selectedTab} onChange={handleTabChange} variant="fullWidth">
              <Tab label="Description" />
              <Tab label="Specification" />
            </Tabs>
          </Grid>

          {/* Tab Panels */}
          <Grid item xs={12}>
            {selectedTab === 0 && (
              <Box sx={{ maxHeight: 300, overflowY: "auto" }}>
                <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
                  Description
                </Typography>
                {product.description ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    dangerouslySetInnerHTML={{ __html: product.description }}
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No description available
                  </Typography>
                )}
              </Box>
            )}
            {selectedTab === 1 && (
              <Box sx={{ maxHeight: 300, overflowY: "auto" }}>
                <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
                  Specification
                </Typography>
                {product.specifications && product.specifications.length > 0 ? (
                  <TableContainer>
                    <Table sx={{ minWidth: 320 }}>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: "bold" }}>Specification</TableCell>
                          <TableCell sx={{ fontWeight: "bold" }}>Details</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {product.specifications.map((spec, index) => (
                          <TableRow key={index}>
                            <TableCell>{spec.specification}</TableCell>
                            <TableCell>{spec.details}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No specifications available
                  </Typography>
                )}
              </Box>
            )}
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};

ProductPreviewModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  product: PropTypes.shape({
    thumbnail: PropTypes.string,
    productImages: PropTypes.arrayOf(PropTypes.string),
    combinations: PropTypes.arrayOf(
      PropTypes.shape({
        image: PropTypes.string,
      })
    ),
    productName: PropTypes.string,
    shortDescription: PropTypes.string,
    unitPrice: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    dropshipPrice: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    DiscountAmount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    DiscountType: PropTypes.oneOf(["FLAT", "PERCENT"]),
    attributeValues: PropTypes.arrayOf(
      PropTypes.shape({
        attributeId: PropTypes.string,
        values: PropTypes.arrayOf(PropTypes.string),
      })
    ),
    description: PropTypes.string,
    specifications: PropTypes.arrayOf(
      PropTypes.shape({
        specification: PropTypes.string,
        details: PropTypes.string,
      })
    ),
    enableQuotation: PropTypes.bool,
    enableBuyNow: PropTypes.bool,
  }).isRequired,
};

export default ProductPreviewModal;
