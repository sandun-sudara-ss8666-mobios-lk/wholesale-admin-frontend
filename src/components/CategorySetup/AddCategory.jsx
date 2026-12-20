import {Box, Button, CircularProgress, Container} from "@mui/material";
import {useEffect, useState} from "react";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import addCategorySchema from "../../schema/CategorySetup/addCategorySchema";
import MDropDown from "../MarketDropDown/MDropDown";
import MTextField from "../MarketTextField/MTextField";
import UploadButtonWithTextField from "../../components/UploadButtons/UploadButtonWithTextField";
import {apiPost} from "../../api/apiManager";
import PropTypes from 'prop-types';
import {compressImage} from '../../utils/compressImage';
import {useMediaUserId} from "../../hooks/useSpecialData";
import {showAlterToast} from "../../utils/swalHelper.js";

AddCategory.propTypes = {
  onCategoryAdded: PropTypes.func,
};

export default function AddCategory({ onCategoryAdded }) {
  const { control, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(addCategorySchema),
    defaultValues: {
      CategoryName: "",
      priority: "",
      CategoryLogo: null,
      CategoryBanner: null,
    },
  });

  const [priorityOptions, setPriorityOptions] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploadedBannerName, setUploadedBannerName] = useState("");
  const [uploadKey, setUploadKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const userId = useMediaUserId();

  useEffect(() => {
      if (userId) {
        setIsLoadingUserId(false); 
      }
  }, [userId]);


  useEffect(() => {
    const fetchCategoryCount = async () => {
      try {
        const response = await apiPost({
          path: "/categories/list",
        });

        if ((response.data.status === 200 || response.data.status === 201) && Array.isArray(response.data.data)) {
          const count = response.data.data.length;
          const options = Array.from({ length: count + 1 }, (_, i) => ({
            value: i + 1,
            label: String(i + 1),
          }));

          setPriorityOptions(options);
        }
      } catch (error) {
        console.error("Error fetching category list:", error);
      }
    };

    fetchCategoryCount();
  }, []);

  const handleFileUpload = async (file, type) => {
    if (!file) return;

    const validImageTypes = ["image/jpeg", "image/png"];
    if (!validImageTypes.includes(file.type)) {
      showAlterToast({
        icon: "error",
        title: "Only image files (JPEG, PNG) are allowed.",
      });
      return;
    }

    try {
      const compressedFile = await compressImage(file);

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result;
        if (type === "logo") {
          setImagePreview(base64);
          setValue("CategoryLogo", compressedFile, { shouldValidate: true });
          setUploadedFileName(compressedFile.name);
        } else if (type === "banner") {
          setBannerPreview(base64);
          setValue("CategoryBanner", compressedFile, { shouldValidate: true });
          setUploadedBannerName(compressedFile.name);
        }
      };

      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.log("Error compressing image:", error);
      showAlterToast({
        icon: "error",
        title: "Error compressing the image.",
      });
    }
  };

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

      if (response.status === 201) {
        return response.data.data;
      } else {
        throw new Error("Image upload failed");
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || "Error uploading image");
    }
  };

  const handleReset = () => {
    reset({
      CategoryName: "",
      priority: "",
      CategoryLogo: null,
      CategoryBanner: null,
    });
    setImagePreview(null);
    setBannerPreview(null);
    setUploadedFileName("");
    setUploadedBannerName("");
    setUploadKey((prev) => prev + 1);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const logoData = await uploadImage(data.CategoryLogo);
  
      const requestBody = {
        name: data.CategoryName,
        icon: logoData,
        priority: Number(data.priority),
        banners: []
      };
  
      // Include banner data only if a banner file is provided
      if (data.CategoryBanner) {
        const bannerData = await uploadImage(data.CategoryBanner);
        requestBody.banners.push({
          url: "",
          type: "CATEGORY",
          image: bannerData,
          click_action: "NEW_TAB"
        });
      }
  
      const response = await apiPost({
        path: "/categories/create",
        requestBody,
      });
  
      if (response.status === 201) {
        showAlterToast({
          icon: "success",
          title: "Category added successfully!",
        });
        handleReset();
  
        if (onCategoryAdded) onCategoryAdded();
      } else {
        throw new Error("Failed to create category");
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Error adding category";
      showAlterToast({
        icon: "error",
        title: errorMessage,
      });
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
    <Container
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        backgroundColor: "white",
        boxShadow: 1,
        borderRadius: 2,
        padding: { xs: 2, sm: 3 },
        minWidth: "100%",
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", width: "100%", gap: 2 }}>
        <MTextField
          name="CategoryName"
          control={control}
          label="Category Name"
          required
          placeholder="New Category"
          fullWidth
          error={errors.CategoryName}
        />
        <MDropDown
          control={control}
          label="Priority"
          name="priority"
          options={priorityOptions}
          placeholder="Set Priority"
          fullWidth
          error={errors.priority}
        />
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
          width: "100%",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            width: { xs: "100%", md: "30%" },
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", paddingY: 0.5 }}>
            <Box
              component="img"
              src={imagePreview || "https://placehold.co/800x800/ebe1f5/a0a0a0?text=1:1\\n[Aspect+Ratio]"}
              alt="Category Logo"
              sx={{
                width: "100%",
                height: { xs: 200, sm: 260, md: 300 },
                objectFit: "cover",
                borderRadius: 1,
              }}
            />
          </Box>
          <UploadButtonWithTextField
            key={uploadKey}
            label="Category Logo"
            required
            fileName={uploadedFileName}
            onFileChange={(file) => handleFileUpload(file, "logo")}
            name="CategoryLogo"
            control={control}
            error={errors.CategoryLogo}
          />
        </Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            width: { xs: "100%", md: "70%" },
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", paddingY: 0.5, position: 'relative' }}>
            <Box
              component="img"
              src={bannerPreview || "https://placehold.co/2560x865/ebe1f5/a0a0a0?text=Category+Banner+Image"}
              alt="Category Banner"
              sx={{
                width: "100%",
                height: { xs: 140, sm: 220, md: 300 },
                objectFit: "cover",
                borderRadius: 1,
              }}
            />
          </Box>
          <UploadButtonWithTextField
            key={uploadKey}
            label="Category Banner"
            fileName={uploadedBannerName}
            onFileChange={(file) => handleFileUpload(file, "banner")}
            name="CategoryBanner"
            control={control}
            error={errors.CategoryBanner}
          />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button
          sx={{ minWidth: 100, textTransform: 'uppercase', fontWeight: 'bold' }}
          variant="outlined"
          onClick={handleReset}
          disabled={isSubmitting}
        >
          Reset
        </Button>

        <Button
          sx={{ minWidth: 100, textTransform: 'uppercase', fontWeight: 'bold' }}
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "ADD"}
        </Button>
      </Box>
    </Container>
  );
}
