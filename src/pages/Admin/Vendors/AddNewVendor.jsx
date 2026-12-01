import {
    Box,
    Button,
    CircularProgress,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    TextField,
    Typography
} from '@mui/material';
import CategoryIcon from '../../../assets/icons/vendors.png';
import VendorInformation from '../../../components/Vendor/VendorInformation';
import AccountInformation from '../../../components/Vendor/AccountInformation';
import ShopInformation from '../../../components/Vendor/ShopInformation';
import AdditionalInformation from '../../../components/Vendor/AdditionalInformation'
import {useEffect, useState} from 'react';
import {apiPost} from '../../../api/apiManager';
import {useNavigate} from 'react-router-dom';
import * as yup from 'yup';
import {useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import {useMediaUserId} from "../../../hooks/useSpecialData";
import SlugInformation from "../../../components/Vendor/SlugInformation.jsx";
import {useUserType} from '../../../hooks/useUserData';
import {showAlterToast} from "../../../utils/swalHelper.js";

function CreateMainVendor() {
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);

    async function submit(event) {
        event.preventDefault();
        if (saving) return;
        const requestBody = Object.fromEntries(new FormData(event.currentTarget));
        setSaving(true);
        try {
            await apiPost({path: '/wholesale/central/operator', requestBody});
            showAlterToast({icon: 'success', text: 'MainVendor account created.'});
            setOpen(false);
        } catch (error) {
            showAlterToast({icon: 'error', text: error.response?.data?.message || 'Could not create MainVendor.'});
        } finally {
            setSaving(false);
        }
    }

    return <>
        <Button variant="outlined" onClick={() => setOpen(true)}>Create MainVendor</Button>
        <Dialog open={open} onClose={saving ? undefined : () => setOpen(false)} fullWidth>
            <Box component="form" onSubmit={submit}>
                <DialogTitle>Create MainVendor</DialogTitle>
                <DialogContent>
                    <Typography>This account manages the central catalog and has no customer shop.</Typography>
                    <TextField margin="dense" fullWidth required name="f_name" label="First name"/>
                    <TextField margin="dense" fullWidth required name="l_name" label="Last name"/>
                    <TextField margin="dense" fullWidth required name="email" label="Email" type="email"/>
                    <TextField margin="dense" fullWidth required name="phone" label="Phone" type="tel"/>
                    <TextField margin="dense" fullWidth required name="password" label="Password"
                               type="password" autoComplete="new-password" inputProps={{minLength: 8}}/>
                </DialogContent>
                <DialogActions>
                    <Button disabled={saving} onClick={() => setOpen(false)}>Cancel</Button>
                    <Button disabled={saving} type="submit" variant="contained">Create account</Button>
                </DialogActions>
            </Box>
        </Dialog>
    </>;
}

// Define your validation schema using Yup
const validationSchema = yup.object({
    accountManager: yup
        .string()
        .required('Account manager is required'),
    rating: yup
        .string()
        .required('Vendor rating is required'),
    f_name: yup
        .string()
        .matches(/^[A-Za-z.\s]+$/, 'First name must contain only letters, spaces, and periods.')
        .required('First name is required'),

    l_name: yup
        .string()
        .matches(/^[A-Za-z.\s]+$/, 'Last name must contain only letters, spaces, and periods.')
        .required('Last name is required'),

    phone: yup
        .string()
        .required('Phone is required'),

    email: yup
        .string()
        .email('Invalid email format')
        .required('Email is required'),

    password: yup
        .string()
        .min(6, 'Password should be at least 6 characters')
        .required('Password is required'),

    confirmPassword: yup
        .string()
        .oneOf([yup.ref('password'), null], 'Passwords must match')
        .required('Confirm Password is required'),

    shop_name: yup
        .string()
        .matches(/^[A-Za-z0-9\s][A-Za-z0-9\s\W]*[A-Za-z0-9\s]$/, 'Shop name must contain only letters')
        .required('Shop name is required'),

    shop_contact: yup
        .string()
        .required('Phone is required'),

    address_line1: yup
        .string()
        .matches(/^[A-Za-z0-9\s][A-Za-z0-9\s\W]*[A-Za-z0-9\s]$/, 'Address Line 1 must not start or end with special characters')
        .required('Address is required'),

    address_line2: yup
        .string()
        .matches(/^[A-Za-z0-9\s][A-Za-z0-9\s\W]*[A-Za-z0-9\s]$/, 'Address Line 2 must not start or end with special characters')
        .required('Address is required'),

    district: yup
        .string()
        .required('District is required'),

    city: yup
        .mixed()
        .required('City is required'),

    zip_code: yup
        .string()
        .required('Zip code is required'),

    description: yup
        .string()
        .max(200, 'Short Description can be at most 200 characters')
        .required('Short description is required'),

    shop_image: yup
        .mixed()
        .test('is-file', 'Shop logo must be a valid image file.', value => value instanceof File)
        .required('Shop logo is required'),

    cover_image: yup
        .mixed()
        .test('is-file', 'Shop cover image must be a valid image file.', value => value instanceof File)
        .required('Shop cover image is required'),
    slug: yup
        .string()
        .matches(
            /^[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/,
            'Subdomain must be 1–63 lowercase characters, start with a letter, and end with a letter or number'
        )
        .required('Subdomain is required'),

});

function AddNewVendor() {
    const navigate = useNavigate();
    const [isLoadingUserId, setIsLoadingUserId] = useState(true);
    const userId = useMediaUserId();
    const userType = useUserType();

    useEffect(() => {
        if (userId) {
            setIsLoadingUserId(false);
        }
    }, [userId]);

    const [loading, setLoading] = useState(false);

    // Setup react-hook-form with yupResolver
    const {control, handleSubmit, formState: {errors}, reset} = useForm({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            f_name: '',
            l_name: '',
            email: '',
            phone: '',
            is_admin: 'Y',
            password: '',
            confirmPassword: '',
            shop_name: '',
            address_line1: '',
            address_line2: '',
            city: '',
            district: '',
            zip_code: '',
            shop_contact: '',
            shop_contact2: '',
            whatsapp_number: '',
            description: '',
            shop_image: null,
            cover_image: null,
            image: null,
            slug: '',
            accountManager: '',
            rating: '',
        }
    });


    const uploadImage = async (file, type) => {
        const data = new FormData();
        data.append('file', file);
        data.append('type', type);
        try {
            const response = await apiPost({
                path: `/media/upload?vendor_id=${userId}`,
                requestBody: data,
                headers: {'Content-Type': 'multipart/form-data'},
            });
            if (response.status === 201) {
                return response.data.data;
            } else {
                throw new Error('Image upload failed');
            }
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Error uploading image');
        }
    };


    const handleSubmitForm = async (data) => {
        setLoading(true);
        if (data.password !== data.confirmPassword) {
            showAlterToast({
                icon: 'error',
                text: 'Password and Confirm Password do not match!',
            });
            setLoading(false);
            return;
        }
        // Type check for image files
        if (!(data.shop_image instanceof File)) {
            showAlterToast({
                icon: 'error',
                text: 'Shop logo must be a valid image file.',
            });
            setLoading(false);
            return;
        }
        if (!(data.cover_image instanceof File)) {
            showAlterToast({
                icon: 'error',
                text: 'Shop cover image must be a valid image file.',
            });
            setLoading(false);
            return;
        }
        let imageData = "";
        try {
            if (data.image) {
                imageData = await uploadImage(data.image, 'profile');
            }
            const shopLogoData = await uploadImage(data.shop_image, 'profile');
            const coverImageData = await uploadImage(data.cover_image, 'banner');
            const requestBody = {
                ...data,
                sub_admin_id: parseInt(data.accountManager),
                image: imageData,
                shop_image: shopLogoData,
                cover_image: coverImageData,
            };
            const response = await apiPost({
                path: userType === 'Admin' ? '/vendor/admin/register' : '/vendor/register',
                requestBody,
            });
            if (![200, 201].includes(response.data?.status)) throw new Error(response.data?.message || 'Error registering vendor');
            showAlterToast({
                icon: 'success',
                title: response.data.message || 'Vendor registered successfully',
            });
            navigate('/vendors/vendors-list');
        } catch (error) {
            showAlterToast({
                icon: 'error',
                title: error.response?.data?.message || error.message || 'Error registering vendor',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        reset();
    };

    if (isLoadingUserId) {
        return (
            <Box sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
                <CircularProgress/>
            </Box>
        );
    }

    return (
        <Container sx={{minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: {xs: 2}}}>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2}}>
                <img alt="Category Icon" src={CategoryIcon} style={{width: 24}}/>
                <Typography variant="h5" color="textPrimary">
                    Add New Vendor
                </Typography>
                {userType === 'Admin' && <CreateMainVendor/>}
            </Box>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <AdditionalInformation
                        control={control}
                        errors={errors}
                    />
                </Grid>
                <Grid item xs={12}>
                    <VendorInformation
                        control={control}
                        errors={errors}
                    />
                </Grid>
                <Grid item xs={12}>
                    <AccountInformation
                        control={control}
                        errors={errors}
                    />
                </Grid>
                <Grid item xs={12}>
                    <ShopInformation
                        control={control}
                        errors={errors}
                    />
                </Grid>
                <Grid item xs={12}>
                    <SlugInformation
                        control={control}
                        errors={errors}
                    />
                </Grid>
                <Grid item xs={12} sx={{display: 'flex', justifyContent: 'flex-end', gap: 2}}>
                    <Button variant="outlined" sx={{width: 100}} onClick={handleReset}>
                        Reset
                    </Button>
                    <Button
                        variant="contained"
                        sx={{width: 100}}
                        onClick={handleSubmit(handleSubmitForm)}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={24}/> : 'Submit'}
                    </Button>
                </Grid>
            </Grid>
        </Container>
    );
}

export default AddNewVendor;

// NOTE: To fully fix, update child components to use react-hook-form Controller for dropdowns and file inputs, so all values are included in the form submission.
// NOTE: Deprecated Grid tags are present. Consider updating to latest MUI syntax if needed.
