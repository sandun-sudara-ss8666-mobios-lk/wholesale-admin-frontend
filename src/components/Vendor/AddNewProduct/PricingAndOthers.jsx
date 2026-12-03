import { savedCurrencyOptions } from '../../../utils/exchangeRates.js';
import { apiGet } from '../../../api/apiManager.js';
import { showAlterToast } from '../../../utils/swalHelper.js';
import { Box, Checkbox, Divider, FormControlLabel, Grid, Switch, Typography, useTheme, } from "@mui/material";
import PropTypes from "prop-types";
import { Controller, useForm, useWatch } from "react-hook-form";
import MDropDown from "../../MarketDropDown/MDropDown";
import MTextField from "../../MarketTextField/MTextField";
import MultipleValuesCheckmarksDropDown from "../../MarketDropDown/MultipleValuesCheckmarksDropDown";
import { useEffect, useState } from "react";

function PricingAndOthers({
  catalogListing = false,
  masterLayout = false,
  control,
  setValue,
  productType,
  productDetails,
  id,
}) {
  const { handleSubmit } = useForm();
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesFailed, setRatesFailed] = useState(false);
  const selectedCurrency = useWatch({ control, name: 'price_currency' });
  useEffect(() => {
    let active = true;
    apiGet({ path: '/exchange-rates' }).then(response => {
      if (active) setCurrencyOptions(savedCurrencyOptions(response.data.rates));
    }).catch(error => {
      if (active) {
        setRatesFailed(true);
        showAlterToast({ icon: 'error', title: error.response?.data?.message || error.message || 'Unable to load saved currencies.' });
      }
    }).finally(() => { if (active) setRatesLoading(false); });
    return () => { active = false; };
  }, []);
  const [discountType, setDiscountType] = useState("NONE");
  const freeShipping = useWatch({ control, name: "freeShipping" });
  const processingFeeEnabled = useWatch({ control, name: "processingFeeEnabled" });
  const theme = useTheme();

  useEffect(() => {
    if (id && productDetails) {
      setValue("price_currency", productDetails.price_currency || "");
      setValue("unitPrice", productDetails?.unit_price);
      setValue("MinimumOrderQty", productDetails?.minimum_order_qty);
      setValue("CurrentStockQty", productDetails?.current_stock ?? "");
      setValue("DiscountType", productDetails.discount_type);
      setDiscountType(productDetails.discount_type || "NONE"); // Sync local state
      setValue("DiscountAmount", productDetails?.discount || "");
      setValue("TaxAmount", productDetails?.tax || "");
      setValue("TaxCalculation", productDetails?.tax_model || "INCLUDE");
      setValue("ShippingCost", productDetails?.shipping_cost || "");
      setValue("ShippingDays", productDetails?.shipping_days || "");
      setValue(
        "processingFeeEnabled",
        productDetails?.is_processing_fee || false
      );
      setValue("processingFeeName", productDetails?.processing_fee_name || "");
      setValue("processingFee", productDetails?.processing_fee || "");

      // Toggles
      setValue(
        "shippingCostMultiply",
        productDetails?.is_multiply_qty || false
      );
      setValue("freeShipping", productDetails?.free_shipping || false);
      setValue("ShippingMethod", [
        ...(productDetails?.is_shipping_available ? ["ShippingAvailable"] : []),
        ...(productDetails?.is_pickup_available ? ["PickupAvailable"] : []),
      ]);

      if (productDetails.discount_type === "NONE") {
        setValue("DiscountAmount", 0);
      }

      if (productDetails?.free_shipping) {
        setValue("ShippingCost", 0);
      }
    }
  }, [id, productDetails, setValue]);

  useEffect(() => {
    if (freeShipping) {
      setValue("ShippingCost", 0, { shouldValidate: true, shouldDirty: true });
    } else {
      setValue("ShippingCost", "");
    }
  }, [freeShipping, setValue]);

  useEffect(() => {
    if (!processingFeeEnabled) {
      setValue("processingFeeName", "");
      setValue("processingFee", "");
    }
  }, [processingFeeEnabled, setValue]);

  const onSubmit = (data) => {
    console.log(data);
  };

  const handleDiscountTypeChange = (value) => {
    setDiscountType(value);
    if (value === "NONE") {
      setValue("DiscountAmount", 0);
    } else {
      setValue("DiscountAmount", "");
    }
  };


  const fieldsContent = (
    <Grid container spacing={2} sx={{ marginBottom: masterLayout ? 0 : 2 }}>
      {/* Currency */}
      <Grid inert={catalogListing ? "" : undefined} item xs={12}>
        <MDropDown
          control={control}
          name="price_currency"
          label="Product currency"
          options={[{ value: '', label: 'Use shop currency' }, ...currencyOptions]}
          placeholder={ratesLoading ? 'Loading saved currencies…' : 'Use shop currency'}
          disabled={ratesLoading}
          fullWidth={masterLayout}
        />
        {ratesFailed && <Typography variant="caption" color="error" component="p">Saved currencies could not be loaded. Reload the page to try again.</Typography>}
        {!ratesLoading && !ratesFailed && selectedCurrency && !currencyOptions.some(option => option.value === selectedCurrency) && <Typography variant="caption" color="error" component="p">The current currency ({selectedCurrency}) has no saved rate. Select a configured currency or use shop currency.</Typography>}
        <Typography variant="caption" color="#64748B" sx={{ display: 'block', mt: 0.4 }}>
          Only currencies with saved super-admin rates are available. Variants, fixed product discounts and fixed product taxes use this currency. Shipping uses shop currency.
        </Typography>
      </Grid>

      {/* Unit Price */}
      <Grid item xs={12} sm={6}>
        <MTextField
          control={control}
          name="unitPrice"
          label={masterLayout ? "Recommended Selling Price" : "Unit Price"}
          placeholder="Enter Unit Price"
          required
        />
      </Grid>

      {/* Compare-at Price */}
      <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
        <MTextField
          control={control}
          name="comparePrice"
          label="Compare-at Price"
          placeholder="Enter Compare Price"
        />
      </Grid>

      {/* Inventory */}
      {productType != "1" && (
        <>
          <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
            <MTextField
              control={control}
              name="CurrentStockQty"
              label={masterLayout ? "Stock Quantity" : "Current Stock Qty"}
              placeholder="Enter current stock qty"
              required
            />
          </Grid>
          <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
            <MTextField
              control={control}
              name="MinimumOrderQty"
              label="Minimum Order Qty"
              placeholder="Enter minimum order qty"
              required
            />
          </Grid>
        </>
      )}

      {masterLayout && (
        <Grid item xs={12}>
          <Divider sx={{ my: 0.5 }} />
          <Typography variant="caption" fontWeight={700} color="#64748B" textTransform="uppercase" sx={{ display: 'block', mt: 1 }}>
            Discount &amp; Tax
          </Typography>
        </Grid>
      )}

      {/* Discount Type */}
      <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
        <MDropDown
          control={control}
          label="Discount Type"
          name="DiscountType"
          options={[
            { value: "NONE", label: "None" },
            { value: "FLAT", label: "Flat" },
            { value: "PERCENT", label: "Percentage" },
          ]}
          placeholder="Select Discount Type"
          fullWidth
          required
          onChange={(value) => handleDiscountTypeChange(value)}
        />
      </Grid>

      {/* Discount Amount */}
      <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
        <MTextField
          control={control}
          name="DiscountAmount"
          label={
            discountType === "NONE"
              ? "Discount Amount"
              : discountType === "FLAT"
                ? "Discount Amount"
                : "Discount Percentage (%)"
          }
          placeholder={
            discountType === "NONE"
              ? "No Discount"
              : discountType === "FLAT"
                ? "Enter Discount Amount"
                : "Enter Discount Percentage"
          }
          disabled={discountType === "NONE"}
        />
      </Grid>

      <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
        <MTextField
          control={control}
          name="TaxAmount"
          label="Tax (%)"
          placeholder="Enter Tax Percentage"
          required
        />
      </Grid>

      <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6} sx={{ display: 'flex', alignItems: "center", mt: { xs: 0, sm: 2.5 } }}>
        <Controller
          name="TaxCalculation"
          control={control}
          defaultValue={"INCLUDE"}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Checkbox
                  checked={field.value === "INCLUDE"}
                  onChange={(e) => field.onChange(e.target.checked ? "INCLUDE" : "EXCLUDE")}
                  sx={{ "& .MuiSvgIcon-root": { fontSize: masterLayout ? 22 : 28 } }}
                />
              }
              label={
                <Typography sx={{ fontSize: "0.875rem", fontWeight: masterLayout ? 500 : 400 }}>
                  Include Tax
                </Typography>
              }
            />
          )}
        />
      </Grid>

      {productType != "1" && (
        <>
          {masterLayout && (
            <Grid item xs={12}>
              <Divider sx={{ my: 0.5 }} />
              <Typography variant="caption" fontWeight={700} color="#64748B" textTransform="uppercase" sx={{ display: 'block', mt: 1 }}>
                Shipping
              </Typography>
            </Grid>
          )}

          <Grid inert={catalogListing ? "" : undefined} item xs={12}>
            <MultipleValuesCheckmarksDropDown
              control={control}
              name="ShippingMethod"
              options={[
                { value: "ShippingAvailable", label: "Shipping Available" },
                { value: "PickupAvailable", label: "Pickup Available" },
              ]}
              label="Shipping Method"
              placeholder="Select Shipping Method"
              fullWidth={true}
              required={true}
            />
          </Grid>

          <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
            <MTextField
              control={control}
              name="ShippingCost"
              label="Shipping Cost"
              placeholder="Enter Shipping Cost"
              required
              disabled={freeShipping}
            />
          </Grid>

          <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
            <MTextField
              control={control}
              name="ShippingDays"
              label="Shipping Days"
              placeholder="Enter Shipping Days"
              required
            />
          </Grid>

          <Grid inert={catalogListing ? "" : undefined} item xs={12}>
            <Box
              sx={
                masterLayout
                  ? {
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 1.5,
                      px: 1.5,
                      py: 0.75,
                      borderRadius: 1.5,
                      bgcolor: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                    }
                  : { display: "flex", flexWrap: "wrap", gap: 2 }
              }
            >
              <Controller
                name="freeShipping"
                control={control}
                defaultValue={false}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        {...field}
                        size={masterLayout ? "small" : "medium"}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label={<Typography variant="body2">Free Shipping</Typography>}
                    labelPlacement="end"
                  />
                )}
              />

              <Controller
                name="shippingCostMultiply"
                control={control}
                defaultValue={false}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        {...field}
                        size={masterLayout ? "small" : "medium"}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        disabled={freeShipping}
                      />
                    }
                    label={<Typography variant="body2">Shipping cost multiply with quantity</Typography>}
                    labelPlacement="end"
                  />
                )}
              />
            </Box>
          </Grid>
        </>
      )}

      {/* Processing Fee */}
      <Grid inert={catalogListing ? "" : undefined} item xs={12}>
        <Box
          sx={{
            borderTop: `1px solid ${theme.palette.divider}`,
            paddingTop: 1.75,
            marginTop: 0.5,
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid inert={catalogListing ? "" : undefined} item xs={12}>
              <Controller
                name="processingFeeEnabled"
                control={control}
                defaultValue={true}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        size={masterLayout ? "small" : "medium"}
                        checked={Boolean(field.value)}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          field.onChange(checked);
                          if (checked) {
                            setValue(
                              "processingFeeName",
                              productDetails?.processing_fee_name || "Processing Fee",
                              { shouldValidate: true }
                            );
                            setValue(
                              "processingFee",
                              productDetails?.processing_fee !== undefined &&
                                productDetails?.processing_fee !== null
                                ? String(productDetails.processing_fee)
                                : "50",
                              { shouldValidate: true }
                            );
                          } else {
                            setValue("processingFeeName", "", { shouldValidate: true });
                            setValue("processingFee", "", { shouldValidate: true });
                          }
                        }}
                      />
                    }
                    label={<Typography variant="body2" fontWeight={600}>Processing fee</Typography>}
                  />
                )}
              />
            </Grid>

            <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
              <MTextField
                control={control}
                name="processingFeeName"
                label="Fee name"
                placeholder="Enter the fee name"
                required={processingFeeEnabled}
                disabled={!processingFeeEnabled}
              />
            </Grid>
            <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6}>
              <MTextField
                control={control}
                name="processingFee"
                label="Fee amount (shop currency)"
                placeholder="Enter the fee amount"
                required={processingFeeEnabled}
                disabled={!processingFeeEnabled}
              />
            </Grid>
          </Grid>
        </Box>
      </Grid>
    </Grid>
  );

  if (masterLayout) {
    return fieldsContent;
  }

  return (
    <Box
      sx={{
        backgroundColor: "white",
        border: `1px solid ${theme.palette.primary.main}`,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
      }}
    >
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        Pricing &amp; Others
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        {fieldsContent}
      </form>
    </Box>
  );
}

PricingAndOthers.propTypes = {
  catalogListing: PropTypes.bool,
  masterLayout: PropTypes.bool,
  control: PropTypes.object.isRequired,
  setValue: PropTypes.func.isRequired,
  hasVariationStock: PropTypes.bool,
  productType: PropTypes.string,
  productDetails: PropTypes.shape({
    price_currency: PropTypes.string,
    unit_price: PropTypes.number,
    minimum_order_qty: PropTypes.number,
    current_stock: PropTypes.number,
    discount_type: PropTypes.string,
    discount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    tax: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    tax_model: PropTypes.string,
    shipping_cost: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    shipping_days: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    is_multiply_qty: PropTypes.bool,
    is_shipping_available: PropTypes.bool,
    is_pickup_available: PropTypes.bool,
    free_shipping: PropTypes.bool,
    is_processing_fee: PropTypes.bool,
    processing_fee_name: PropTypes.string,
    processing_fee: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    product_type: PropTypes.shape({
      version: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    }),
  }),
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

export default PricingAndOthers;

