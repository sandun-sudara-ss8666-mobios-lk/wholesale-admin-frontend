import {Backdrop, Box, Button, Fade, Grid, Modal, Typography} from "@mui/material";
import PersonIcon from '@mui/icons-material/Person';
import HeaderSection from "./HeaderSection";
import {useTheme} from '@mui/material/styles';
import {FormProvider, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import {BasicInformationSchema} from '../../schema/Settings/BasicInformationSchema';
import {useEffect, useState} from "react";
import {useUserId} from "../../hooks/useUserData";
import {fetchUserData} from "../../utils/fetchUserData";
import {updateUserData} from "../../utils/updateUserData";
import {useDispatch} from 'react-redux';
import {logoutAction} from '../../reducers/auth.reducer';
import {useNavigate} from 'react-router-dom';
import MTextField from "../MarketTextField/MTextField";
import {showAlterToast} from "../../utils/swalHelper.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function BasicInformation() {
    const theme = useTheme();
    const userId = useUserId();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [openModal, setOpenModal] = useState(false);
    const [avatarImage, setAvatarImage] = useState('');

    const methods = useForm({
        resolver: yupResolver(BasicInformationSchema),
        defaultValues: {
            f_name: '',
            l_name: '',
            email_address: '',
            phone_number: '',
            image: null
        }
    });

    const { control, handleSubmit, reset, watch, formState: { isDirty }, setValue } = methods;
    const formValues = watch();
    const [initialData, setInitialData] = useState({});


    useEffect(() => {
        const fetchData = async () => {
            if (userId) {
                try {
                    const userData = await fetchUserData(userId);
                    const initialValues = {
                        f_name: userData.f_name,
                        l_name: userData.l_name,
                        email_address: userData.email,
                        phone_number: userData.phone,
                        image: userData.image
                    };

                    reset(initialValues);
                    setInitialData(initialValues);

                    if (userData.image) {
                        setAvatarImage(`${BASE_URL}/media/${userData.image}?type=profile`);
                    }
                } catch (error) {
                    console.error('Error fetching user data:', error);
                }
            }
        };
        fetchData();
    }, [userId, reset]);


    const handleLogout = () => {
        dispatch(logoutAction());
        localStorage.clear();
        navigate('/');
    };

    const onSubmit = async (data) => {
        if (!isDirty) {
            showAlterToast({icon: 'info', title: 'No changes to update'});
            return;
        }

        try {
            await updateUserData(userId, data);
            setOpenModal(true);
            setInitialData(data);
        } catch (error) {
            showAlterToast({
                icon: 'error',
                title: error.response?.data?.message || 'Failed to update basic information.',
            });
        }
    };

    return (
        <FormProvider {...methods}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                           {/* Replace the avatar section with HeaderSection */}
                           <HeaderSection 
    userImage={watch('image')} 
    onImageUpdate={(imageName) => {
        setValue('image', imageName, { shouldDirty: true }); // Mark field as dirty
        methods.trigger('image'); // Validate field
    }}
/>


                <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <PersonIcon /> Basic Information
                    </Typography>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <MTextField 
                                name="f_name" 
                                label="First Name" 
                                required
                                error={!!methods.formState.errors.f_name}
                                helperText={methods.formState.errors.f_name?.message}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <MTextField 
                                name="l_name" 
                                label="Last Name" 
                                required
                                error={!!methods.formState.errors.l_name}
                                helperText={methods.formState.errors.l_name?.message}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <MTextField 
                                name="email_address" 
                                label="Email Address" 
                                required
                                error={!!methods.formState.errors.email_address}
                                helperText={methods.formState.errors.email_address?.message}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <MTextField 
                                name="phone_number" 
                                label="Phone Number" 
                                required
                                error={!!methods.formState.errors.phone_number}
                                helperText={methods.formState.errors.phone_number?.message}
                            />
                        </Grid>
                    </Grid>

                    <Button 
                        type="submit" 
                        variant="contained" 
                        sx={{ mt: 2, float: 'right' }}
                    >
                        Save Changes
                    </Button>
                </Box>

                <Modal
                open={openModal}
                onClose={() => {}}
                closeAfterTransition
                BackdropComponent={Backdrop}
                BackdropProps={{
                timeout: 500,
                }}
            >
                <Fade in={openModal}>
                <Box
                    sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: { xs: 'calc(100vw - 24px)', sm: 'fit-content' },
                    maxWidth: 'calc(100vw - 24px)',
                    maxHeight: 'calc(100vh - 24px)',
                    overflowY: 'auto',
                    bgcolor: 'background.paper',
                    boxShadow: 24,
                    p: { xs: 2.5, sm: 4 },
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    borderRadius: 1,
                    }}
                >
                    <Typography variant="h4" component="h2" sx={{ color: theme.palette.success.main }}>
                        Basic information updated successfully!
                    </Typography>
                    <Typography variant="h6" sx={{ mt: 2, textAlign: 'center' }}>
                        You will be logged out. Please log in again.
                    </Typography>
                    <Button variant="contained" sx={{ mt: 3 }} onClick={handleLogout}>
                        Logout
                    </Button>
                </Box>
                </Fade>
            </Modal>
            </Box>
        </FormProvider>
    );
}

export default BasicInformation;