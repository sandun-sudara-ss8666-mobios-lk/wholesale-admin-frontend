import {Box, Container, Typography} from "@mui/material";
import {showAlterToast} from '../../utils/swalHelper.js';
import PropTypes from 'prop-types';
import {useEffect, useState} from "react";
import MTextField from "../MarketTextField/MTextField";
import UploadButtonWithTextField from "../../components/UploadButtons/UploadButtonWithTextField";
import InputPhoneNumber from "../MarketPhoneInput/InputPhoneNumber";
import {Controller, useWatch} from 'react-hook-form';

function VendorInformation({control, errors}) {
    // Use useWatch to get the current image value from react-hook-form
    const imageFile = useWatch({control, name: 'image'});
  const [uploadKey,] = useState(0);
    const [imagePreview, setImagePreview] = useState(null);

    // Update preview when imageFile changes
    useEffect(() => {
        if (imageFile instanceof File) {
            const objectUrl = URL.createObjectURL(imageFile);
            setImagePreview(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        } else {
            setImagePreview(null);
        }
    }, [imageFile]);

  return (
    <Container sx={{ display: "flex", flexDirection: "column", gap: 2, columnGap: 3, backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2, minWidth: "100%" }}>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, width: "100%", gap: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "column", width: "100%", minWidth: 0, gap: 2 }}>
          <Typography sx={{ fontWeight: 600 }}>Vendor Information</Typography>
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2, width: "100%" }}>

              <MTextField
                  name={"f_name"}
                  control={control}
                  label="First Name"
                  required
                  placeholder="Ex: Jhon"
                  error={errors.f_name}
              />
              <MTextField
                  name="l_name"
                  control={control}
                  label="Last Name"
                  required
                  placeholder="Ex: Doe"
                  fullWidth
                  error={errors.l_name}
              />
          </Box>
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2, width: "100%" }}>
              <Controller
                  name="phone"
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
                  name="image"
                  control={control}
                  render={({field, fieldState}) => (
                      <UploadButtonWithTextField
                          name={"image"}
                          key={uploadKey}
                          label="Vendor Image"
                          fileName={field.value instanceof File ? field.value.name : ""}
                          onFileChange={file => {
                              // Validate file type
                              if (!file) return;
                              const validImageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
                              if (!validImageTypes.includes(file.type)) {
                                  showAlterToast({
                                      icon: "error",
                                      title: "Oops...",
                                      text: "Only image files (JPEG, PNG, GIF, WebP) are allowed."
                                  });
                                  return;
                              }
                              field.onChange(file); // update react-hook-form value
                          }}
                          control={control}
                          error={fieldState.error?.message}
                      />
                  )}
              />
          </Box>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", paddingY: 0.5 }}>
          <img
            src={imagePreview || "https://placehold.co/800x800/ebe1f5/a0a0a0?text=1:1\\n[Aspect+Ratio]"}
            alt="Vendor Image"
            style={{
              width: 200,
              maxWidth: "100%",
              height: 200,
              objectFit: "cover",
              borderRadius: 8,
            }}
          />
          <Box sx={{ flex: 1 }} />
        </Box>
      </Box>
    </Container>
  );
}

VendorInformation.propTypes = {
  control: PropTypes.object.isRequired,
  errors: PropTypes.object.isRequired,
};

export default VendorInformation;
