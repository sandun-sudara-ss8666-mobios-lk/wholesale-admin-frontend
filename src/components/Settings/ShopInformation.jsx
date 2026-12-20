import {Avatar, Box, Button, CircularProgress, Grid, IconButton, Typography,} from "@mui/material";
import {useEffect, useState} from "react";
import {FormProvider, useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import {shopInformationSchema} from "../../schema/Settings/ShopInformationSchema";
import StoreIcon from "@mui/icons-material/Store";
import {useTheme} from "@mui/material/styles";
import MTextField from "../MarketTextField/MTextField";
import EditIcon from "@mui/icons-material/Edit";
import backgroundImage from "../../assets/images/background.png";
import {useShopId, useUserId} from "../../hooks/useUserData";
import {apiGet, apiPost} from "../../api/apiManager";
import {useDispatch, useSelector} from "react-redux";
import DisplayCurrencyField from './DisplayCurrencyField.jsx';
import MAutocompleteTextField from "../MarketAutoCompleteTextField/MAutocompleteTextField";
import districtsAndCities from "../Vendor/DistrictsAndCities.json";
import {useMediaUserId} from "../../hooks/useSpecialData";
import MultipleValuesCheckmarksDropDown from "../MarketDropDown/MultipleValuesCheckmarksDropDown";
import vendorService from "../../service/VendorService.js";
import {showAlterToast} from "../../utils/swalHelper.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function shopToFormValues(shop) {
    return {
        display_currency: shop.display_currency || 'LKR',
        name: shop.name ?? '',
        whatsapp_number: shop.whatsapp_number ?? '',
        website: shop.website ?? '',
        business_type: shop.business_type ?? null,
        br_number: shop.br_number ?? null,
        address_line1: shop.address_line1 ?? '',
        address_line2: shop.address_line2 ?? '',
        city: shop.city ?? '',
        district: shop.district ?? '',
        zip_code: shop.zip_code ?? '',
        contact: shop.contact ?? '',
        description: shop.description ?? '',
        delivery_districts: shop.shop_delivery_districts?.map(district => Number(district.id)) || [],
        about_us: shop.about_us ?? '',
        branch_network: shop.branch_network ?? '',
        contact_us: shop.contact_us ?? '',
        shop_image: shop.image ?? null,
        cover_image: shop.cover_image ?? null,
        slug: shop.slug ?? '',
    };
}

function ShopInformation() {
    const isShopOwner = useSelector((state) => state.auth.userData?.role === 'vendor' && state.auth.userData?.roleType !== 'sub-vendor' && !state.auth.userData?.main_vendor);
    const theme = useTheme();
    const methods = useForm({
        resolver: yupResolver(shopInformationSchema),
        defaultValues: {
            display_currency: 'LKR',
            name: "",
            whatsapp_number: "",
            website: "",
            business_type: "",
            br_number: "",
            address_line1: "",
            address_line2: "",
            city: "",
            district: "",
            zip_code: "",
            contact: "",
            description: "",
            delivery_districts: [],
            about_us: "",
            branch_network: null,
            contact_us: "",
        },
    });

    const {
        watch,
        control,
        handleSubmit,
        reset,
        setValue,
        formState: {errors},
    } = methods;
    const [formData, setFormData] = useState({
        name: "",
        whatsapp_number: "",
        website: "",
        business_type: "",
        br_number: "",
        address_line1: "",
        address_line2: "",
        city: "",
        district: "",
        zip_code: "",
        contact: "",
        description: "",
        delivery_districts: [],
        about_us: "",
        contact_us: "",
        branch_network: null,
        shop_image: null,
        cover_image: null,
    });

    const formValues = watch();
    const [initialData, setInitialData] = useState({});
    const [currencyLocked, setCurrencyLocked] = useState(false);

    const [initialFormData, setInitialFormData] = useState({...formData});
    const [selectedCity, setSelectedCity] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [filteredCities, setFilteredCities] = useState([]);
    const [avatarImage, setAvatarImage] = useState("");
    const [coverImage, setCoverImage] = useState(backgroundImage);
    const shopId = useShopId();
    const vendorId = useUserId();
    const dispatch = useDispatch();
    const [isLoadingUserId, setIsLoadingUserId] = useState(true);
    const userId = useMediaUserId();

    const [districts, setDistricts] = useState([]);

    useEffect(() => {
        const fetchDistricts = async () => {
            try {
                const response = await apiGet({
                    path: "/district/list",
                    // requestBody: {},
                });
                console.log("response", response.data.data);

                const districtOptions = response.data.data.map((d) => ({
                    value: Number(d.id),
                    label: d.name,
                }));
                setDistricts(districtOptions);
            } catch (error) {
                console.error("Failed to fetch districts:", error);
            }
        };
        fetchDistricts();
    }, []);

    useEffect(() => {
        if (userId) {
            setIsLoadingUserId(false);
        }
    }, [userId]);


    const checkImageExists = (url) => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(true);  // Image exists
            img.onerror = () => resolve(false); // Image doesn't exist
            img.src = url;
        });
    };

    useEffect(() => {
        const fetchShopDetails = async () => {
            try {
                const response = await vendorService.view({
                    vendor_id: vendorId,
                });

                if (response.status === 201) {
                    const shopDetails = response.data.shop;
                    setCurrencyLocked(Boolean(shopDetails.currency_locked));
                    console.log(shopDetails);
                    const initialData = shopToFormValues(shopDetails);
                    reset(initialData);
                    setInitialData(initialData);
                    setFormData((prev) => ({...prev, ...initialData}));
                    setInitialFormData((prev) => ({...prev, ...initialData}));

                    // Set image previews
                    if (shopDetails.image) {
                        const avatarUrl = `${BASE_URL}/media/${shopDetails.image}?type=profile`;
                        setAvatarImage(avatarUrl);
                    }
                    if (shopDetails.cover_image) {
                        const coverUrl = `${BASE_URL}/media/${shopDetails.cover_image}?type=banner`;
                        setCoverImage(coverUrl);
                    }


                    // Set initial district/city selections
                    const initialDistrict = shopDetails.district;
                    const initialCity = districtsAndCities[initialDistrict]?.find(
                        (city) => city.city === shopDetails.city
                    );

                    setSelectedDistrict(initialDistrict);
                    setSelectedCity(initialCity);
                    setFilteredCities(districtsAndCities[initialDistrict] || []);
                }
            } catch (error) {
                console.error("Error fetching shop details:", error);
            }
        };

        if (vendorId) fetchShopDetails();
    }, [vendorId, reset]);

    const handlePostalCodeChange = (e) => {
        const {name, value} = e.target;
        const numericValue = value.replace(/\D/g, "");
        setFormData((prev) => ({...prev, [name]: numericValue}));
        setValue(name, numericValue);
    };

    // District handler
    const handleDistrictChange = (newValue) => {
        setSelectedDistrict(newValue);
        setValue("district", newValue || "");
        setValue("city", "");
        setFilteredCities(newValue ? districtsAndCities[newValue] : []);
        setSelectedCity(null);
    };

    // City handler
    const handleCityChange = (newValue) => {
        setSelectedCity(newValue);
        setValue("city", newValue?.city || "");
    };

    // Handle image changes
    const handleFileChange = (event, imageType) => {
        const file = event.target.files[0];
        if (file && ["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (imageType === "shop_image") {
                    setAvatarImage(reader.result);
                } else {
                    setCoverImage(reader.result);
                }
            };
            reader.readAsDataURL(file);

            // Update both react-hook-form and local state with the file object
            setValue(imageType, file);
            setFormData((prev) => ({...prev, [imageType]: file}));
        } else {
            showAlterToast({icon: "error", title: "Only JPG/JPEG/PNG files allowed"});
        }
    };

    const handleDescriptionChange = (fieldName) => (value) => {
        setValue(fieldName, value);
    };
    // console.log("districts",districts);

    const uploadImage = async (file, type) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", type);

        try {
            const response = await apiPost({
                path: `/media/upload?vendor_id=${userId}`,
                requestBody: formData,
                headers: {"Content-Type": "multipart/form-data"},
            });

            console.log("Image upload response:", response.data.data);
            return response.data.data;
        } catch (error) {
            console.error("Image upload failed:", error);
            throw error;
        }
    };

    const onSubmit = async (data) => {
        console.log("onSubmit called", data);

        const imageChanged = formData.shop_image instanceof File;
        const coverImageChanged = formData.cover_image instanceof File;

        const hasChanges = Object.keys(data).some((key) => {
            // Ignore image fields here because image files are checked separately
            if (key === "shop_image" || key === "cover_image" || key === "slug") {
                return false;
            }
            if (key === "delivery_districts" && Array.isArray(data[key])) {
                const initialArr = Array.isArray(initialData[key]) ? initialData[key] : [];
                return (
                    data[key].length !== initialArr.length ||
                    data[key].some((v, i) => v !== initialArr[i])
                );
            }
            if (data[key] === undefined && (initialData[key] === null || initialData[key] === "")) {
                return false;
            }
            return data[key] !== initialData[key];
        });

        if (!hasChanges && !imageChanged && !coverImageChanged) {
            showAlterToast({icon: "info", title: "No changes to update"});
            return;
        }

        try {
            const updates = {id: shopId};

            // Handle image uploads
            if (formData.shop_image instanceof File) {
                const uploadedShopImage = await uploadImage(formData.shop_image, "profile");
                updates.image = uploadedShopImage;
                setFormData((prev) => ({...prev, shop_image: uploadedShopImage}));
                setValue("shop_image", uploadedShopImage);
            }
            if (formData.cover_image instanceof File) {
                const uploadedCoverImage = await uploadImage(
                    formData.cover_image,
                    "banner"
                );
                updates.cover_image = uploadedCoverImage; // Use the returned string filename in the payload

                // Update local state
                setFormData((prev) => ({...prev, cover_image: uploadedCoverImage}));
                // Update react-hook-form state so that future reads return a string, not a File object
                setValue("cover_image", uploadedCoverImage);
            }

            Object.keys(data).forEach((key) => {
                // Skip image keys and slug (images are uploaded separately; slug is read-only)
                if (key === "shop_image" || key === "cover_image" || key === "slug") {
                    return;
                }

                let value = data[key];
                let initialValue = initialData[key];

                // Handle delivery_districts separately
                if (key === "delivery_districts" && Array.isArray(value)) {
                    const initialArr = Array.isArray(initialValue) ? initialValue : [];
                    const hasChanged =
                        value.length !== initialArr.length ||
                        value.some((v, i) => v !== initialArr[i]);

                    if (hasChanged) {
                        const valueAsNumbers = value.map((v) => {
                            const num = Number(v);
                            if (!isNaN(num)) return num;
                            const found = districts.find((d) => d.label === v);
                            return found ? Number(found.value) : v;
                        });
                        updates[key] = valueAsNumbers;
                    }
                } else {
                    if (value === undefined && (initialValue === null || initialValue === "")) {
                        return;
                    }
                    if (value !== initialValue) {
                        updates[key] = value;
                    }
                }
            });

            const response = await apiPost({
                path: "/shop/update",
                requestBody: updates,
            });

            if (response.status === 201) {
                showAlterToast({icon: "success", title: response.data.message || "Shop updated successfully"});
                // The update response omits delivery relations; preserve the submitted IDs.
                const updatedData = {
                    ...shopToFormValues(response.data.data),
                    delivery_districts: updates.delivery_districts ?? data.delivery_districts,
                };
                reset(updatedData);
                setFormData(updatedData);
                setInitialData(updatedData);
                setInitialFormData(updatedData);
                localStorage.setItem("shopInfo", JSON.stringify(updatedData));
                dispatch({type: "SET_SHOP_INFO", payload: updatedData});
            }
        } catch (error) {
            showAlterToast({
                icon: "error",
                title: error.response?.data?.message || error.message,
            });
            console.error(error);
        }
    };

    if (isLoadingUserId) {
        return (
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "calc(100vh - 64px)",
                }}
            >
                <CircularProgress/>
            </Box>
        );
    }

    return (
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit, (errors) => {
                console.log('RHF validation errors', errors);
            })}>
                <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
                    {/* Cover Image and Avatar Section */}
                    <Box
                        sx={{
                            position: "relative",
                            width: "100%",
                            height: 300, // Adjust the height as needed
                            backgroundImage: `url(${coverImage})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            borderRadius: "8px", // Optional: Add border radius for rounded corners
                            mb: 2, // Margin bottom to separate from the form
                        }}
                    >
                        <label htmlFor="cover-upload">
                            <IconButton
                                component="span"
                                sx={{
                                    position: "absolute",
                                    top: 10,
                                    right: 10,
                                    color: "primary.main",
                                    backgroundColor: "white",
                                    "&:hover": {backgroundColor: "white"},
                                }}
                            >
                                <EditIcon/>
                            </IconButton>
                        </label>
                        <input
                            type="file"
                            id="cover-upload"
                            hidden
                            onChange={(e) => handleFileChange(e, "cover_image")}
                        />

                        <Box
                            sx={{
                                position: "absolute",
                                top: "70%", // Adjust the position as needed
                                left: "2%",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                gap: 1,
                                borderRadius: "50%", // Optional: Add border radius for rounded corners
                                p: 1, // Optional: Add padding for spacing
                            }}
                        >
                            <Avatar
                                src={avatarImage}
                                sx={{width: 140, height: 140, border: "4px solid white"}}
                            />

                            <label htmlFor="avatar-upload">
                                <IconButton
                                    component="span"
                                    sx={{
                                        color: "white",
                                        position: "absolute",
                                        top: "75%",
                                        right: 60,
                                        backgroundColor: "primary.main",
                                        "&:hover": {backgroundColor: "primary.main"},
                                    }}
                                >
                                    <EditIcon/>
                                    {/* <Typography variant="body2">Edit</Typography> */}
                                </IconButton>
                            </label>
                            <input
                                type="file"
                                id="avatar-upload"
                                hidden
                                onChange={(e) => handleFileChange(e, "shop_image")}
                            />
                        </Box>
                    </Box>

                    {/* Form Fields */}
                    <Box sx={{mt: 8}}>
                        <Typography
                            variant="h6"
                            sx={{display: "flex", alignItems: "center", gap: 1, mb: 2}}
                        >
                            <StoreIcon/> Shop Information
                        </Typography>

                        <Grid container spacing={2}>
                            {/* Shop Name and Contact Number */}
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="name"
                                    label="Shop Name"
                                    required
                                    placeholder="Vendor Name Here"
                                    error={!!errors.name}
                                    helperText={errors.name?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="contact"
                                    label="Contact Number"
                                    required
                                    placeholder="Ex:94xxxxxxxxx"
                                    error={!!errors.contact}
                                    helperText={errors.contact?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="whatsapp_number"
                                    label="Whatsapp Number"
                                    placeholder="Ex:94xxxxxxxxx"
                                    error={!!errors.whatsapp_number}
                                    helperText={errors.whatsapp_number?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="website"
                                    label="Website"
                                    placeholder="Website Here"
                                    error={!!errors.website}
                                    helperText={errors.website?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <DisplayCurrencyField control={control} disabled={!isShopOwner || currencyLocked} currencyLocked={currencyLocked} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="business_type"
                                    label="Business Type"
                                    placeholder="Business Type Here"
                                    error={!!errors.business_type}
                                    helperText={errors.business_type?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="br_number"
                                    label="BR Number"
                                    placeholder="BR Number Here"
                                    error={!!errors.br_number}
                                    helperText={errors.br_number?.message}
                                />
                            </Grid>
                            <Grid item sm={6} sx={{display: {xs: "none", sm: "block"}}}/>

                            {/* Address Fields */}
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="address_line1"
                                    label="Address Line 1"
                                    required
                                    placeholder="Address Line 1"
                                    error={!!errors.address_line1}
                                    helperText={errors.address_line1?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="address_line2"
                                    label="Address Line 2"
                                    required
                                    placeholder="Address Line 2"
                                    error={!!errors.address_line2}
                                    helperText={errors.address_line2?.message}
                                />
                            </Grid>

                            {/* Location Fields */}
                            <Grid item xs={12} sm={4}>
                                <MAutocompleteTextField
                                    name="district"
                                    control={control}
                                    label="District"
                                    required
                                    placeholder="Select District"
                                    options={Object.keys(districtsAndCities)}
                                    value={selectedDistrict}
                                    onChange={handleDistrictChange}
                                    getOptionLabel={(option) => option}
                                    error={!!errors.district}
                                    helperText={errors.district?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <MAutocompleteTextField
                                    name="city"
                                    control={control}
                                    label="City"
                                    required
                                    placeholder="Select City"
                                    options={filteredCities}
                                    value={selectedCity}
                                    onChange={handleCityChange}
                                    getOptionLabel={(option) => option?.city || ""}
                                    error={!!errors.city}
                                    helperText={errors.city?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <MTextField
                                    control={control}
                                    name="zip_code"
                                    label="Postal Code"
                                    required
                                    onChange={handlePostalCodeChange}
                                    error={!!errors.zip_code}
                                    helperText={errors.zip_code?.message}
                                />
                            </Grid>

                            {/* Description Fields */}
                            <Grid item xs={12}>
                                <MTextField
                                    control={control}
                                    name="description"
                                    label="Description"
                                    multiline
                                    rows={4}
                                    required
                                    error={!!errors.description}
                                    helperText={errors.description?.message}
                                />
                            </Grid>
                            <Grid item xs={12} sm={12}>
                                <Typography
                                    variant="subtitle2"
                                    fontWeight={400}
                                    color="#000"
                                    sx={{fontSize: "0.875rem"}}
                                >
                                    Product Delivery Coverage{" "}
                                    <span style={{color: "red"}}>*</span>
                                </Typography>
                                <MultipleValuesCheckmarksDropDown
                                    control={control}
                                    name="delivery_districts"
                                    options={districts}
                                    placeholder="Select Product Delivery Coverage"
                                    fullWidth={true}
                                    required
                                    error={!!errors.delivery_districts}
                                    helperText={errors.delivery_districts?.message}
                                    maxSelection={4}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <MTextField
                                    control={control}
                                    name="slug"
                                    label="Sub Domain"
                                    value={initialData.slug}
                                    disabled={true}
                                />
                                {initialData.slug && (
                                    <Box
                                        sx={{
                                          minWidth: 0,
                                          flex: 1,
                                          display: "flex",
                                          flexDirection: "row",
                                          alignItems: "center",
                                          flexWrap: "wrap",
                                          gap: 1,
                                        }}
                                    >
                                      <Typography fontWeight={600} color="text.primary" fontFamily="inherit">
                                        Storefront URL:
                                      </Typography>

                                      <Typography
                                          component="a"
                                          href={`https://${initialData.slug}.${(() => {
                                            try {
                                              return new URL(import.meta.env.VITE_CUSTOMER_URL).host;
                                            } catch {
                                              return "dev.shop.bizbuddy.lk";
                                            }
                                          })()}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          variant="body2"
                                          sx={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 0.5,
                                            color: "primary.main",
                                            textDecoration: "none",
                                            overflowWrap: "anywhere",
                                            "&:hover": {
                                              textDecoration: "underline",
                                            },
                                          }}
                                      >
                                        {`https://${initialData.slug}.${(() => {
                                          try {
                                            return new URL(import.meta.env.VITE_CUSTOMER_URL).host;
                                          } catch {
                                            return "dev.shop.bizbuddy.lk";
                                          }
                                        })()}`}
                                        <icon name="external-link" size="xs" />
                                      </Typography>
                                    </Box>
                                )}
                            </Grid>
                            {/* <Grid item xs={12}>
              <MDescription
                name="about_us"
                control={control}
                label="About Us"
                required
                maxBytes={65536} // 64KB
              />
            </Grid>
            <Grid item xs={12}>
              <MDescription
                name="contact_us"
                control={control}
                label="Contact Us"
                required
                maxBytes={65536} // 64KB
              />
            </Grid>
            <Grid item xs={12}>
              <MDescription
                name="branch_network"
                label="Branch Network"
                value={formValues.branch_network}
                onChange={handleDescriptionChange("branch_network")}
                error={!!errors.branch_network}
                helperText={errors.branch_network?.message}
              />
            </Grid> */}
                        </Grid>

                        <Button
                            variant="contained"
                            type="submit"
                            sx={{mt: 2, float: "right"}}
                        >
                            Save Changes
                        </Button>
                    </Box>
                </Box>
            </form>
        </FormProvider>
    );
}

export default ShopInformation;
