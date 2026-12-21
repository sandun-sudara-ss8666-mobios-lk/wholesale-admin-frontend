import {Box, Chip, CircularProgress, Container, InputAdornment, Typography} from "@mui/material";
import MTextField from "../MarketTextField/MTextField.jsx";
import {useMemo, useState} from "react";
import {debounce} from "lodash";
import VendorService from "../../service/VendorService.js";
import PropTypes from 'prop-types';
import {useWatch} from 'react-hook-form';
import {buildCustomerStorefrontUrl} from "../../utils/customerStorefrontUrl.js";

const SlugInformation = ({control, errors}) => {
    const [slugError, setSlugError] = useState("");
    const [loading, setLoading] = useState(false);
    const [isValid, setIsValid] = useState(false);

    // Get current slug value from react-hook-form
    const slugValue = useWatch({control, name: 'slug'});

    // Regex: only allow a-z, 0-9, and hyphens, no spaces or underscores
    const slugRegex = /^[a-z0-9-]+$/;

    const debouncedApiCall = useMemo(
        () => debounce(async (value) => {
            await validationSlug(value);
        }, 500),
        []
    );

    const validationSlug = async (value) => {
        try {
            if (!value) {
                setSlugError("Subdomain is required");
                setIsValid(false);
                return;
            }
            if (!slugRegex.test(value)) {
                setSlugError("Subdomain must contain only lowercase letters, numbers, and hyphens. No spaces or underscores.");
                setIsValid(false);
                return;
            }
            setLoading(true);
            const response = await VendorService.slugValidation({shop_name: value});
            if (response.data.is_available) {
                setIsValid(true);
                setSlugError("");
            } else {
                setIsValid(false);
                setSlugError(response.data.message || "Subdomain is already taken");
            }
        } catch {
            setIsValid(false);
            setSlugError("Error validating subdomain");
        } finally {
            setLoading(false);
        }
    }

    const storefrontUrl = buildCustomerStorefrontUrl(slugValue || 'your-shop-subdomain');

    return (
        <Container sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            columnGap: 3,
            backgroundColor: 'white',
            boxShadow: 1,
            borderRadius: 2,
            padding: { xs: 2, sm: 3 },
            minWidth: "100%"
        }}>
            <Typography sx={{fontWeight: 600}}>Subdomain Information</Typography>
            <Box width={{xs: '100%', md: '50%'}}>
                <MTextField
                    control={control}
                    name={"slug"}
                    label="Shop Subdomain"
                    placeholder="Enter shop subdomain"
                    required
                    error={!!slugError || !!errors.slug}
                    helperText={slugError || errors.slug?.message}
                    sx={{width: {xs: '100%', md: '500px'}, maxWidth: '100%'}}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                {loading && <CircularProgress size={22} thickness={6} color="primary"/>}
                                {!loading && slugValue?.length > 0 && !slugError && isValid && (
                                    <Chip label="Valid" variant={"outlined"} color="success" size="small" sx={{px: 1 , fontWeight:700}}/>
                                )}
                                {!loading && slugValue?.length > 0 && slugError && !isValid && (
                                    <Chip label="Not valid" variant={"outlined"} color="error" size="small"
                                          sx={{px: 1 ,fontWeight:700}}/>
                                )}
                            </InputAdornment>
                        )
                    }}
                    onChange={e => {
                        const value = e.target.value;
                        debouncedApiCall(value);
                        // Update react-hook-form value
                        if (control && control._formValues) {
                            control._formValues.slug = value;
                        }
                    }}
                />
                {slugError && !errors.slug && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block', overflowWrap: 'anywhere' }}>
                        {slugError}
                    </Typography>
                )}
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', overflowWrap: 'anywhere' }}>
                    {storefrontUrl ? `Storefront URL: ${storefrontUrl}` : "Customer storefront URL is not configured"}
                </Typography>
            </Box>
        </Container>
    );
};

SlugInformation.propTypes = {
    control: PropTypes.object.isRequired,
    errors: PropTypes.object.isRequired,
};

export default SlugInformation;
