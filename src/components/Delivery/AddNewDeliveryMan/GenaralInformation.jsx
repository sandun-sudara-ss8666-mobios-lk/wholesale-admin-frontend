import { Container, Box, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";
import PropTypes from 'prop-types';
import { useState } from "react";
import { useForm } from "react-hook-form";
import MTextField from "../../MarketTextField/MTextField";
import MDropDown from "../../MarketDropDown/MDeliveryDropDown";
import InputPhoneNumber from "../../MarketPhoneInput/InputPhoneNumber";

function GenaralInformation({ formData, handleInputChange }) {
  const { control } = useForm();
 // const [imagePreview, setImagePreview] = useState(null);

  const [deliverymanImage, setDeliverymanImage] = useState("");
  const [identityImage, setIdentityImage] = useState("");

  const handleImageChange = (event, setImage) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };


  const handlePhoneChange = (phone) => {
    handleInputChange({ target: { name: 'phone', value: phone } });
    console.log(formData)
  };

  const selectidentitytype = [
    { value: 'one', label: 'Type 1' },
    { value: 'two', label: 'Type 2' },
    { value: 'three', label: 'Type 3' },
  ];

  return (
    <Container sx={{ display: "flex", flexDirection: "column", gap: 2, columnGap: 3, backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2, minWidth: "100%" }}>
      <Box sx={{ display: "flex", flexDirection: "row", width: "100%", gap: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "column", width: "100%", gap: 2 }}>
          <Typography
            sx={{
              fontWeight: 600,
            }}
          >
            Genaral Information
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: 2,
              width: "100%",
            }}
          >
            <MTextField
              name="f_name"
              control={control}
              label="First Name"
              placeholder="Ex: John"
              value={formData.f_name || ''}
              onChange={handleInputChange}
            />
            <MTextField
              name="l_name"
              control={control}
              label="Last Name"
              placeholder="Ex: Doe"
              fullWidth
              value={formData.l_name || ''}
              onChange={handleInputChange}
            />
            <MDropDown
              name="identity_type"
              control={control}
              label="Identity Type"
              options={selectidentitytype}
              placeholder="Passport"
             // value={formData.identity_type}
              fullWidth
              onChange={handleInputChange}
             // error={errors.priority}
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
            <MTextField
              name="identity_number"
              control={control}
              label="Identity Number"
              placeholder="Enter Your Identity Number"
              fullWidth
              value={formData.identity_number|| ''}
              onChange={handleInputChange}
            />
            <InputPhoneNumber
              label="Phone"
              defaultCountry="lk"
              onPhoneChange={handlePhoneChange}
              value={formData.phone || ''}
            />
            <MTextField
              name="address"
              control={control}
              label="Address"
              placeholder="Enter Your Address"
              fullWidth
              value={formData.address || ''}
              onChange={handleInputChange}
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
      <Grid
        xs={12}
        sm={9}
        sx={{
          maxWidth: 1055,
          width: "100%",
          margin: "0 0",
        }}
      >
        <Typography variant="body1" gutterBottom>
          Deliveryman Image
        </Typography>
        <img
          src={
            deliverymanImage ||
            "https://fakeimg.pl/1100x200/ebebeb/909090?text=Choose+File+(1100x200)&font=bebas&font_size=30"
          }
          alt="Deliveryman"
          style={{
            width: "100%",
            height: "200px",
            borderRadius: 8,
            objectFit: "cover",
            cursor: "pointer", // Makes it look clickable
          }}
          onClick={() => document.getElementById("deliveryman-upload").click()} // Triggers the file input
        />
        <input
          type="file"
          id="deliveryman-upload"
          style={{ display: "none" }}
          accept="image/*"
          onChange={(e) => handleImageChange(e, setDeliverymanImage)}
        />
      </Grid>

      <Grid
        xs={12}
        sm={3}
        sx={{
          maxWidth: 519,
          width: "100%",
          margin: "0 0",
        }}
      >
        <Typography variant="body1" gutterBottom>
          Identity Image
        </Typography>
        <img
          src={
            identityImage ||
            "https://fakeimg.pl/600x200/ebebeb/909090?text=Choose+File+(600x200)&font=bebas&font_size=30"
          }
          alt="Identity"
          style={{
            width: "100%",
            height: "200px",
            borderRadius: 8,
            objectFit: "cover",
            cursor: "pointer",
          }}
          onClick={() => document.getElementById("identity-upload").click()}
        />
        <input
          type="file"
          id="identity-upload"
          style={{ display: "none" }}
          accept="image/*"
          onChange={(e) => handleImageChange(e, setIdentityImage)}
        />
      </Grid>
    </Box>
          
              {/* <Grid container 
              gap={8} 
              size={12}>
                
              <Grid
                xs={12}
                sm={9}
                sx={{
                  maxWidth: 1000, // Set a max width
                  width: "100%", // Maintain responsiveness
                  margin: "0 0", // Center align if the width is smaller than the container
                }}
              >
                <Typography variant="body1" gutterBottom>
                  Deliveryman Image
                </Typography>
                <img
                  src={imagePreview || "https://fakeimg.pl/800x200/ebebeb/909090?text=Choose+File+(800x200)&font=bebas&font_size=30"}
                  alt="Vendor Image"
                  style={{
                    width: "100%",
                    height: "200px",
                    borderRadius: 8,
                    objectFit: "cover",
                  }}
                />
              </Grid>
 
              <Grid 
              xs={12} 
              sm={3}
              sx={{
                maxWidth: 400, // Set a max width
                width: "100%", // Maintain responsiveness
                margin: "0 0", // Center align if needed
              }}
                >
                        <Typography variant="body1" gutterBottom>
                          Identity image
                        </Typography>
                        <img
                          src={imagePreview || "https://fakeimg.pl/300x200/ebebeb/909090?text=Choose+File+(300x200)&font=bebas&font_size=30"}
                          alt="Vendor Image"
                          style={{
                            width: "100%",      // Responsive width
                            height: "200px",    // Fixed height
                            borderRadius: 8,    // Rounded corners
                            objectFit: "cover", // Ensures the image fits the dimensions
                          }}
                        />
              </Grid>

              </Grid>         */}
            
        </Box>
        </Box>
    </Container>
  );
}
GenaralInformation.propTypes = {
  formData: PropTypes.object.isRequired,
  handleInputChange: PropTypes.func.isRequired,
};

export default GenaralInformation;