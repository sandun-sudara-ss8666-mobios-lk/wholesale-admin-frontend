import {useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {Box, Button, CircularProgress, Container, Typography} from "@mui/material";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import {apiPost} from "../../../../api/apiManager";
import MDropDown from "../../../../components/MarketDropDown/MDropDown";
import MTextField from "../../../../components/MarketTextField/MTextField";
import {showAlterToast} from "../../../../utils/swalHelper.js";
import subCategorySchema from "../../../../schema/CategorySetup/subCategorySchema";
import CategoryBannerTable from "../../../../components/CategorySetup/CategoryBannerTable";

function EditSubCategory() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [subCategory] = useState(state?.subCategory || null);
    const [banners, setBanners] = useState([]);

    const { control, handleSubmit, setValue, formState: { errors } } = useForm({
        resolver: yupResolver(subCategorySchema),
        defaultValues: {
            existingImage: subCategory?.categoryImage?.split('/').pop() || "",
        },
    });

    const [priorityOptions, setPriorityOptions] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);


    useEffect(() => {
        if (!subCategory) {
            showAlterToast({icon: "error", title: "No sub-category data provided"});
            navigate("/category-setup/sub-category");
            return;
        }

        setValue("subCategoryName", subCategory.subCategoryName);
        setValue("mainCategory", subCategory.categoryName);
        setValue("priority", Number(subCategory.priority));
        setBanners(subCategory.banners || [].map((banner) => ({
            ...banner,
            imageUrl: banner.image,
            isActive: banner.is_active,
            type: banner.click_action || 'N/A',
            id: banner.id
        })));

        // Set static priority options (similar to EditCategory)
        setPriorityOptions(Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: `${i + 1}` })));

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const requestBody = {
                id: subCategory.id,
                name: data.subCategoryName,
                priority: Number(data.priority),
            };

            const response = await apiPost({
                path: "/sub-category/update",
                requestBody,
            });

            if (response.data.status === 200) {
                showAlterToast({icon: "success", title: "Sub-category updated successfully!"});
                navigate("/category-setup/sub-category");
            }
        } catch (error) {
            showAlterToast({icon: "error", title: error.message || "Error updating sub-category"});
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Container sx={{ display: "flex", flexDirection: "column", gap: 3, backgroundColor: "white", boxShadow: 1, borderRadius: 2, marginY: 2, padding: 2, minWidth: { xs: "auto", md: "98%" } }}>
            <Typography variant="h5">Edit Sub-Category</Typography>

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Box sx={{ display: "flex", gap: 4 }}>
                    <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
                        <MTextField
                            name="subCategoryName"
                            control={control}
                            label="Sub Category Name"
                            required
                            placeholder="Enter sub category name"
                            error={!!errors.subCategoryName}
                            helperText={errors.subCategoryName?.message}
                        />
                        <MDropDown
                            fullWidth
                            label="Main Category"
                            name="mainCategory"
                            control={control}
                            options={[{ value: subCategory?.categoryName, label: subCategory?.categoryName }]}
                            placeholder="Select Main Category"
                            error={!!errors.mainCategory}
                            helperText={errors.mainCategory?.message}
                            disabled
                        />
                        <MDropDown
                            fullWidth
                            label="Priority"
                            name="priority"
                            control={control}
                            options={priorityOptions}
                            placeholder="Select Priority"
                            error={!!errors.priority}
                            helperText={errors.priority?.message}
                        />
                    </Box>
                </Box>

                <CategoryBannerTable
                    banners={banners}
                    setBanners={setBanners}
                  userRole="Admin"
                  shopId={0}
                  isCategory={false}
                  subCategory={subCategory}
                  totalPages={1}
                  page={1}
                  setPage={() => {}}
                  catType={'SUB_CATEGORY'}
                />

                <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", marginTop: 2 }}>
                    <Box sx={{ display: "flex", gap: 2, width: "100%", justifyContent: "flex-end" }}>
                        <Button
                            variant="outlined"
                            onClick={() => navigate("/category-setup/sub-category")}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? <CircularProgress size={24} /> : "Save Changes"}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Container>
    );
}

export default EditSubCategory;
