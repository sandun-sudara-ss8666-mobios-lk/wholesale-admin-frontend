import {
  Box,
  CircularProgress,
  FormControlLabel,
  Grid,
  IconButton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {Controller, useFieldArray, useFormContext, useWatch} from "react-hook-form";
import MultipleValuesDropDown from "../../MarketDropDown/MultipleValuesDropDown";
import ChipTextField from "../../MarketTextField/ChipTextField";
import MTextField from "../../MarketTextField/MTextField";
import {useCallback, useEffect, useRef, useState} from "react";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import {apiGet, apiPost} from "../../../api/apiManager";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import {useTheme} from "@mui/material/styles";
import {useMediaUserId} from "../../../hooks/useSpecialData";
import {confirmDialog} from "../../../utils/swalHelper.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function ProductVariationSetup({
                                 control,
                                 setValue,
                                 setVariationStock,
                                 productDetails,
                                 id,
                                 masterLayout = false,
                               }) {
  const theme = useTheme();
  const renderCount = useRef(0);

  // Increment render count
  renderCount.current += 1;

  const {
    watch,
    handleSubmit,
    formState: { errors },
    clearErrors,
  } = useFormContext();
  const [selectedValues, setSelectedValues] = useState([]);
  const [chipValues, setChipValues] = useState({});
  const [, setTableData] = useState([]);
  const [selectedImages, setSelectedImages] = useState({});
  const [options, setOptions] = useState([]);
  const [attributeNameMap, setAttributeNameMap] = useState({});
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const [initialAttributeIds, setInitialAttributeIds] = useState([]);
  const variationEdit = watch("variationedit");
  const userId = useMediaUserId();
  const priceOptional = useWatch({control, name: "priceOptional"});

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false);
    }
  }, [userId]);

  const {fields} = useFieldArray({
    control,
    name: "combinations",
  });

  const combinations = useWatch({
    control,
    name: "combinations",
    defaultValue: [],
  });

  useEffect(() => {
    const fetchAttributes = async () => {
      try {
        const response = await apiGet({ path: "/attribute/all" });
        if (response.status === 200 || response.status === 201) {
          if (response.data && response.data.data) {
            const attributes = response.data.data.map((attribute) => ({
              value: attribute.id.toString(),
              label: attribute.name,
            }));
            setOptions(attributes);

            const nameMap = response.data.data.reduce((acc, attribute) => {
              acc[attribute.id.toString()] = attribute.name;
              return acc;
            }, {});

            setAttributeNameMap(nameMap);
          } else {
            console.error(
                "Unexpected response structure (Attributes):",
                response.data
            );
          }
        } else {
          console.error(
              "API call failed with status (Attributes):",
              response.status
          );
        }
      } catch (error) {
        console.error("Error fetching attributes:", error);
      }
    };

    fetchAttributes();
  }, []);

  useEffect(() => {
    if (selectedValues.length === 0) {
      setTableData([]);
      setValue("combinations", []);
    }
  }, [selectedValues, setValue]);

  useEffect(() => {
    if (
        productDetails &&
        productDetails.attributeValue &&
        productDetails.attributeValue.length > 0 &&
        Object.keys(attributeNameMap).length > 0
    ) {
      const initialChipValues = {};
      const initialSelectedValues = [];
      productDetails.attributeValue.forEach((av) => {
        const attributeId = av.attribute.id.toString();
        if (initialChipValues[attributeId]) {
          initialChipValues[attributeId].push(av.value);
        } else {
          initialChipValues[attributeId] = [av.value];
          initialSelectedValues.push(attributeId);
        }
      });
      setChipValues(initialChipValues);
      setSelectedValues(initialSelectedValues);
      setInitialAttributeIds(initialSelectedValues); // Store initial attribute IDs
      setValue(
          "attributeValues",
          Object.entries(initialChipValues).map(([attributeId, values]) => ({
            attributeId,
            values,
          }))
      );
      setValue("attributes", initialSelectedValues);
    }
  }, [productDetails, setValue, attributeNameMap, options]);

  const onSubmit = (data) => {
    console.log(data);
  };

  const generateVariations = useCallback((chipValues, productDetails) => {
    let variations = [];
    if (
        selectedValues.length > 0 &&
        selectedValues.some((attrId) => (chipValues[attrId] || []).length > 0)
    ) {
      const currentCombinations = watch("combinations") || [];
      const attributeValues = selectedValues.map(
          (attrId) => chipValues[attrId] || []
      );
      const generateCombinations = (
          currentCombination,
          remainingAttributes
      ) => {
        if (remainingAttributes.length === 0) {
          const attributeVariation = currentCombination.join("-");
          const existingCombination = currentCombinations.find(
              (comb) => comb.attributeVariation === attributeVariation
          );
          variations.push({
            sl: variations.length + 1,
            attributeVariation,
            price: existingCombination?.price || 0,
            sku: existingCombination?.sku || "",
            stock: existingCombination?.stock ?? "",
            image: existingCombination?.image || "",
          });
        } else {
          const [currentAttribute, ...restAttributes] = remainingAttributes;
          currentAttribute.forEach((chip) => {
            generateCombinations([...currentCombination, chip], restAttributes);
          });
        }
      };

      generateCombinations([], attributeValues);
    } else if (productDetails?.combination) {
      variations = productDetails.combination.map((comb, index) => ({
        sl: index + 1,
        attributeVariation: comb.variation,
        price: comb.price || 0,
        sku: comb.sku || "",
        stock: comb.stock ?? "",
        image: comb.image || "",
      }));
    } else {
      variations = [];
    }
    return variations;
  }, [selectedValues, watch]);

  // Memoize the variations update function
  const updateVariationsEffect = useCallback(() => {
    const variations = generateVariations(chipValues, productDetails);
    const currentCombinations = watch("combinations") || [];

    // Only update if variations have actually changed
    const hasChanged = JSON.stringify(currentCombinations) !== JSON.stringify(variations);

    if (hasChanged) {
      setTableData(variations);
      setValue("combinations", variations, {shouldValidate: false});
    }
  }, [chipValues, productDetails, generateVariations, watch, setValue]);

  useEffect(() => {
    updateVariationsEffect();
  }, [updateVariationsEffect]);

  useEffect(() => {
    const totalStock = combinations.reduce(
        (sum, variation) => sum + (Number(variation.stock) || 0),
        0
    );
    // Only update stock if there are combinations
    if (combinations.length > 0) {
      setValue("CurrentStockQty", totalStock);
      setVariationStock(totalStock > 0);
    } else {
      setVariationStock(false); // No variations, so variation stock is irrelevant
    }
  }, [combinations, setValue, setVariationStock]);

  // Update chip values and form state when chips change.
  const handleChipChange = useCallback((value, chips) => {
    setChipValues((prev) => {
      // Check if the chips have actually changed
      const prevChips = prev[value] || [];
      const hasChanged = JSON.stringify(prevChips) !== JSON.stringify(chips);

      if (!hasChanged) {
        return prev; // Return previous state to prevent re-render
      }

      const updated = { ...prev, [value]: chips };

      // Update form values
      setValue(
          "attributeValues",
          Object.entries(updated).map(([attributeId, values]) => ({
            attributeId,
            values,
          })),
          {shouldValidate: false}
      );
      return updated;
    });
  }, [setValue]);

  // Handle attribute selection changes and check for new attributes
  const handleAttributeChange = async (newValues) => {
    // If all attributes are removed, clear everything
    if (newValues.length === 0) {
      setSelectedValues([]);
      setValue("attributes", []);
      setChipValues({});
      setTableData([]);
      setSelectedImages({});
      setValue("attributeValues", []);
      setValue("combinations", []);
      return true;
    }

    // Check if this is an update mode and new attributes are being added
    if (id && initialAttributeIds.length > 0) {
      const newAttributeIds = newValues.filter(
          (attrId) => !initialAttributeIds.includes(attrId)
      );

      if (newAttributeIds.length > 0) {
        const result = await confirmDialog({
          title: 'New Attribute Detected!',
          text: 'You are adding new attribute(s) to an existing product. Important: Adding new attributes will require you to re-add all variation values and recreate the variation table. Do you want to proceed?',
          icon: 'warning',
          confirmButtonText: 'Yes, proceed',
          cancelButtonText: 'Cancel',
          customClass: { container: 'swal-high-zindex' },
          didOpen: () => document.activeElement?.blur(),
        });

        if (result.isConfirmed) {
          // Batch all state updates together to prevent multiple re-renders
          setChipValues({});
          setTableData([]);
          setSelectedImages({});

          // Update selected attributes first
          setSelectedValues(newValues);

          // Then update form values in one go
          setValue("attributes", newValues, {shouldValidate: false});
          setValue("attributeValues", [], {shouldValidate: false});
          setValue("combinations", [], {shouldValidate: false});

          // Show info dialog after state updates are complete
          setTimeout(() => {
            Swal.fire({
              title: "Please Re-add Values",
              text: "Now add values for all attributes and recreate the variation table.",
              icon: "info",
              confirmButtonColor: theme.palette.primary.main,
              customClass: {
                container: 'swal-high-zindex'
              }
            });
          }, 100);

          return true;
        } else {
          // Revert to previous selection
          return false;
        }
      } else {
        // No new attributes, just update normally
        setSelectedValues(newValues);
        setValue("attributes", newValues);
      }
    } else {
      // Not in update mode, update normally
      setSelectedValues(newValues);
      setValue("attributes", newValues);
    }

    return true;
  };

  // Memoize the update function to prevent unnecessary re-renders
  const updateChipValuesEffect = useCallback(() => {
    setChipValues((prev) => {
      const filtered = {};
      selectedValues.forEach((attrId) => {
        if (prev[attrId]) filtered[attrId] = prev[attrId];
      });

      // If no attributes are selected, also clear attributeValues and combinations
      if (selectedValues.length === 0) {
        setValue("attributeValues", []);
        setValue("combinations", []);
      } else {
        // Update attributeValues based on filtered chip values
        const newAttributeValues = Object.entries(filtered).map(([attributeId, values]) => ({
          attributeId,
          values,
        }));

        // Only update if the values have actually changed
        const currentAttributeValues = watch("attributeValues") || [];
        const hasChanged = JSON.stringify(currentAttributeValues) !== JSON.stringify(newAttributeValues);

        if (hasChanged) {
          setValue("attributeValues", newAttributeValues);
        }
      }

      return filtered;
    });
  }, [selectedValues, setValue, watch]);

  useEffect(() => {
    updateChipValuesEffect();
  }, [updateChipValuesEffect]);

  const handleImageChange = async (index, event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large. Please upload a file under 2MB.");
        return;
      }
      if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
        alert("Invalid file type. Only jpg, jpeg, and png are allowed.");
        return;
      }
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        setSelectedImages((prev) => ({ ...prev, [index]: reader.result }));
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "brand");

        try {
          const response = await apiPost({
            path: `/media/upload?vendor_id=${userId}`,
            requestBody: formData,
            headers: { "Content-Type": "multipart/form-data" },
          });
          setValue(`combinations[${index}].image`, response.data.data, {
            shouldValidate: true,
          });
          clearErrors(`combinations[${index}].image`);
        } catch (error) {
          console.error("Error uploading image:", error);
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChipDeleteConfirmation = async (chipToDelete, attributeId) => {
    if (id && productDetails) {
      const result = await confirmDialog({
        title: 'Are you sure?',
        text: 'This will update the variations',
        icon: 'warning',
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        customClass: { container: 'swal-high-zindex' },
        didOpen: () => document.activeElement?.blur(),
      });

      if (result.isConfirmed) {
        // Only remove the specific chip
        setChipValues((prev) => {
          const updated = {...prev};
          if (updated[attributeId]) {
            updated[attributeId] = updated[attributeId].filter(
                (chip) => chip !== chipToDelete
            );
          }
          return updated;
        });
        return true;
      }
      return false;
    }
    return true;
  };

  if (isLoadingUserId) {
    return (
        <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: masterLayout ? 140 : "100vh",
            }}
        >
          <CircularProgress size={masterLayout ? 24 : 40}/>
        </Box>
    );
  }

  const variationFields = (
    <>
      <Grid container spacing={2} sx={{marginBottom: 2}}>
              {/* Select Attributes */}
              <Grid item xs={12}>
                <Controller
                    name="attributes"
                    control={control}
                    render={({field}) => (
                        <MultipleValuesDropDown
                            {...field}
                            control={control}
                            name="attributes"
                            label="Select Attributes"
                            options={options}
                            placeholder="Select Attributes"
                            fullWidth
                            selectedValues={selectedValues}
                            onBeforeChipDelete={handleChipDeleteConfirmation}
                            setSelectedValues={async (values) => {
                              const shouldProceed = await handleAttributeChange(values);
                              if (shouldProceed !== false) {
                                // Update happens in handleAttributeChange
                              } else {
                                // Revert to previous value
                                field.onChange(selectedValues);
                              }
                            }}
                        />
                    )}
                />
              </Grid>

              {/* Render ChipTextFields */}
              {selectedValues.map((value) => (
                  <Grid item xs={12} sm={6} md={6} key={value}>
                    <Controller
                        name={`${value}_text`}
                        control={control}
                        render={({field}) => (
                            <ChipTextField
                                {...field}
                                control={control}
                                name={`${value}_text`}
                                label={`Enter ${attributeNameMap[value]}`}
                                fullWidth
                                onChipChange={(chips) => {
                                  handleChipChange(value, chips);
                                }}
                                onBeforeChipDelete={(chipToDelete) =>
                                    handleChipDeleteConfirmation(chipToDelete, value)
                                }
                                value={chipValues[value] || []}
                                key={`chip-field-${value}`}
                            />
                        )}
                    />
                  </Grid>
              ))}
            </Grid>
            {/* Variation Table */}
            {selectedValues.length > 0 &&
                Object.values(chipValues).some((chips) => chips.length > 0) &&
                fields.length > 0 && (
                    <TableContainer sx={{ overflowX: "auto" }}>
                      <Table sx={{ minWidth: 720 }}>
                        <TableHead>
                          <TableRow>
                            <TableCell>SL</TableCell>
                            <TableCell>Attribute Variation</TableCell>
                            <TableCell>
                              Variation Wise Price{" "}
                              {!priceOptional ? (
                                  <span style={{color: "red"}}>*</span>
                              ) : null}
                            </TableCell>
                            <TableCell>SKU</TableCell>
                            <TableCell>Variation Wise Stock <span style={{color: "red"}}>*</span></TableCell>
                            <TableCell>
                              Image <span style={{color: "red"}}>*</span>
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {fields.map((field, index) => (
                              <TableRow key={field.id}>
                                <TableCell>{index + 1}</TableCell>
                                <TableCell>
                                  <Controller
                                      name={`combinations[${index}].attributeVariation`}
                                      control={control}
                                      render={({fieldState: {error}}) => (
                                          <>
                                            <span>{field.attributeVariation}</span>
                                            {error && (
                                                <Typography color="error" variant="caption">
                                                  {error.message}
                                                </Typography>
                                            )}
                                          </>
                                      )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Controller
                                      name={`combinations[${index}].price`}
                                      control={control}
                                      render={({field, fieldState: {error}}) => {
                                        const handlePriceChange = (event) => {
                                          const raw = event.target.value;
                                          const sanitized =
                                              raw.replace(/^0+(?=\d)/, "") || (raw === "" ? "" : "0");
                                          field.onChange(sanitized);
                                        };

                                        return (
                                            <MTextField
                                                {...field}
                                                fullWidth
                                                error={!!error}
                                                helperText={error?.message}
                                                required={!priceOptional}
                                                disabled={priceOptional}
                                                onChange={handlePriceChange}
                                            />
                                        );
                                      }}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Controller
                                      name={`combinations[${index}].sku`}
                                      control={control}
                                      render={({field, fieldState: {error}}) => (
                                          <MTextField
                                              {...field}
                                              fullWidth
                                              error={!!error}
                                              helperText={error?.message}
                                          />
                                      )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Controller
                                      name={`combinations[${index}].stock`}
                                      control={control}
                                      render={({field, fieldState: {error}}) => (
                                          <MTextField
                                              {...field}
                                              fullWidth
                                              error={!!error}
                                              helperText={error?.message}
                                          />
                                      )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Box sx={{display: "flex", alignItems: "center"}}>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(event) =>
                                            handleImageChange(index, event)
                                        }
                                        style={{display: "none"}}
                                        id={`image-upload-${index}`}
                                    />
                                    <label htmlFor={`image-upload-${index}`}>
                                      <IconButton color="primary" component="span">
                                        <PhotoCamera/>
                                      </IconButton>
                                    </label>
                                    {isUploading && (
                                        <CircularProgress size={24} sx={{ml: 1}}/>
                                    )}
                                    {selectedImages[index] || field.image ? (
                                        <img
                                            src={
                                                selectedImages[index] ||
                                                `${BASE_URL}/media/${field.image}?type=brand`
                                            }
                                            alt="variation"
                                            style={{
                                              width: "50px",
                                              height: "50px",
                                              marginLeft: "10px",
                                            }}
                                        />
                                    ) : null}
                                    <Controller
                                        name={`combinations[${index}].image`}
                                        control={control}
                                        render={({fieldState: {error}}) =>
                                            error && (
                                                <Typography color="error" variant="caption">
                                                  {error.message}
                                                </Typography>
                                            )
                                        }
                                    />
                                  </Box>
                                </TableCell>
                              </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      {errors.combinations && (
                          <Typography color="error" variant="caption" sx={{p: 2}}>
                            {errors.combinations.message}
                          </Typography>
                      )}
                    </TableContainer>
                )}
    </>
  );

  if (masterLayout) {
    return (
      <Box>
        {id != null && (
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 1.5, px: 1.5, py: 0.75, borderRadius: 1.5, bgcolor: "#F8FAFC", border: "1px solid #E2E8F0" }}>
            <Typography variant="body2" fontWeight={600} color="#334155">
              Enable Variation Editing
            </Typography>
            <Controller
              name="variationedit"
              control={control}
              defaultValue={false}
              render={({ field }) => (
                <Switch
                  {...field}
                  size="small"
                  checked={Boolean(field.value)}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />
          </Box>
        )}
        <Box
          sx={{
            opacity: (!id && !variationEdit) || (id && variationEdit) ? 1 : 0.5,
            pointerEvents: (!id && !variationEdit) || (id && variationEdit) ? "auto" : "none",
          }}
        >
          {variationFields}
        </Box>
      </Box>
    );
  }

  return (
      <Box
          sx={{
            backgroundColor: "white",
            border: `1px solid ${theme.palette.primary.main}`, // Keeps original styling
            boxShadow: 1,
            borderRadius: 2,
            padding: 2,
          }}
      >
        <Grid
            container
            item
            xs={12}
            sx={{alignItems: "center", marginBottom: 2}}
        >
          <Grid item xs={id != null ? 9 : 12} sm={6} md={3} sx={{ pr: { xs: 1, md: 0 } }}>
            <Typography variant="h6" color="textPrimary">
              Product Variation Setup
            </Typography>
          </Grid>
          {id != null && (
              <Grid item xs={3} sm={6} md={3}>
                <Controller
                    name="variationedit"
                    control={control}
                    defaultValue={false}
                    render={({field}) => (
                        <FormControlLabel
                            label=""
                            control={
                              <Switch
                                  {...field}
                                  checked={field.value}
                                  onChange={(e) => {
                                    field.onChange(e.target.checked);
                                  }}
                              />
                            }
                        />
                    )}
                />
              </Grid>
          )}
        </Grid>

        <Box
            sx={{
              opacity: (!id && !variationEdit) || (id && variationEdit) ? 1 : 0.5,
              pointerEvents:
                  (!id && !variationEdit) || (id && variationEdit) ? "auto" : "none",
            }}
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            {variationFields}
          </form>
        </Box>
      </Box>
  );
}

ProductVariationSetup.propTypes = {
  control: PropTypes.object.isRequired,
  setValue: PropTypes.func.isRequired,
  setVariationStock: PropTypes.func.isRequired,
  productDetails: PropTypes.object,
  variationEdit: PropTypes.bool,
  masterLayout: PropTypes.bool,
  id: PropTypes.any,
};

export default ProductVariationSetup;

