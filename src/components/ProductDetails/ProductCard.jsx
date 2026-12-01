import {Avatar, Box, Button, Card, CardContent, Divider, Grid, Skeleton, Tooltip, Typography,} from "@mui/material";
import PropTypes from "prop-types";
import {showAlterToast} from "../../utils/swalHelper.js";

import { formatProductMoney, getProductCurrency, getShopCurrency } from "../../utils/productCurrency.js";

const formatDiscount = (discount, discountType, currency) => {
  if (discountType === "NONE") {
    return "No Discount";
  } else if (discountType === "FLAT") {
    return formatProductMoney(discount, currency);
  } else if (discountType === "PERCENT") {
    return `${discount}%`;
  }
  return "N/A";
};

const ProductCard = ({ productDetails, isLoading = false }) => {
  const {
    name,
    short_description,
    thumbnail,
    brand,
    category,
    product_type,
    unit,
    current_stock,
    sku,
    unit_price,
    tax,
    shipping_cost,
    discount,
    discount_type,
    stats,
    image,
    slug,
    shop,
    id,
  } = productDetails || {};

  const productCurrency = getProductCurrency(productDetails);
  const shopCurrency = getShopCurrency(productDetails);

  const handleViewLive = () => {
    if (slug && id && shop?.slug) {
      const customerUrl = import.meta.env.VITE_CUSTOMER_URL || "https://dev.shop.bizbuddy.lk/";
      let externalUrl;
      try {
        const url = new URL(customerUrl);
        externalUrl = `${url.protocol}//${shop.slug}.${url.host}/products/${slug}/${id}`;
      } catch {
        externalUrl = `https://${shop.slug}.dev.shop.bizbuddy.lk/products/${slug}/${id}`;
      }
      window.open(externalUrl, "_blank");
    } else {
      showAlterToast(
          {
            icon: 'info',
            title: 'Product URL is not available'
          }
      )
    }

  };


  return (
    <Card
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
        boxShadow: 3,
        borderRadius: 2,
      }}
    >
      <CardContent>
        <Grid container spacing={3}>
          {/* Left Side */}
          <Grid item xs={12} md={4}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* Product Image with Skeleton Loader */}
              {isLoading ? (
                <Skeleton
                  variant="rectangular"
                  width={200}
                  height={200}
                  sx={{ mb: 2, borderRadius: 1 }}
                />
              ) : (
                <Avatar
                  src={
                    thumbnail
                      ? `${import.meta.env.VITE_BASE_URL}/media/${thumbnail}?type=brand`
                      : "/default-placeholder.png"
                  }
                  alt="Product"
                  variant="square"
                  sx={{
                    width: 200,
                    height: 200,
                    mb: 2,
                    border: "1px solid #e0e0e0",
                    borderRadius: 1,
                  }}
                />
              )}

              {/* View Live Button with Tooltip */}
              <Tooltip title="View the product live on your site">
                <Button
                  variant="contained"
                  color="primary"
                  sx={{ mb: 2, width: "100%" }}
                  onClick={handleViewLive}
                >
                  View Live
                </Button>
              </Tooltip>

              {/* Total Sold Info */}
              <Box
                sx={{
                  width: "100%",
                  padding: 2,
                  textAlign: "center",
                  backgroundColor: "#f5f5f5",
                  borderRadius: 1,
                  boxShadow: 1,
                }}
              >
                <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                  Total Sold:
                </Typography>
                <Typography variant="body2">
                  {isLoading ? (
                    <Skeleton width={50} />
                  ) : (
                    stats?.totalSold || "0"
                  )}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                  Total Sold Amount:
                </Typography>
                <Typography variant="body2">
                  {isLoading ? (
                    <Skeleton width={80} />
                  ) : (
                    formatProductMoney(stats?.totalSoldAmount || 0, shopCurrency)
                  )}
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* Right Side */}
          <Grid item xs={12} md={8}>
            {/* Product Header */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="h5" sx={{ fontWeight: "bold" }}>
                {isLoading ? <Skeleton width="60%" /> : name || "N/A"}
              </Typography>
              <Typography variant="body1" align="justify" sx={{ color: "gray", mt: 1 }}>
                {isLoading ? (
                  <Skeleton width="80%" />
                ) : (
                  short_description || "N/A"
                )}
              </Typography>
            </Box>

            {/* Additional Images Section */}
            {image && image.length > 0 && (
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  flexWrap: "wrap",
                  marginBottom: 2,
                  padding: 2,
                }}
              >
                {isLoading
                  ? Array.from({ length: 3 }).map((_, idx) => (
                      <Skeleton
                        key={idx}
                        variant="rectangular"
                        width={100}
                        height={100}
                        sx={{ borderRadius: 1 }}
                      />
                    ))
                  : image.map((image, index) => (
                      <Tooltip title={`Additional Image ${index + 1}`} key={index}>
                        <Avatar
                          src={
                            image
                              ? `${import.meta.env.VITE_BASE_URL}/media/${image.name}?type=brand`
                              : "/default-placeholder.png"
                          }
                          alt={`Additional Image ${index + 1}`}
                          variant="square"
                          sx={{
                            width: 100,
                            height: 100,
                            border: "1px solid #e0e0e0",
                            borderRadius: 1,
                          }}
                        />
                      </Tooltip>
                    ))}
              </Box>
            )}

            <Divider sx={{ my: 2 }} />

            {/* General and Price Information Row */}
            <Grid container spacing={3}>
              {/* General Information */}
              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                    General Information
                  </Typography>
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, idx) => (
                      <Skeleton key={idx} width="100%" />
                    ))
                  ) : (
                    <>
                      <Typography variant="body2">
                        <strong>Brand:</strong> {brand?.name || "N/A"}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Category:</strong> {category?.name || "N/A"}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Product Type:</strong> {product_type?.name || "N/A"}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Product Unit:</strong> {unit || "N/A"}
                      </Typography>
                      <Typography variant="body2">
                          <strong>Current Stock:</strong>{' '}
                          {current_stock === 0 ? (
                            <span style={{ color: 'red' }}>Out of Stock</span>
                          ) : (
                            current_stock || 'N/A'
                          )}
                        </Typography>
                      <Typography variant="body2">
                        <strong>Product SKU:</strong> {sku || "N/A"}
                      </Typography>
                    </>
                  )}
                </Box>
              </Grid>

              {/* Price Information */}
              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                    Price Information
                  </Typography>
                  {isLoading ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                      <Skeleton key={idx} width="100%" />
                    ))
                  ) : (
                    <>
                      <Typography variant="body2">
                        <strong>Unit Price:</strong> {formatProductMoney(unit_price, productCurrency)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Tax:</strong> {productDetails?.tax_type === "FLAT" ? formatProductMoney(tax, productCurrency) : `${tax}%`}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Shipping Cost:</strong> {formatProductMoney(shipping_cost, shopCurrency)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Discount:</strong> {formatDiscount(discount, discount_type, productCurrency)}
                      </Typography>
                    </>
                  )}
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

ProductCard.propTypes = {
  productDetails: PropTypes.shape({
    name: PropTypes.string,
    short_description: PropTypes.string,
    thumbnail: PropTypes.string,
    brand: PropTypes.shape({
      name: PropTypes.string,
    }),
    category: PropTypes.string,
    product_type: PropTypes.string,
    unit: PropTypes.string,
    current_stock: PropTypes.number,
    sku: PropTypes.string,
    unit_price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    price_currency: PropTypes.string,
    shop: PropTypes.shape({ display_currency: PropTypes.string }),
    tax_type: PropTypes.string,
    tax: PropTypes.number,
    shipping_cost: PropTypes.number,
    discount: PropTypes.number,
    discount_type: PropTypes.oneOf(["NONE", "FLAT", "PERCENT"]),
    stats: PropTypes.shape({
      totalSold: PropTypes.number,
      totalSoldAmount: PropTypes.number,
    }),
    image: PropTypes.arrayOf(PropTypes.string),
  }),
  isLoading: PropTypes.bool,
};

export default ProductCard;
