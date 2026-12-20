import { Box, Typography, useTheme, Button, Grid, CardMedia } from "@mui/material";
import PropTypes from 'prop-types';

function ProductDetails({ data, onApprove, onReject , refundStatus }) {
  const theme = useTheme();
  // Destructure the properties from the passed 'data' object
  const {
    ProductName,
    Quantity,
    TotalPrice,
    TotalDiscount,
    TotalTax,
    Subtotal,
    RefundableAmount,
    ImageUrl,
    Variation,
  } = data;

    console.log()

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* Header */}
      <Grid container
            sx={{
              display: "flex",
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              justifyContent: "space-between"
            }}>
        <Typography
          variant="h6"
          color={theme.palette.text.primary}
          sx={{ marginBottom: 2, fontWeight: "bold" }}
        >
          Product Details
        </Typography>

        {/* Action Buttons */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: 1.5,
            mb:2,
          }}
        >
          {refundStatus === 'PENDING' && (
            <>
              <Button variant="contained" color="error" onClick={onReject}>
                Reject
              </Button>
              <Button variant="contained" color="success" onClick={onApprove}>
                Approve
              </Button>
            </>
          )}
          {refundStatus === 'APPROVED' && (
            <>
            <Button variant="contained" color="error" onClick={onReject}>
                Reject
              </Button>
            </>
          )}
          {refundStatus === 'REJECTED' && (
            <>
              <Button variant="contained" color="primary" onClick={onApprove}>
                Approve
              </Button>
            </>
          )}
        </Box>
      </Grid>

      {/* Product Content */}
      <Grid container spacing={2}>
        {/* Product Image */}
        <Grid item xs={12} sm={12} md={4}>
          <CardMedia
            component="img"
            image={ImageUrl} // Use the image URL from data
            alt={ProductName}
            sx={{
              borderRadius: 3,
              width: "100%",
              maxHeight: "400px",
              objectFit: "contain",
            }}
          />
        </Grid>

        {/* Product Details */}
        <Grid item xs={12} sm={8}>
          <Box>
            <Typography
              variant="h6"
              color={theme.palette.primary.main}
              sx={{ cursor: "pointer", mt: 2 }}
            >
              {ProductName}
            </Typography>
            <Typography
              variant="h6"
              fontSize={theme.typography.caption}
              sx={{ cursor: "pointer" }}
            >
              {Variation && `Variation: ${Variation}`}
            </Typography>
            <Box mt={2}>
              {[
                { label: "QTY", value: Quantity },
                { label: "Total Price", value: TotalPrice && `${formatPrice(TotalPrice)}` },
                { label: "Total Discount", value: TotalDiscount && `${formatPrice(TotalDiscount)}` },
                { label: "Total Tax", value: TotalTax && `${formatPrice(TotalTax)}` },
                { label: "Subtotal", value: Subtotal && `${formatPrice(Subtotal)}` },
                { label: "Refundable Amount", value: RefundableAmount && `${formatPrice(RefundableAmount)}` },
              ]
                //.filter((item) => item.value) // Filter out items with falsy values
                .map((item, index) => (
                  <Grid container item xs={12} key={index} sx={{ display: "flex",  }}>
                    <Grid item xs={5} sm={4}>
                      <Typography
                        variant="body2"
                        sx={{
                          display: "flex",
                          justifyContent: "left",
                          marginBottom: 1,
                          fontSize: theme.typography.caption,
                        }}
                      >
                        {item.label}
                      </Typography>
                    </Grid>
                    <Grid item xs={1}>
                      <Typography
                        variant="body2"
                        sx={{ display: "flex", justifyContent: "left", marginBottom: 1 }}
                      >
                        :
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sm={7}>
                      <Typography
                        variant="body2"
                        sx={{
                          display: "flex",
                          justifyContent: "left",
                          marginBottom: 1,
                          ml: { xs: 1, sm: 2 },
                          fontSize: theme.typography.caption,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {item.value}
                      </Typography>
                    </Grid>
                  </Grid>
                ))}
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

ProductDetails.propTypes = {
  data: PropTypes.shape({
    id: PropTypes.string.isRequired,
    ProductName: PropTypes.string.isRequired,
    Quantity: PropTypes.number.isRequired,
    TotalPrice: PropTypes.number.isRequired,
    TotalDiscount: PropTypes.number.isRequired,
    CouponDiscount: PropTypes.number.isRequired,
    TotalTax: PropTypes.number.isRequired,
    Subtotal: PropTypes.number.isRequired,
    Variation:PropTypes.string.isRequired,
    RefundableAmount: PropTypes.number.isRequired,
    Status: PropTypes.string.isRequired,
    ImageUrl: PropTypes.string.isRequired,
  }).isRequired,
  onApprove: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
};

export default ProductDetails;
