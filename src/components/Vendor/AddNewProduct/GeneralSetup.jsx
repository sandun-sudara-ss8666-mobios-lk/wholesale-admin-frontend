import {
  Box,
  Typography,
  Grid,
  FormControlLabel,
  Switch,
  CircularProgress,
  useTheme,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import MSearchableDropdown from "../../MarketDropDown/MSearchableDropdown";
import MDropDown from "../../MarketDropDown/MDropDown";
import MTextField from "../../MarketTextField/MTextField";
import ChipTextFieldSTag from "../../MarketTextField/ChipTextFieldSTag";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../../api/apiManager";
import { useUserId } from "../../../hooks/useUserData";

function GeneralSetup({ catalogMode = false, control, productType, productDetails, setValue, id }) {
  const { handleSubmit } = useForm();
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState([]);
  const [subSubCategoryOptions, setSubSubCategoryOptions] = useState([]);
  const [subSubSubCategoryOptions, setSubSubSubCategoryOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [selectedSubSubCategory, setSelectedSubSubCategory] = useState(null);
  const [showBadgeLabel, setShowBadgeLabel] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewProductBadge, setShowNewProductBadge] = useState(false);
  const [showFeatureProduct, setShowFeatureProduct] = useState(false);
  const userId = useUserId();
  const theme = useTheme();

  // Fetch categories and brands on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiPost({
          path: "/categories/list",
          requestBody: {},
        });
        if (response.status === 200 || response.status === 201) {
          const categories = response.data.data.map((category) => ({
            value: category.id,
            label: category.name,
          }));
          setCategoryOptions(categories);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    const fetchBrands = async () => {
      try {
        const response = await apiGet({ path: "/brands/list" });
        if (response.status === 200 || response.status === 201) {
          const brands = response.data.data.map((brand) => ({
            value: brand.id,
            label: brand.name || `Brand ${brand.id}`,
          }));
          setBrandOptions(brands);
        }
      } catch (error) {
        console.error("Error fetching brands:", error);
      }
    };

    fetchCategories();
    fetchBrands();
  }, []);

  // Fetch subscription plan details
  useEffect(() => {
    const fetchSubscriptionPlan = async () => {
      if (userId) {
        try {
          const response = await apiPost({
            path: "/vendor/view",
            requestBody: { id: userId },
          });
          setShowNewProductBadge(
            response.data.data.subscriptionPlan.new_product_count > 0
          );
          setShowFeatureProduct(
            response.data.data.subscriptionPlan.feature_product_count > 0
          );
        } catch (error) {
          console.error("Error fetching subscription plan:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    if (catalogMode) {
      setShowNewProductBadge(true);
      setShowFeatureProduct(true);
      setIsLoading(false);
    } else fetchSubscriptionPlan();
  }, [userId, catalogMode]);

  // Fetch sub-categories when a category is selected
  useEffect(() => {
    const fetchSubCategories = async () => {
      if (!selectedCategory) return;
      try {
        const response = await apiPost({
          path: "/sub-category/list",
          requestBody: { category_id: selectedCategory.value },
        });
        if (response.status === 200 || response.status === 201) {
          const subCategories = response.data.data.map((subCategory) => ({
            value: subCategory.id,
            label: subCategory.name,
          }));
          setSubCategoryOptions(subCategories);
        }
      } catch (error) {
        console.error("Error fetching subcategories:", error);
      }
    };

    fetchSubCategories();
  }, [selectedCategory]);

  // Fetch sub-sub-categories when a sub-category is selected
  useEffect(() => {
    const fetchSubSubCategories = async () => {
      if (!selectedSubCategory) return;
      try {
        const response = await apiPost({
          path: "/sub-sub-category/list",
          requestBody: { sub_category_id: selectedSubCategory },
        });
        if (response.status === 200 || response.status === 201) {
          const subSubCategories = response.data.data.map((subSubCategory) => ({
            value: subSubCategory.id,
            label: subSubCategory.name,
          }));
          setSubSubCategoryOptions(subSubCategories);
        }
      } catch (error) {
        console.error("Error fetching sub-subcategories:", error);
      }
    };

    fetchSubSubCategories();
  }, [selectedSubCategory]);

  // Fetch sub-sub-sub-categories when a sub-sub-category is selected
  useEffect(() => {
    const fetchSubSubSubCategories = async () => {
      if (!selectedSubSubCategory) return;
      try {
        const response = await apiPost({
          path: "/sub-sub-sub-category/list",
          requestBody: { sub_sub_category_id: selectedSubSubCategory },
        });
        if (response.status === 200 || response.status === 201) {
          const subSubSubCategories = response.data.data.map(
            (subSubSubCategory) => ({
              value: subSubSubCategory.id,
              label: subSubSubCategory.name,
            })
          );
          setSubSubSubCategoryOptions(subSubSubCategories);
        }
      } catch (error) {
        console.error("Error fetching sub-sub-subcategories:", error);
      }
    };

    fetchSubSubSubCategories();
  }, [selectedSubSubCategory]);

  // Prepopulate the dropdowns if editing an existing product
  useEffect(() => {
    if (productDetails && id) {
      // Category
      const categoryObj = {
        value: productDetails.category.id,
        label: productDetails.category.name,
      };
      setValue("category", categoryObj);
      setSelectedCategory(categoryObj);

      // Sub Category (if available)
      if (productDetails.sub_category) {
        const subCategoryObj = {
          value: productDetails.sub_category.id,
          label: productDetails.sub_category.name,
        };
        setValue("subCategory", subCategoryObj);
        // Our onChange extracts only the id, so we store that
        setSelectedSubCategory(productDetails.sub_category.id);
      }

      // Sub Sub Category (if available)
      if (productDetails.sub_sub_category) {
        const subSubCategoryObj = {
          value: productDetails.sub_sub_category.id,
          label: productDetails.sub_sub_category.name,
        };
        setValue("subSubCategory", subSubCategoryObj);
        setSelectedSubSubCategory(productDetails.sub_sub_category.id);
      }

      // Sub Sub Sub Category (if available)
      if (productDetails.sub_sub_sub_category) {
        const subSubSubCategoryObj = {
          value: productDetails.sub_sub_sub_category.id,
          label: productDetails.sub_sub_sub_category.name,
        };
        setValue("subSubSubCategory", subSubSubCategoryObj);
      }

      // Brand (if available)
      if (productDetails.brand) {
        const brandObj = {
          value: productDetails.brand.id,
          label: productDetails.brand.name,
        };
        setValue("brand", brandObj);
      }

      // Product SKU
      if (productDetails.sku) {
        setValue("productSKU", productDetails.sku);
      }

      // Unit
      if (productDetails.unit) {
        setValue("unit", productDetails.unit);
      }

      //search tag
      if (productDetails.search_tag) {
        const searchTags = productDetails.search_tag
          .split(",")
          .map((tag) => tag.trim());
        setValue("searchtags", searchTags);
      }

      // New Product Badge
      if (productDetails.is_new_product === "Y") {
        setValue("NewProductBadge", productDetails.is_new_product);
        setValue("BadgeLabel", productDetails.badge_label);
        setShowBadgeLabel(true);
      }

      // Feature Product
      if (productDetails.is_featured) {
        setValue("FeatureProduct", productDetails.is_featured);
      }

      // Clearance Sale
      if (productDetails.is_stock_clearance) {
        setValue("ClearanceSale", productDetails.is_stock_clearance);
      }
    }
  }, [productDetails, setValue]);

  const onSubmit = (data) => {
    console.log("add new product data", data);
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }
  //  backgroundColor: "white",
  //       boxShadow: 1,
  //       border: `1px solid ${theme.palette.primary.main}`,
  //       borderRadius: 2,
  //       padding: 2,

  return (
    <Box
      sx={{
        backgroundColor: "white",
        boxShadow: 1,
        border: `1px solid ${theme.palette.primary.main}`,
        borderRadius: 2,
        padding: 2,
      }}
    >
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        General Setup
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          {/* Category Dropdown */}
          <Grid item xs={12}>
            <MSearchableDropdown
              control={control}
              label="Category"
              name="category"
              options={categoryOptions}
              placeholder="Select Category"
              fullWidth
              required
              onChange={(value) => {
                setSelectedCategory(value);
                // When category changes, clear dependent fields if needed
                setValue("subCategory", null);
                setValue("subSubCategory", null);
                setValue("subSubSubCategory", null);
                console.log("category selection changed: ", value);
              }}
            />
          </Grid>

          {/* Sub Category Dropdown - ADDED (WAS MISSING!) */}
          <Grid item xs={12} md={6}>
            <MSearchableDropdown
              control={control}
              label="Sub Category"
              name="subCategory"
              options={subCategoryOptions}
              placeholder="Select Sub Category"
              fullWidth
              required
              onChange={(value) => {
                setSelectedSubCategory(value?.value || null);
                // Clear dependent fields when sub-category changes
                setValue("subSubCategory", null);
                setValue("subSubSubCategory", null);
              }}
            />
          </Grid>

          {/* Sub Category Dropdown */}
          <Grid item xs={12} md={6}>
            <MSearchableDropdown
              control={control}
              // label="Sub Category"
              label="Brand"
              name="brand"
              options={brandOptions}
              placeholder="Select Brand"
              fullWidth
              required
              onChange={(value) => {
                // Our onChange extracts the id from the selected option
                setSelectedSubCategory(value?.value || null);
                console.log("brand selected : ", value);
              }}
            />
          </Grid>

          {/* Sub Sub Category Dropdown */}
          {productType == "1" && (
            <Grid item xs={12} md={6}>
              <MSearchableDropdown
                control={control}
                label="Product type"
                name="subSubCategory"
                options={subSubCategoryOptions}
                placeholder="Physical"
                fullWidth
                onChange={(value) =>
                  setSelectedSubSubCategory(value?.value || "")
                }
              />
            </Grid>
          )}

          {/* Product SKU */}
          {productType == "2" && (
            <Grid item xs={12} md={6}>
              <MTextField
                control={control}
                name="productSKU"
                label="Product SKU"
                placeholder="Enter Product SKU"
              />
            </Grid>
          )}

          {/* Sub Sub Sub Category Dropdown */}
          {productType != "2" && (
            <Grid item xs={12}>
              <MSearchableDropdown
                control={control}
                label="Search tags"
                name="subSubSubCategory"
                options={subSubSubCategoryOptions}
                placeholder="Enter Tag"
                fullWidth
              />
            </Grid>
          )}
          {/* Search Tags */}
          {productType != "1" && (
            <Grid item xs={12}>
              {/* <ChipTextFieldSTag   control={control} name="searchtags" label="Search Tags"  onChipChange={(chips) => console.log(chips)}/> */}
              <Controller
                control={control}
                name="searchtags"
                defaultValue={[]}
                render={({ field: { value, onChange, ...fieldRest } }) => (
                  <ChipTextFieldSTag
                    value={value}
                    // onChipChange={onChange}
                    onChipChange={(chips) => console.log(chips)}
                    control={control}
                    name="searchtags"
                    label="Keywords (Characters must be 100 or fewer)"
                    {...fieldRest}
                  />
                )}
              />
            </Grid>
          )}

          {/* Unit Dropdown */}
          {productType != "1" && (
            <Grid item xs={6}>
              <MDropDown
                control={control}
                label="Unit"
                name="unit"
                options={[
                  { value: "piece", label: "Piece" },
                  { value: "gram", label: "Gram" },
                  { value: "kilogram", label: "Kilogram" },
                  { value: "liter", label: "Liter" },
                  { value: "milliliter", label: "Milliliter" },
                  { value: "box", label: "Box" },
                  { value: "bottle", label: "Bottle" },
                  { value: "packet", label: "Packet" },
                  { value: "can", label: "Can" },
                  { value: "dozen", label: "Dozen" },
                  { value: "each", label: "Each" },
                ]}
                placeholder="Select Unit"
                fullWidth
                required
              />
            </Grid>
          )}

          {/* Brand Dropdown */}
          {productType != "1" && <Grid item xs={6}></Grid>}

          {/* New Product Badge */}
          {showNewProductBadge && (
            <Grid item xs={6} md={4}>
              <Controller
                name="NewProductBadge"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        {...field}
                        checked={field.value === "Y"}
                        onChange={(e) => {
                          field.onChange(e.target.checked ? "Y" : "N");
                          setShowBadgeLabel(e.target.checked);
                        }}
                      />
                    }
                    label="New Product Badge"
                    labelPlacement="end"
                  />
                )}
              />
            </Grid>
          )}

          {/* Badge Label Dropdown */}
          {showBadgeLabel && (
            <Grid item xs={4} sm={6} md={4}>
              <MDropDown
                control={control}
                label="Badge Label"
                name="BadgeLabel"
                options={[
                  { value: "NEW", label: "New" },
                  { value: "UPDATED", label: "Updated" },
                ]}
                placeholder="Select Badge Label"
                fullWidth
                required
              />
            </Grid>
          )}

          {/* Feature Product  */}
          {showFeatureProduct && (
            <Grid item xs={6} md={4}>
              <Controller
                name="FeatureProduct"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        {...field}
                        checked={field.value === "Y"}
                        onChange={(e) => {
                          field.onChange(e.target.checked ? "Y" : "N");
                        }}
                      />
                    }
                    label="Is Feature Product "
                    labelPlacement="end"
                  />
                )}
              />
            </Grid>
          )}

          {/* Clearance Sale */}
          <Grid item xs={6} md={4}>
            <Controller
              name="ClearanceSale"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      {...field}
                      checked={field.value === "Y"}
                      onChange={(e) => {
                        field.onChange(e.target.checked ? "Y" : "N");
                      }}
                    />
                  }
                  label="Clearance Sale"
                  labelPlacement="end"
                />
              )}
            />
          </Grid>
        </Grid>
      </form>
    </Box>
  );
}

GeneralSetup.propTypes = {
  catalogMode: PropTypes.bool,
  control: PropTypes.object.isRequired,
  productType: PropTypes.string.isRequired,
  productDetails: PropTypes.object,
  setValue: PropTypes.func.isRequired,
  id: PropTypes.string,
};

export default GeneralSetup;
