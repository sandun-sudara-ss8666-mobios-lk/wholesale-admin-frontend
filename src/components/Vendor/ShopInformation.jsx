import {useEffect, useState} from "react";
import PropTypes from 'prop-types';
import {Box, Container, Typography} from '@mui/material';
import MTextField from '../MarketTextField/MTextField';
import UploadButtonWithTextField from '../UploadButtons/UploadButtonWithTextField';
import InputPhoneNumber from '../MarketPhoneInput/InputPhoneNumber';
import MAutocompleteTextField from '../MarketAutoCompleteTextField/MAutocompleteTextField';
import districtsAndCities from './DistrictsAndCities.json';
import {Controller, useWatch} from 'react-hook-form';

function isImageFile(file) {
    return file instanceof File && ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type);
}

function isImageUrl(url) {
    return typeof url === "string" && (url.startsWith("http") || url.startsWith("data:image"));
}

function ShopInformation({control, errors}) {
    // Use react-hook-form's watch to get current file values
    const shopLogoFile = useWatch({control, name: 'shop_image'});
    const shopBannerFile = useWatch({control, name: 'cover_image'});
  const [logoPreview, setLogoPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [logoFileName, setLogoFileName] = useState("");
  const [bannerFileName, setBannerFileName] = useState("");
  const [uploadKey,] = useState(0);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [filteredCities, setFilteredCities] = useState([]);

    // Update logo preview when shopLogoFile changes
    useEffect(() => {
        if (isImageFile(shopLogoFile)) {
            const objectUrl = URL.createObjectURL(shopLogoFile);
            setLogoPreview(objectUrl);
            setLogoFileName(shopLogoFile.name);
            return () => URL.revokeObjectURL(objectUrl);
        } else if (isImageUrl(shopLogoFile)) {
            setLogoPreview(shopLogoFile);
            setLogoFileName('');
        } else {
            setLogoPreview(null);
            setLogoFileName("");
        }
    }, [shopLogoFile]);

    // Update banner preview when shopBannerFile changes
    useEffect(() => {
        if (isImageFile(shopBannerFile)) {
            const objectUrl = URL.createObjectURL(shopBannerFile);
            setBannerPreview(objectUrl);
            setBannerFileName(shopBannerFile.name);
            return () => URL.revokeObjectURL(objectUrl);
        } else if (isImageUrl(shopBannerFile)) {
            setBannerPreview(shopBannerFile);
            setBannerFileName('');
        } else {
            setBannerPreview(null);
            setBannerFileName("");
    }
    }, [shopBannerFile]);

    // Update filteredCities and reset city when district changes
    const handleDistrictChange = (value) => {
        setFilteredCities(districtsAndCities[value] || []);
  };

  return (
    <Container sx={{ display: "flex", flexDirection: "column", gap: 3, columnGap: 3, backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: { xs: 2, sm: 3 }, minWidth: "100%" }}>
        <Typography sx={{fontWeight: 600}}>Shop Information</Typography>
        <Box sx={{display: "flex", flexDirection: "row", gap: 2}}>
            <Box sx={{display: "flex", flexDirection: "column", gap: 2, width: "100%", minWidth: 0}}>
                <Box sx={{display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, minmax(0, 1fr))" }, gap: 2}}>

                    <MTextField
                        control={control}
                        name={"shop_name"}
                        label="Shop Name"
                        required
                        placeholder="Ex: ABC Store"
                        error={errors.shop_name}
                    />
                    <Controller
                        name="shop_contact"
                        control={control}
                        rules={{
                            required: "Phone number is required.",
                            validate: value => {
                                if (!value || value === "") return "Phone number is required.";
                                return true;
                            },
                        }}
                        render={({field, fieldState}) => (
                            <InputPhoneNumber
                                {...field}
                                label="Phone"
                                defaultCountry="lk"
                                required
                                error={fieldState.error?.message}
                            />
                        )}
                    />
                    <Controller
                        name="shop_contact2"
                        control={control}
                        render={({field}) => (
                            <InputPhoneNumber
                                {...field}
                                label="Shop Contact 2"
                                defaultCountry="lk"
                                error={errors.shop_contact2}
                            />
                        )}
                    />
                    <Controller
                        name="whatsapp_number"
                        control={control}
                        render={({field}) => (
                            <InputPhoneNumber
                                {...field}
                                label="WhatsApp Number"
                                defaultCountry="lk"
                                error={errors.whatsapp_number}
                            />
                        )}
                    />


                </Box>
                <Box sx={{display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2}}>
                    <MTextField
                        control={control}
                        name="address_line1"
                        label="Address Line 1"
                        required
                        placeholder="Address Line 1"
                        error={errors.address_line1}
                    />
                    <MTextField
                        control={control}
                        name="address_line2"
                        label="Address Line 2"
                        required
                        placeholder="Address Line 2"
                        error={errors.address_line2}
                    />
                </Box>
                <Box sx={{display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, minmax(0, 1fr))" }, gap: 2}}>

                    <MAutocompleteTextField
                        control={control}
                        name="district"
                        label="District"
                        required
                        options={Object.keys(districtsAndCities)}
                        onChange={handleDistrictChange}
                    />

                    <MAutocompleteTextField
                        control={control}
                        name="city"
                        label="City"
                        required
                        options={filteredCities.map(c => c.city)}
                        onChange={null}
                    />

                    <MTextField
                        control={control}
                        name="zip_code"
                        label="Postal Code"
                        required
                        placeholder="Postal Code"
                        error={errors.zip_code}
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
                            minWidth: 0,
                        }}
                    >
                        <Box sx={{display: "flex", flexDirection: "column", alignItems: "center", paddingY: 0.5}}>
                            <Box
                                component="img"
                                src={logoPreview || "https://placehold.co/800x800/ebe1f5/a0a0a0?text=1:1\\n[Aspect+Ratio]"}
                                alt="Shop Logo"
                                sx={{
                                    width: "100%",
                                    height: { xs: 220, sm: 260, md: 300 },
                                    borderRadius: "8px",
                                }}
                            />
                            <Box sx={{flex: 1}}/>
                        </Box>
                        <Controller
                            name="shop_image"
                            control={control}
                            render={({field}) => (
                                <UploadButtonWithTextField
                                    key={uploadKey}
                                    label="Shop Logo"
                                    fileName={logoFileName}
                                    onFileChange={file => field.onChange(file)}
                                    name="shop_image"
                                    control={control}
                                    required
                                />
                            )}
                        />
                    </Box>
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                            width: { xs: "100%", md: "70%" },
                            minWidth: 0,
                        }}
                    >
                        <Box sx={{
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            paddingY: 0.5,
                            position: 'relative'
                        }}>
                            <Box
                                component="img"
                                src={bannerPreview || "https://placehold.co/2560x865/ebe1f5/a0a0a0?text=Shop+Cover+Image"}
                                alt="Shop Cover Image"
                                sx={{
                                    width: "100%",
                                    height: { xs: 140, sm: 220, md: 300 },
                                    borderRadius: "8px",
                                }}
                            />
                            <Box sx={{flex: 1}}/>
                        </Box>
                        <Controller
                            name="cover_image"
                            control={control}
                            render={({field}) => (
                                <UploadButtonWithTextField
                                    key={uploadKey}
                                    label="Shop Cover Image "
                                    fileName={bannerFileName}
                                    onFileChange={file => field.onChange(file)}
                                    name="cover_image"
                                    control={control}
                                    required
                                />
                            )}
                        />
                    </Box>
                </Box>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        width: "100%",
                    }}
                >
                    <MTextField
                        label={"Short Description"}
                        name="description"
                        placeholder="Enter your description"
                        multiline
                        rows={4}
                        control={control}
                        required
                        sx={{width: "100%", mt: 0}}
                    />
                </Box>
            </Box>
      </Box>
    </Container>
  );
}

ShopInformation.propTypes = {
  control: PropTypes.object.isRequired,
  errors: PropTypes.object.isRequired,
};

export default ShopInformation;
