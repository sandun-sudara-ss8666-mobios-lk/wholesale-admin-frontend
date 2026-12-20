import {useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {Box, Button, CircularProgress, Grid, Typography} from "@mui/material";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import {apiPost} from "../../../../api/apiManager";
import MTextField from "../../../../components/MarketTextField/MTextField";
import MDropDown from "../../../../components/MarketDropDown/MDropDown";
import {showAlterToast} from "../../../../utils/swalHelper.js";
import subSubSubCategorySchema from "../../../../schema/CategorySetup/subSubSubCategorySchema";
import CategoryBannerTable from "../../../../components/CategorySetup/CategoryBannerTable";

function EditSubSubSubCategory() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [subSubSubCategory] = useState(state?.subSubSubCategory || null);
    const [mainCategoryOptions, setMainCategoryOptions] = useState([]);
    const [subCategoryOptions, setSubCategoryOptions] = useState([]);
    const [subSubCategoryOptions, setSubSubCategoryOptions] = useState([]);
    const [priorityOptions, setPriorityOptions] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [banners, setBanners] = useState([]);

    const {
        control,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(subSubSubCategorySchema),
        defaultValues: {
            subSubSubCategoryName: "",
            mainCategory: "",
            subCategory: "",
            subSubCategory: "",
            priority: "",
        },
    });


    const selectedMainCategory = watch("mainCategory");
    const selectedSubCategory = watch("subCategory");
    const selectedSubSubCategory = watch("subSubCategory");

    // Fetch main categories
    useEffect(() => {
        const fetchMainCategories = async () => {
            try {
                const response = await apiPost({ path: "/categories/list" });
                if (response.data.status === 200) {
                    const options = response.data.data.map((category) => ({
                        value: category.id,
                        label: category.name,
                    }));
                    setMainCategoryOptions(options);
    
                    // Set main category after options load
                    if (subSubSubCategory) {
                        const mainCat = options.find(
                            (opt) => opt.label.trim() === subSubSubCategory.categoryName.trim()
                        );
                        if (mainCat) setValue("mainCategory", mainCat.value);
                    }
                }
            } catch (error) {
                console.error("Error fetching main categories:", error);
            }
        };
        fetchMainCategories();
    }, [subSubSubCategory, setValue]);    

    // Fetch sub-categories when main category changes
    useEffect(() => {
        const fetchSubCategories = async () => {
            if (!selectedMainCategory) return;
    
            try {
                const response = await apiPost({
                    path: "/sub-category/list",
                    requestBody: { category_id: Number(selectedMainCategory) },
                });
    
                if (response.data.status === 200) {
                    const options = response.data.data.map((subCat) => ({
                        value: subCat.id,
                        label: subCat.name,
                    }));
                    setSubCategoryOptions(options);
    
                    if (subSubSubCategory) {
                        const subCat = options.find(
                            (opt) => opt.label.trim() === subSubSubCategory.subCategoryName.trim()
                        );
                        if (subCat) setValue("subCategory", subCat.value);
                    }
                }
            } catch (error) {
                console.error("Error fetching sub-categories:", error);
            }
        };
        fetchSubCategories();
    }, [selectedMainCategory, subSubSubCategory, setValue]);  

    // Fetch sub-sub-categories when sub-category changes
    useEffect(() => {
        const fetchSubSubCategories = async () => {
            if (!selectedSubCategory) return;
    
            try {
                const response = await apiPost({
                    path: "/sub-sub-category/list",
                    requestBody: { sub_category_id: Number(selectedSubCategory) },
                });
    
                if (response.data.status === 200) {
                    const options = response.data.data.map((subSubCat) => ({
                        value: subSubCat.id,
                        label: subSubCat.name,
                    }));
                    setSubSubCategoryOptions(options);
    
                    if (subSubSubCategory) {
                        const subSubCat = options.find(
                            (opt) => opt.label.trim() === subSubSubCategory.subSubCategoryName.trim()
                        );
                        if (subSubCat) setValue("subSubCategory", subSubCat.value);
                    }
                }
            } catch (error) {
                console.error("Error fetching sub-sub-categories:", error);
            }
        };
        fetchSubSubCategories();
    }, [selectedSubCategory, subSubSubCategory, setValue]);  

    // Fetch priorities when sub-sub-category changes
    useEffect(() => {
        const fetchPriorities = async () => {
          if (!selectedSubSubCategory) return;
  
          try {
              const response = await apiPost({
                  path: "/sub-sub-sub-category/list",
                  requestBody: { sub_sub_category_id: Number(selectedSubSubCategory) },
              });
  
              if (response.data.status === 200) {
                  const count = response.data.data.length;
                  const options = Array.from({ length: count + 1 }, (_, i) => ({
                      value: i + 1,
                      label: String(i + 1),
                  }));
                  setPriorityOptions(options);
  
                  if (subSubSubCategory) {
                      const priority = Number(subSubSubCategory.priority);
                      setValue("priority", priority <= count + 1 ? priority : "");
                  }
              }
          } catch (error) {
              console.error("Error fetching priorities:", error);
          }
      };
      fetchPriorities();
  }, [selectedSubSubCategory, subSubSubCategory, setValue]);  

    useEffect(() => {
        if (!subSubSubCategory) {
            showAlterToast({icon: "error", title: "No sub-sub-sub-category data provided"});
            navigate("/category-setup/sub-sub-sub-category");
            return;
        }

        // Set initial values
        setValue("subSubSubCategoryName", subSubSubCategory.subSubSubCategoryName || "");

        // Set banners
        setBanners(subSubSubCategory.banners || []);
    }, [subSubSubCategory, navigate, setValue]);

    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const requestBody = {
                id: subSubSubCategory.id,
                name: data.subSubSubCategoryName,
                sub_sub_category_id: Number(data.subSubCategory),
                priority: Number(data.priority),
            };

            const response = await apiPost({
                path: "/sub-sub-sub-category/update",
                requestBody,
            });

            if (response.data.status === 200) {
                showAlterToast({icon: "success", title: "Sub-sub-sub-category updated successfully!"});
                navigate("/category-setup/sub-sub-sub-category");
            }
        } catch (error) {
            showAlterToast({icon: "error", title: error.message || "Error updating sub-sub-sub-category"});
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 3,
                backgroundColor: "white",
                boxShadow: 1,
                borderRadius: 2,
                margin: { xs: 1, sm: 2 },
                padding: 2,
                minWidth: { xs: 0, md: "98%" },
            }}
        >
            <Typography variant="h5">Edit Sub-Sub-Sub Category</Typography>

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                        <MTextField
                            control={control}
                            label="Sub Sub Sub Category Name"
                            name="subSubSubCategoryName"
                            placeholder="Enter sub sub sub category name"
                            fullWidth
                            error={!!errors.subSubSubCategoryName}
                            helperText={errors.subSubSubCategoryName?.message || ""}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <MDropDown
                            control={control}
                            label="Main Category"
                            name="mainCategory"
                            options={mainCategoryOptions}
                            placeholder="Select main category"
                            disabled={true}
                            fullWidth
                            error={!!errors.mainCategory}
                            helperText={errors.mainCategory?.message || ""}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <MDropDown
                            control={control}
                            label="Sub Category"
                            name="subCategory"
                            options={subCategoryOptions}
                            placeholder="Select sub category"
                            disabled={true}
                            fullWidth
                            error={!!errors.subCategory}
                            helperText={errors.subCategory?.message || ""}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <MDropDown
                            control={control}
                            label="Sub Sub Category"
                            name="subSubCategory"
                            options={subSubCategoryOptions}
                            placeholder="Select sub sub category"
                            fullWidth
                            error={!!errors.subSubCategory}
                            helperText={errors.subSubCategory?.message || ""}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <MDropDown
                            control={control}
                            label="Priority"
                            name="priority"
                            options={priorityOptions}
                            placeholder="Set priority"
                            fullWidth
                            disabled={!priorityOptions.length}
                            error={!!errors.priority}
                            helperText={errors.priority?.message || ""}
                        />
                    </Grid>
                </Grid>

                {/* Category Banner Table */}
                <CategoryBannerTable
                    banners={banners.map(banner => ({
                        ...banner,
                        imageUrl: banner.image,
                        isActive: banner.is_active,
                        type: banner.click_action || 'N/A',
                        id: banner.id
                    }))}
                    setBanners={setBanners}
                    userRole="Admin"
                    shopId={0}
                    isCategory={false}
                    totalPages={1}
                    subSubSubCategory={subSubSubCategory}
                    page={1}
                    setPage={() => {}}
                    catType={'SUB_SUB_SUB_CATEGORY'}
                />

                {/* Buttons */}
                <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, marginTop: 3 }}>
                    <Button
                        variant="outlined"
                        onClick={() => navigate("/category-setup/sub-sub-sub-category")}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? <CircularProgress size={24} /> : "Save Changes"}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}

export default EditSubSubSubCategory;
