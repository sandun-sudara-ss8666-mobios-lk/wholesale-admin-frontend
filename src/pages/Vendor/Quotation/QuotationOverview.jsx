import {useEffect, useState} from "react";
import {Box, Button, CircularProgress, Container, Grid, TextField, Typography, useTheme,} from "@mui/material";
import {ArticleOutlined} from "@mui/icons-material";
import {useParams} from "react-router-dom";
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";
import {useOrderUserId} from "../../../hooks/useSpecialData";
import {apiPost} from "../../../api/apiManager";
import QuotChat from "../../../components/Quotation/Details/QuotChat";
import {Controller, useForm, useWatch} from "react-hook-form";
import MTextField from "../../../components/MarketTextField/MTextField";
import {AdapterDayjs} from "@mui/x-date-pickers/AdapterDayjs";
import {LocalizationProvider} from "@mui/x-date-pickers/LocalizationProvider";
import {DatePicker} from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import PropTypes from "prop-types";
import MultipleValuesCheckmarksDropDown from "../../../components/MarketDropDown/MultipleValuesCheckmarksDropDown";
import MDropDown from "../../../components/MarketDropDown/MDropDown";

// Import the environment variable
const BASE_URL = import.meta.env.VITE_BASE_URL;

function isEndDateValid(endDateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to start of today

  const endDate = new Date(endDateStr);
  endDate.setHours(0, 0, 0, 0); // Also ignore time

  return endDate >= today;
}

function QuotationOverview() {
  const { id } = useParams();
  const vendorId = useOrderUserId();
  const theme = useTheme();

  const [quotationData, setQuotationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);

  // New state for managing the selected product's ID for chat
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);

  useEffect(() => {
    if (vendorId !== null) {
      setIsLoadingUserId(false);
    }
  }, [vendorId]);

  const fetchQuotationDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiPost({
        path: "/quotation-requests/view",
        requestBody: {
          quotation_request_id: id,
          vendor_id: vendorId,
        },
      });

      if (response.status === 201) {
        const quotationRequestsProducts =
          response.data.data.quotationRequestsProducts;
        const selectedUserId = response.data.data.user.id;
        console.log("quotationRequestsProducts", quotationRequestsProducts);

        // const dateObj = new Date(response?.data?.data?.end_date);
        // const formattedEndDate = dateObj.toLocaleDateString('en-US', {
        //   year: 'numeric',
        //   month: 'numeric',
        //   day: 'numeric', timeZone: 'UTC'
        // });

        const formattedEndDate = new Date(response?.data?.data?.end_date)
          .toISOString()
          .split("T")[0];

        const overviewData = {
          id: response?.data?.data?.id,
          order_id: response?.data?.data?.order_id,
          end_date: response?.data?.data?.end_date,
          formattedEndDate: formattedEndDate,
          items: quotationRequestsProducts.map((productData) => ({
            id: productData.id,
            name: productData.product.name,
            short_description: productData.product.short_description,
            image: `${BASE_URL}/media/${
              productData.productAttributeCombination
                ? productData.productAttributeCombination.image
                : productData.product.thumbnail
            }?type=brand`,
            price: productData.purchase_price,
            quantity: productData.qty,
            paymentMethod: productData.payment_method,
            deliveryMethod: productData.shipping_method,
            validityPeriod: productData.quotation_validity_period,
            TaxInclude: productData.is_tax_included,
            req_qty: productData.request_qty,
            is_approved_user: productData.is_approved_user,
            is_approved_vendor: productData.is_approved_vendor,
            is_rejected: productData.status, // Use the is_rejected value from the API
            variant: productData.productAttributeCombination
              ? productData.productAttributeCombination.variation
              : null,
          })),
        };
        setSelectedUserId(selectedUserId);
        setQuotationData(overviewData);
      } else {
        setError(response.message || "Failed to fetch quotation details.");
      }
    } catch (err) {
      console.error("API Fetch Error:", err);
      setError(
        err.message || "An error occurred while fetching quotation details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoadingUserId && vendorId !== null) {
      fetchQuotationDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isLoadingUserId, vendorId]);

  const onSubmit = async (data, item) => {
    console.log("Submitted data:", data);
    const payment = data.PaymentMethod;
    const shipping = data.DeliveryMethod;
    const tax = data.TaxInclude === "Y" ? "Y" : "N";
    const date = data.validityPeriod
      ? dayjs(data.validityPeriod).format("YYYY-MM-DD")
      : null;
    console.log("date", date);
    console.log("tax", tax);

    // Accept item as parameter
    try {
      const response = await apiPost({
        path: "/quotation-requests/update",
        requestBody: {
          quotation_request_product_id: item.id, // Use the item id from the argument
          qty: data.acceptQuantity,
          price: data.acceptAmount,
          is_tax_included: tax,
          quotation_validity_period: date,
          payment_method: payment,
          shipping_method: shipping,
        },
      });

      if (response.status === 201) {
        // Show success toast
        showAlterToast({
          icon: "success",
          title: "Submitted successfully!",
        });

        fetchQuotationDetails();
      } else {
        setError(response.message || "Failed to submit.");
      }
    } catch (err) {
      console.error("API Submit Error:", err);
      setError(err.message || "An error occurred while submitting.");
    }
  };

  if (isLoadingUserId || loading) {
    return (
      <Container
        sx={{
          minWidth: "100%",
          minHeight: "100%",
          paddingY: 2,
          paddingX: { xs: 2 },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "200px",
          }}
        >
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container
        sx={{
          minWidth: "100%",
          minHeight: "100%",
          paddingY: 2,
          paddingX: { xs: 2 },
        }}
      >
        <Typography color="error" textAlign="center">
          {error}
        </Typography>
      </Container>
    );
  }

  return (
    <Container
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        paddingY: 2,
        paddingX: { xs: 2 },
      }}
    >
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 2, marginBottom: 2 }}
      >
        <ArticleOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Quotation Overview – Order : {quotationData.order_id} | End Date :{" "}
          {quotationData.formattedEndDate}
        </Typography>
      </Box>

      <Grid container spacing={2} style={{ height: "100%" }}>
        {/* Product List Section */}
        <Grid
          item
          xs={8}
          style={{ display: "flex", flexDirection: "column", height: "100%" }}
        >
          <Box sx={{ flex: 1, height: "100%", marginBottom: 2 }}>
            <Box
              sx={{
                backgroundColor: theme.palette.background.paper,
                boxShadow: 1,
                borderRadius: 2,
                padding: 2,
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              {quotationData.items.map((item, index) => (
                <QuotProduct
                  key={index}
                  item={item}
                  setSelectedProductId={setSelectedProductId}
                  setSelectedProduct={setSelectedProduct}
                  onSubmit={onSubmit}
                  vendorId={vendorId}
                  isRejected={item.is_rejected === "Y"}
                  endDate={quotationData.end_date}
                />
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Chat Section */}
        <Grid
          item
          xs={4}
          style={{ display: "flex", flexDirection: "column", height: "100%" }}
        >
          <Box
            sx={{
              flex: 1,
              marginBottom: 2,
              backgroundColor: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 2,
              boxShadow: 1,
            }}
          >
            {selectedProductId ? (
              <QuotChat
                quotationProductId={selectedProductId}
                quotationUserId={selectedUserId}
                quotationProduct={selectedProduct}
              />
            ) : (
              <Box
                sx={{
                  textAlign: "center",
                  color: "text.secondary",
                  height: "79vh",
                  paddingTop: "40%",
                  opacity: 0.5,
                }}
              >
                <img
                  src="https://cdn3d.iconscout.com/3d/premium/thumb/no-chat-3d-icon-download-in-png-blend-fbx-gltf-file-formats--messaging-message-communication-alert-empty-states-pack-seo-web-icons-8102460.png?f=webp"
                  alt="No chat selected"
                  style={{
                    width: "158px",
                    height: "152px",
                    marginBottom: "16px",
                  }}
                />
                <Typography variant="h6">
                  Select one to start the conversation
                </Typography>
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}

// Inside your component

function QuotProduct({
  item,
  setSelectedProductId,
  onSubmit,
  vendorId,
  setSelectedProduct,
  isRejected,
  endDate,
}) {
  console.log("Item", item);
  // item.is_rejected = "N";

  const { control, handleSubmit, watch } = useForm({
    defaultValues: {
      acceptAmount: item.price.toString(), // Set initial value as price
      acceptQuantity: item.quantity.toString(), // Set initial value as quantity
      acceptTotal: (item.price * item.quantity).toString(),
      validityPeriod: dayjs(
        item.validityPeriod
          ? dayjs(item.validityPeriod).format("YYYY-MM-DD")
          : dayjs().format("YYYY-MM-DD")
      ).add(7, "day"), // <-- instead of a string
      TaxInclude: item.TaxInclude,
      PaymentMethod: Array.isArray(item.paymentMethod)
        ? item.paymentMethod
        : item.paymentMethod?.split(",") || [],
      // DeliveryMethod: item.deliveryMethod,
      DeliveryMethod: Array.isArray(item.deliveryMethod)
        ? item.deliveryMethod
        : item.deliveryMethod?.split(",") || [],
    },
  });

  const [isDateChanged, setIsDateChanged] = useState(false);
  const [initialDate, setInitialDate] = useState(null);

  // Set the initial date when the component mounts or item changes
  useEffect(() => {
    if (item && item.validityPeriod) {
      setInitialDate(dayjs(item.validityPeriod));
    }
  }, [item]);

  // 1. State to track if value changed
  const [isTaxIncludeChanged, setIsTaxIncludeChanged] = useState(false);
  const [initialTaxInclude, setInitialTaxInclude] = useState("");

  // 2. Store initial value when item is loaded
  useEffect(() => {
    if (item?.TaxInclude) {
      setInitialTaxInclude(item.TaxInclude); // e.g., "Y" or "N"
    }
  }, [item]);

  // 3. Watch form value using useWatch
  const watchedTaxInclude = useWatch({
    control,
    name: "TaxInclude",
  });

  // 4. Compare on change
  useEffect(() => {
    if (watchedTaxInclude !== null) {
      setIsTaxIncludeChanged(watchedTaxInclude !== initialTaxInclude);
    }
  }, [watchedTaxInclude, initialTaxInclude]);
  
  const [initialPaymentMethod, setInitialPaymentMethod] = useState([]);
  const [isPaymentMethodChanged, setIsPaymentMethodChanged] = useState(false);

// Set initial value when item loads
useEffect(() => {
  if (item?.paymentMethod) {
    // Convert comma-separated string to array if needed
    const paymentArray = Array.isArray(item.paymentMethod)
      ? item.paymentMethod
      : item.paymentMethod.split(",").map((val) => val.trim());
    setInitialPaymentMethod(paymentArray);
  }
}, [item]);

const watchedPaymentMethod = useWatch({
  control,
  name: "PaymentMethod",
});

// Helper: Compare two arrays by value (ignores order)
const areArraysEqual1 = (arr1, arr2) => {
  if (!Array.isArray(arr1) || !Array.isArray(arr2)) return false;
  if (arr1.length !== arr2.length) return false;
  const sorted1 = [...arr1].sort();
  const sorted2 = [...arr2].sort();
  return sorted1.every((value, index) => value === sorted2[index]);
};

useEffect(() => {
  if (watchedPaymentMethod) {
    setIsPaymentMethodChanged(
      !areArraysEqual1(watchedPaymentMethod, initialPaymentMethod)
    );
  }
}, [watchedPaymentMethod, initialPaymentMethod]);



  const [initialDeliveryMethod, setInitialDeliveryMethod] = useState([]);
  const [isDeliveryMethodChanged, setIsDeliveryMethodChanged] = useState(false);

  // Set initial value when item loads
  useEffect(() => {
    if (item?.deliveryMethod) {
      // Convert comma-separated string to array if needed
      const deliveryArray = Array.isArray(item.deliveryMethod)
        ? item.deliveryMethod
        : item.deliveryMethod.split(",").map((val) => val.trim());
      setInitialDeliveryMethod(deliveryArray);
    }
  }, [item]);

  const watchedDeliveryMethod = useWatch({
    control,
    name: "DeliveryMethod",
  });

  // Helper: Compare two arrays by value (ignores order)
  const areArraysEqual2 = (arr1, arr2) => {
    if (arr1.length !== arr2.length) return false;
    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();
    return sorted1.every((value, index) => value === sorted2[index]);
  };

  useEffect(() => {
    if (watchedDeliveryMethod) {
      setIsDeliveryMethodChanged(
        !areArraysEqual2(watchedDeliveryMethod, initialDeliveryMethod)
      );
    }
  }, [watchedDeliveryMethod, initialDeliveryMethod]);

  const [isConfirming, setIsConfirming] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const theme = useTheme();
  const acceptAmount = watch("acceptAmount");
  const acceptQuantity = watch("acceptQuantity");
  const validityPeriod = watch("validityPeriod");
  const PaymentMethod = watch("PaymentMethod");
  const DeliveryMethod = watch("DeliveryMethod");
  const TaxInclude = watch("TaxInclude");
  // const acceptTotal = watch('acceptTotal');
  const acceptTotal = (
    parseInt(acceptAmount || "0", 10) * parseInt(acceptQuantity || "0", 10)
  ).toString();

  const isSubmitDisabled =
    !acceptAmount ||
    !acceptQuantity ||
    (acceptQuantity === item.quantity.toString() &&
      acceptAmount === item.price.toString() &&
      !isTaxIncludeChanged &&
      !isPaymentMethodChanged &&
      !isDeliveryMethodChanged &&
      !isDateChanged);
  console.log("Is Submit Disabled:", isSubmitDisabled);
  console.log("Accept Amount:", acceptAmount);
  console.log("Accept Quantity:", acceptQuantity);
  console.log("PaymentMethod:", isPaymentMethodChanged);
  console.log("PaymentMethod:", PaymentMethod);

  console.log("DeliveryMethod:", isDeliveryMethodChanged);
  console.log("DeliveryMethod:", DeliveryMethod);

  console.log("TaxIncluded:", isTaxIncludeChanged);
  console.log("TaxIncluded:", TaxInclude);

  console.log("Validity Period:", isDateChanged);
  console.log("Is Submit Disabled11:", isSubmitDisabled);

  const handleConfirm = async () => {
    const result = await confirmDialog({
      title: "Are you sure?",
      text: "Do you want to accept this quotation?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Accept",
    });

    if (result.isConfirmed) {
      setIsConfirming(true);
      try {
        const response = await apiPost({
          path: "/quotation-requests/approve",
          requestBody: {
            quotation_request_product_id: item.id,
            vendor_id: vendorId,
          },
        });

        if (response.status === 201) {
          showAlterToast({
            icon: "success",
            title: "Accepted successfully!",
            toast: true,
            position: "bottom-end",
            timer: 1200,
            showConfirmButton: false,
          }).then(() => {
            window.location.reload();
          });
        }
      } catch (err) {
        showAlterToast("Error", err.message || "Confirmation failed", "error");
      } finally {
        setIsConfirming(false);
      }
    }
  };

  const handleReject = async () => {
    const result = await confirmDialog({
      title: "Are you sure?",
      text: "Do you want to reject this quotation?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, reject it!",
    });

    if (result.isConfirmed) {
      setIsRejecting(true);
      try {
        const response = await apiPost({
          path: "/quotation-requests/reject",
          requestBody: {
            quotation_request_product_id: item.id,
            vendor_id: vendorId,
          },
        });

        if (response.status === 201) {
          showAlterToast({
            icon: "success",
            title: "Rejected successfully!",
          }).then(() => {
            // Update the state to reflect the rejection
            // item.is_rejected = 'Y';
            window.location.reload();
          });
        }
      } catch (err) {
        showAlterToast({
          icon: "error",
          title: err.message || "Rejection failed",
        });
      } finally {
        setIsRejecting(false);
      }
    }
  };

  return (
    <Box
      sx={{
        border: "1px solid #ddd",
        borderRadius: 2,
        padding: 2,
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#fff",
        opacity: isRejected ? 0.5 : 1, // Disable the card visually
        pointerEvents: isRejected ? "none" : "auto", // Disable interactions
        position: "relative",
      }}
    >
      {isRejected && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255, 255, 255, 0.8)",
            zIndex: 1,
          }}
        >
          <Typography variant="h6" color="error">
            This quotation has been rejected.
          </Typography>
        </Box>
      )}
      <Box
        sx={{
          backgroundColor: "#f4f4f4",
          padding: 2,
          borderRadius: 1,
          marginBottom: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            component="img"
            src={item.image}
            alt={item.name}
            sx={{
              width: 100,
              height: 100,
              borderRadius: 1,
              objectFit: "cover",
            }}
          />
          <Box sx={{ flex: 1 }}>
            <Typography variant="body1" sx={{ fontWeight: "bold" }}>
              {item.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {item.variant ? item.variant : "No variation"}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", marginTop: 0.3 }}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ width: "158px", textAlign: "left", fontWeight: "bold" }}
              >
                Initial quantity
              </Typography>
              <Typography
                variant="body2"
                sx={{ width: "10px", textAlign: "center", marginLeft: 1 }}
                color="text.secondary"
              >
                :
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ marginLeft: 1 }}
              >
                {item.req_qty}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", marginTop: 0 }}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ width: "158px", textAlign: "left", fontWeight: "bold" }}
              >
                Customer Confirmation
              </Typography>
              <Typography
                variant="body2"
                sx={{ width: "10px", textAlign: "center", marginLeft: 1 }}
                color="text.secondary"
              >
                :
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  marginLeft: 1,
                  fontWeight: "semibold",
                  color:
                    item.is_approved_user === "N"
                      ? "warning.main"
                      : item.is_approved_user === "Y"
                      ? "success.main"
                      : "inherit",
                }}
              >
                {item.is_approved_user === "P"
                  ? "Pending"
                  : item.is_approved_user === "Y"
                  ? "Approved"
                  : item.is_approved_user === "N"
                  ? "Rejected"
                  : "N/A"}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Button
              variant="contained"
              color={item.is_approved_vendor === "Y" ? "secondary" : "success"}
              disabled={
                item.is_approved_vendor === "Y" ||
                item.is_approved_vendor === "N" ||
                isRejected ||
                !isEndDateValid(endDate)
              }
              sx={{ ml: "auto", mb: "auto", width: "100px" }}
              onClick={handleConfirm}
            >
              {item.is_approved_vendor === "Y" ? (
                "Accepted"
              ) : isConfirming ? (
                <CircularProgress size={24} />
              ) : (
                "Accept"
              )}
            </Button>
            <Button
              variant="contained"
              color="error"
              disabled={
                item.is_approved_vendor === "Y" ||
                item.is_approved_vendor === "N" ||
                isRejected ||
                !isEndDateValid(endDate)
              }
              sx={{ ml: "auto", mb: "auto", width: "100px" }}
              onClick={handleReject}
            >
              {item.is_approved_vendor === "N" ? (
                "Rejected"
              ) : isRejecting ? (
                <CircularProgress size={24} />
              ) : (
                "Reject"
              )}
            </Button>
          </Box>
        </Box>
      </Box>

      <form onSubmit={handleSubmit((data) => onSubmit(data, item))}>
        <Box
          sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: -1 }}
        >
          {/* Row 1: Unit Price & Quantity */}
          <Box
            sx={{
              display: "flex",
              gap: 1,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* Unit Price */}
            <Box
              sx={{
                display: "flex",
                // alignItems: "center",
                gap: 0,
                width: "33%",
                flexDirection: "column", // Stack vertically
              }}
            >
              <Typography
                variant="body2"
                sx={{ minWidth: "50px", flexShrink: 0 }}
              >
                Unit Price :
              </Typography>
              <Controller
                name="acceptAmount"
                control={control}
                render={({ field }) => {
                  const numericValue = field.value
                    ? field.value.toString().replace(/[^0-9]/g, "")
                    : "";
                  const handleChange = (e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "");
                    field.onChange(value);
                  };
                  return (
                    <MTextField
                      {...field}
                      value={numericValue}
                      onChange={handleChange}
                      control={control}
                      name="acceptAmount"
                      sx={{ width: "80px" }}
                      disabled={
                        item.is_approved_vendor === "Y" ||
                        item.is_approved_vendor === "N" ||
                        isRejected ||
                        !isEndDateValid(endDate)
                      }
                    />
                  );
                }}
              />
            </Box>

            {/* Quantity */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column", // Stack vertically
                gap: 0,
                width: "33%",
              }}
            >
              <Typography
                variant="body2"
                sx={{ minWidth: "50px", flexShrink: 0 }}
              >
                Quantity :
              </Typography>
              <Controller
                name="acceptQuantity"
                control={control}
                render={({ field }) => {
                  const numericValue = field.value
                    ? field.value.toString().replace(/[^0-9]/g, "")
                    : "";
                  const handleChange = (e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "");
                    field.onChange(value);
                  };
                  return (
                    <MTextField
                      {...field}
                      value={numericValue}
                      onChange={handleChange}
                      control={control}
                      name="acceptQuantity"
                      sx={{ width: "80px" }}
                      disabled={
                        item.is_approved_vendor === "Y" ||
                        item.is_approved_vendor === "N" ||
                        isRejected ||
                        !isEndDateValid(endDate)
                      }
                    />
                  );
                }}
              />
            </Box>
            {/* Total */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column", // Stack vertically
                gap: 0,
                width: "33%",
              }}
            >
              <Typography
                variant="body2"
                sx={{ minWidth: "50px", flexShrink: 0 }}
              >
                Total :
              </Typography>
              <MTextField
                name="acceptTotal"
                control={control}
                value={acceptTotal}
                disabled
                sx={{ width: "80px" }}
              />
            </Box>
          </Box>

          {/* Row 2 */}
          <Box
            sx={{
              display: "flex",
              gap: 1,
              alignItems: "center",
              justifyContent: "flex-start",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column", // Stack vertically
                gap: 0,
                width: "50%",
              }}
            >
              <Typography
                variant="body2"
                sx={{ minWidth: "80px", flexShrink: 0 }}
              >
                Payment Method :
              </Typography>
              <MultipleValuesCheckmarksDropDown
                control={control}
                name="PaymentMethod"
                options={[
                  { value: "Card", label: "Card" },
                  { value: "Cash", label: "Cash" },
                  { value: "BankDeposit", label: "Bank Deposit" },
                ]}
                //  label="Shipping Method"
                placeholder="Select Payment Method"
                fullWidth={true}
                required={false}
                disabled={
                  item.is_approved_vendor === "Y" ||
                  item.is_approved_vendor === "N" ||
                  isRejected ||
                  !isEndDateValid(endDate)
                }
              />
            </Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column", // Stack vertically
                gap: 0,
                width: "50%",
                justifyContent: "flex-start",
              }}
            >
              <Typography
                variant="body2"
                sx={{ minWidth: "50px", flexShrink: 0 }}
              >
                Delivery Method :
              </Typography>
              <MultipleValuesCheckmarksDropDown
                control={control}
                name="DeliveryMethod"
                options={[
                  { value: "Delivery", label: "Delivery" },
                  { value: "Pickup", label: "Pick Up" },
                  
                ]}
                //  label="Shipping Method"
                placeholder="Select Delivery Method"
                fullWidth={true}
                required={false}
                disabled={
                  item.is_approved_vendor === "Y" ||
                  item.is_approved_vendor === "N" ||
                  isRejected ||
                  !isEndDateValid(endDate)
                }
              />
            </Box>
          </Box>
          <Box
            sx={{
              display: "flex",
              gap: 1,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0,
                width: "44%",
              }}
            >
              <Typography
                variant="body2"
                sx={{ minWidth: "50px", flexShrink: 0 }}
              >
                Validity Period :
              </Typography>
              <Controller
                name="validityPeriod"
                control={control}
                render={({ field }) => (
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      slotProps={{ textField: { size: "small" } }}
                      value={field.value}
                      minDate={dayjs()}
                      disabled={
                        item.is_approved_vendor === "Y" ||
                        item.is_approved_vendor === "N" ||
                        isRejected ||
                        !isEndDateValid(endDate)
                      }
                      onChange={(date) => {
                        field.onChange(date);
                        if (
                          !initialDate ||
                          !date ||
                          !dayjs(date).isSame(initialDate, "day")
                        ) {
                          setIsDateChanged(true);
                        } else {
                          setIsDateChanged(false);
                        }
                      }}
                      renderInput={(params) => (
                        <TextField
                          sx={{
                            backgroundColor:
                              item.is_approved_vendor === "Y" ||
                              item.is_approved_vendor === "N" ||
                              isRejected ||
                              !isEndDateValid(endDate)
                                ? "#f0f0f0"
                                : "inherit",
                          }}
                          {...params}
                          fullWidth
                          size="small"
                          disabled={
                            item.is_approved_vendor === "Y" ||
                            item.is_approved_vendor === "N" ||
                            isRejected ||
                            !isEndDateValid(endDate)
                          }
                        />
                      )}
                    />
                  </LocalizationProvider>
                )}
              />
            </Box>
            {/* <Box
              sx={{
                display: "flex",
                flexDirection: "column", // Stack vertically
                gap: 0,
                width: "44%",
              }}
            >
              <Typography
                variant="body2"
                sx={{ minWidth: "50px", flexShrink: 0 }}
              >
                Validity Period :
              </Typography>
              <Controller
                name="validityPeriod"
                control={control}
                render={({ field }) => (
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      slotProps={{ textField: { size: "small" } }}
                      value={field.value}
                      minDate={dayjs()}
                      disabled={
                        item.is_approved_vendor === "Y" ||
                        item.is_approved_vendor === "N" ||
                        isRejected ||
                        !isEndDateValid(endDate)
                      }
                      onChange={(date) => field.onChange(date)}
                      renderInput={(params) => (
                        <TextField
                          sx={{
                            backgroundColor:
                              item.is_approved_vendor === "Y" ||
                              item.is_approved_vendor === "N" ||
                              isRejected ||
                              !isEndDateValid(endDate)
                                ? "#f0f0f0"
                                : "inherit",
                            
                          }}
                          // borderRadius= "8px"
                          {...params}
                          fullWidth
                          size="small"
                          disabled={
                            item.is_approved_vendor === "Y" ||
                            item.is_approved_vendor === "N" ||
                            isRejected ||
                            !isEndDateValid(endDate)
                          }
                        />
                      )}
                    />
                  </LocalizationProvider>
                )}
              />
            </Box> */}
            {/* Tax Include */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column", // Stack vertically
                gap: 0,
                width: "33%",
              }}
            >
              <Typography
                variant="body2"
                sx={{ minWidth: "50px", flexShrink: 0 }}
              >
                Tax Include :
              </Typography>
              <MDropDown
                control={control}
                // label="Tax Include"
                name="TaxInclude"
                disabled={
                  item.is_approved_vendor === "Y" ||
                  item.is_approved_vendor === "N" ||
                  isRejected ||
                  !isEndDateValid(endDate)
                }
                options={[
                  { value: "Y", label: "Yes" },
                  { value: "N", label: "No" },
                ]}
                placeholder="Select Tax Include or Not"
                fullWidth
                required
              />
            </Box>
            {/* Submit & Message Buttons */}
            <Box
              sx={{
                display: "flex",
                gap: 2,
                justifyContent: "flex-end",
                mt: 2.5,
              }}
            >
              <Button
                sx={{ width: "100px" }}
                type="submit"
                variant="contained"
                color="primary"
                disabled={
                  isSubmitDisabled ||
                  isRejected ||
                  !isEndDateValid(endDate || true)
                }
              >
                Submit
              </Button>
              <Button
                sx={{ width: "100px" }}
                variant="contained"
                color="secondary"
                onClick={() => {
                  setSelectedProductId(item.id);
                  setSelectedProduct(item);
                }}
                disabled={isRejected}
              >
                Message
              </Button>
            </Box>
          </Box>
        </Box>
      </form>
    </Box>
  );
}

QuotProduct.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    short_description: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    quantity: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired,
    tax: PropTypes.number.isRequired,
    validityPeriod: PropTypes.string.isRequired,
    paymentMethod: PropTypes.string.isRequired,
    deliveryMethod: PropTypes.string.isRequired,
    req_qty: PropTypes.number.isRequired,
    is_approved_user: PropTypes.string.isRequired,
    vendorId: PropTypes.number.isRequired,
    is_approved: PropTypes.string.isRequired,
    variant: PropTypes.string.isRequired,
    is_rejected: PropTypes.string.isRequired, // Add is_rejected to prop types
  }).isRequired,
  setSelectedProductId: PropTypes.func.isRequired,
  setSelectedProduct: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  vendorId: PropTypes.number.isRequired,
  isRejected: PropTypes.bool.isRequired,
};

export default QuotationOverview;
