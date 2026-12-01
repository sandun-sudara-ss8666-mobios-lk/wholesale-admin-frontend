import { savedCurrencyOptions } from '../../../utils/exchangeRates.js';
import { apiGet } from '../../../api/apiManager.js';
import { showAlterToast } from '../../../utils/swalHelper.js';
import { Box, Checkbox, FormControlLabel, Grid, Switch, Typography, useTheme, } from "@mui/material";
import PropTypes from "prop-types";
import { Controller, useForm, useWatch } from "react-hook-form";
import MDropDown from "../../MarketDropDown/MDropDown";
import MTextField from "../../MarketTextField/MTextField";
import MultipleValuesCheckmarksDropDown from "../../MarketDropDown/MultipleValuesCheckmarksDropDown";
import { useEffect, useState } from "react";

function PricingAndOthers({
  catalogListing = false,
  control,
  setValue,
  hasVariationStock,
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
  const shippingMethod = useWatch({ control, name: "ShippingMethod" });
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
        Pricing & Others
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          <Grid inert={catalogListing ? "" : undefined} item xs={12} md={6}>
            <MDropDown control={control} name="price_currency" label="Product currency" options={[{ value: '', label: 'Use shop currency' }, ...currencyOptions]} placeholder={ratesLoading ? 'Loading saved currencies…' : 'Use shop currency'} disabled={ratesLoading} />
            {ratesFailed && <Typography variant="caption" color="error" component="p">Saved currencies could not be loaded. Reload the page to try again.</Typography>}
            {!ratesLoading && !ratesFailed && selectedCurrency && !currencyOptions.some(option => option.value === selectedCurrency) && <Typography variant="caption" color="error" component="p">The current currency ({selectedCurrency}) has no saved rate. Select a configured currency or use shop currency.</Typography>}
            <Typography variant="caption">Only currencies with saved super-admin rates are available. Variants, fixed product discounts and fixed product taxes use this currency. Shipping uses shop currency.</Typography>
          </Grid>
          {/* Unit Price */}
          <Grid item xs={12} md={6}>
            <MTextField
              control={control}
              name="unitPrice"
              label="Unit Price"
              placeholder="Enter Unit Price"
              required
            />
          </Grid>
          <Grid inert={catalogListing ? "" : undefined} item xs={12} md={6}>
            <MTextField
              control={control}
              name="comparePrice" // Changed name to be unique
              label="Compare-at Price"
              placeholder="Enter Compare Price"
            />
          </Grid>

          {/* Discount Type */}
          <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6} md={6}>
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
          <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6} md={6}>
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

          {productType != "1" && (
            <Grid inert={catalogListing ? "" : undefined} item xs={12} md={6}>
              <MTextField
                control={control}
                name="MinimumOrderQty"
                label="Minimum Order Qty"
                placeholder="Enter minimum order qty"
                required
              />
            </Grid>
          )}
          {productType != "1" && (
            <Grid inert={catalogListing ? "" : undefined} item xs={12} md={6}>
              <MTextField
                control={control}
                name="CurrentStockQty"
                label="Current Stock Qty"
                placeholder="Enter current stock qty"
                required
              />
            </Grid>
          )}

          <Grid inert={catalogListing ? "" : undefined} item xs={12} md={6} sx={{ display: 'flex', alignItems: "center", mt: 2 }}>
            <Controller
              name="TaxCalculation"
              control={control}
              defaultValue={"INCLUDE"}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      // checked when TaxCalculation is "INCLUDE"
                      checked={field.value === "INCLUDE"}
                      onChange={(e) => field.onChange(e.target.checked ? "INCLUDE" : "EXCLUDE")}
                      sx={{ "& .MuiSvgIcon-root": { fontSize: 28 } }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: "0.875rem" }}>
                      Include Tax
                    </Typography>
                  }
                />
              )}
            />
          </Grid>

          <Grid inert={catalogListing ? "" : undefined} item xs={12} md={6}>
            <MTextField
              control={control}
              name="TaxAmount"
              label="Tax (%)"
              placeholder="Enter Tax Percentage"
              required
            />
          </Grid>

          {productType != "1" && (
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
          )}

          {productType != "1" && (
            <>
              <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6} md={4}>
                <Controller
                  name="freeShipping"
                  control={control}
                  defaultValue={false}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Switch
                          {...field}
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label="Free Shipping"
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
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                          disabled={freeShipping}
                        />
                      }
                      label="Shipping cost multiply with quantity"
                      labelPlacement="end"
                    />
                  )}
                />
              </Grid>

              <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6} md={4}>
                <MTextField
                  control={control}
                  name="ShippingCost"
                  label="Shipping Cost"
                  placeholder="Enter Shipping Cost"
                  required
                  disabled={freeShipping}
                />
              </Grid>
              <Grid inert={catalogListing ? "" : undefined} item xs={12} sm={6} md={4}>
                <MTextField
                  control={control}
                  name="ShippingDays"
                  label="Shipping Days"
                  placeholder="Enter Shipping Days"
                  required
                />
              </Grid>
            </>
          )}

          <Grid inert={catalogListing ? "" : undefined} item xs={12}>
            <Box
              sx={{
                borderTop: `1px solid ${theme.palette.divider}`,
                paddingTop: 2,
                marginTop: 1,
              }}
            >
              <Grid container spacing={2}>
                <Grid inert={catalogListing ? "" : undefined} item xs={12} md={4}>
                  <Controller
                    name="processingFeeEnabled"
                    control={control}
                    defaultValue={true}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Switch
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
                        label="Processing fee"
                      />
                    )}
                  />
                </Grid>

                <Grid inert={catalogListing ? "" : undefined} item xs={12} md={4}>
                  <MTextField
                    control={control}
                    name="processingFeeName"
                    label="Fee name"
                    placeholder="Enter the fee name"
                    required={processingFeeEnabled}
                    disabled={!processingFeeEnabled}
                  />
                </Grid>
                <Grid inert={catalogListing ? "" : undefined} item xs={12} md={4}>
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

          {/*<Grid inert={catalogListing ? "" : undefined} item xs={12}>*/}
          {/*  <Box*/}
          {/*      sx={{*/}
          {/*        width: "100%",*/}
          {/*        height: 1.5,*/}
          {/*        backgroundColor: theme.palette.divider,*/}
          {/*        borderRadius: 1,*/}
          {/*      }}*/}
          {/*  />*/}
          {/*</Grid>*/}

          {/*<Grid inert={catalogListing ? "" : undefined} item xs={12} md={6}>*/}
          {/*  <MTextField*/}
          {/*      control={control}*/}
          {/*      name="CostPerItem"*/}
          {/*      label="Cost Per Item"*/}
          {/*      placeholder="Enter cost per item"*/}
          {/*  />*/}
          {/*</Grid>*/}
          {/*<Grid inert={catalogListing ? "" : undefined} item xs={12} md={6}>*/}
          {/*  <MTextField*/}
          {/*      control={control}*/}
          {/*      name="Profit"*/}
          {/*      label="Profit"*/}
          {/*      placeholder="Enter the profit"*/}
          {/*  />*/}
          {/*</Grid>*/}
        </Grid>
      </form>
    </Box>
  );
}

PricingAndOthers.propTypes = {
  catalogListing: PropTypes.bool,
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

