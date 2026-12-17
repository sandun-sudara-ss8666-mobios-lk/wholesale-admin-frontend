import {useEffect, useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {Box, Button, CircularProgress, Container, Typography} from "@mui/material";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import {apiPost} from "../../../../api/apiManager";
import MDropDown from "../../../../components/MarketDropDown/MDropDown";
import MTextField from "../../../../components/MarketTextField/MTextField";
import UploadButtonWithTextField from "../../../../components/UploadButtons/UploadButtonWithTextField";
import {showAlterToast} from "../../../../utils/swalHelper.js";
import editCategorySchema from "../../../../schema/CategorySetup/addCategorySchema";
import CategoryBannerTable from "../../../../components/CategorySetup/CategoryBannerTable";
import {useMediaUserId} from "../../../../hooks/useSpecialData";

function EditCategory() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [category] = useState(state?.category || null);
    const { control, handleSubmit, setValue, formState: { errors } } = useForm({
      resolver: yupResolver(editCategorySchema),
      defaultValues: {
      existingImage: category?.categoryImage?.split('/').pop() || "",
    },
      
    });
    
    const [priorityOptions, setPriorityOptions] = useState([]);
    const [imagePreview, setImagePreview] = useState(null);
    const [uploadedFileName, setUploadedFileName] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [banners, setBanners] = useState([]);
    const [isLoadingUserId, setIsLoadingUserId] = useState(true); 
    const userId = useMediaUserId();
  
    useEffect(() => {
      if (userId) {
        setIsLoadingUserId(false); 
      }
    }, [userId]);


    useEffect(() => {
      if (!category) {
          showAlterToast({icon: "error", title: "No category data provided"});
        navigate("/category-setup/category");
        return;
      }

      setValue("CategoryName", category.name);
      setValue("priority", Number(category.priority));
      setImagePreview(category.categoryImage);
      setUploadedFileName(category.categoryImage?.split('/').pop() || "");
      setBanners(category.banners || []);
      setValue("existingImage", category.categoryImage?.split('/').pop() || "");

      const fetchPriorities = async () => {
        try {
          const response = await apiPost({ path: "/categories/list" });
          if (response.data.status === 200) {
            const options = response.data.data.map((_, index) => ({
              value: index + 1,
              label: `${index + 1}`,
            }));
            setPriorityOptions(options);
          }
        } catch (error) {
          console.error("Error fetching priorities:", error);
        }
      };
      fetchPriorities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const uploadImage = async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "category");
    
      try {
        const response = await apiPost({
          path: `/media/upload?vendor_id=${userId}`,
          requestBody: formData,
          headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data.data;
      } catch (error) {
        console.log("Error uploading image:", error);
        throw new Error("Error uploading image");
      }
    };

    const handleFileUpload = (file) => {
      if (!file) return;

      const validImageTypes = ["image/jpeg", "image/png"];
      if (!validImageTypes.includes(file.type)) {
          showAlterToast({icon: "error", title: "Only JPG and PNG files are allowed."});
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
          showAlterToast({icon: "error", title: "File size should not exceed 2 MB."});
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result);
        setValue("CategoryLogo", file, { shouldValidate: true });
        setUploadedFileName(file.name);
      };
      reader.readAsDataURL(file);
    };

    const onSubmit = async (data) => {
      setIsSubmitting(true);
      try {
        const cleanedIcon = category?.categoryImage?.split('/').pop();
        let icon = cleanedIcon.split("?type=category")[0];

        if (data.CategoryLogo instanceof File) {
          const imageData = await uploadImage(data.CategoryLogo);
          icon = imageData;
        }

        const requestBody = {
          id: category.id,
          name: data.CategoryName,
          icon:category?.categoryImage?.split('/').pop(),
          priority: Number(data.priority),
          ...(icon && { icon })
        };

        const response = await apiPost({
          path: "/categories/update",
          requestBody,
        });

        if (response.data.status === 200) {
            showAlterToast({icon: "success", title: "Category updated successfully!"});
          navigate("/category-setup/category");
        }
      } catch (error) {
          showAlterToast({icon: "error", title: error.message || "Error updating category"});
      } finally {
        setIsSubmitting(false);
      }
    };

    if (isLoadingUserId) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
          <CircularProgress />
        </Box>
      );
    }

    return (
      <Container sx={{ display: "flex", flexDirection: "column", gap: 3, backgroundColor: "white", boxShadow: 1, borderRadius: 2, marginY: 2, padding: 2, minWidth: { xs: "auto", md: "98%" } }}>
        <Typography variant="h5">Edit Category</Typography>
        
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: { xs: 2, md: 4 }, mb: 2 }}>
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
            <MTextField name="CategoryName" control={control} label="Category Name" required placeholder="Enter category name" error={!!errors.CategoryName} helperText={errors.CategoryName?.message} />
            <MDropDown fullWidth label="Priority" name="priority" control={control} options={priorityOptions} placeholder="Select Priority" error={!!errors.priority} helperText={errors.priority?.message} />
            <UploadButtonWithTextField label="Category Logo" required fileName={uploadedFileName} onFileChange={handleFileUpload} name="CategoryLogo" control={control} error={!!errors.CategoryLogo} helperText={errors.CategoryLogo?.message} />
          </Box>
          <Box
            component="img"
            src={imagePreview || "https://via.placeholder.com/200"}
            alt="Category Preview"
            sx={{
              width: { xs: "100%", sm: 250 },
              maxWidth: 250,
              height: { xs: "auto", sm: 250 },
              aspectRatio: "1 / 1",
              borderRadius: 1,
              objectFit: "cover",
              mb: 2,
              alignSelf: { xs: "center", md: "flex-start" },
            }}
          />
        </Box>
        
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
            category={category}
            totalPages={1}
            page={1}
            setPage={() => {}}
            catType={'CATEGORY'}
          />

        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", marginTop: 2 }}>
          <Box sx={{ display: "flex", gap: 2, width: "100%", justifyContent: "flex-end" }}>
            <Button
              variant="outlined"
              onClick={() => navigate("/category-setup/category")}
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

export default EditCategory;
