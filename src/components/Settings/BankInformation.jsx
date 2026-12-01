import {AccountBalance} from "@mui/icons-material";
import {Box, Button, Grid, Typography} from "@mui/material";
import {useTheme} from '@mui/material/styles';
import MTextField from "../MarketTextField/MTextField";
import MAutocompleteTextField from "../MarketAutoCompleteTextField/MAutocompleteTextField";
import {FormProvider, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import {useEffect, useState} from 'react';
import {useUserId} from '../../hooks/useUserData';
import {apiPost} from '../../api/apiManager';
import bankData from './BankItems.json';
import {bankInformationSchema} from '../../schema/Settings/bankInformationSchema';
import {showAlterToast} from "../../utils/swalHelper.js";

function BankInformation() {
    const theme = useTheme();
    const methods = useForm({
        defaultValues: {
            bank_name: '',
            branch: '',
            holder_name: '',
            account_no: '',
        },
        resolver: yupResolver(bankInformationSchema),
    });

    const { control, handleSubmit, setValue, formState: { errors } } = methods;
    const [formData, setFormData] = useState({
        bank_name: '',
        branch: '',
        holder_name: '',
        account_no: '',
    });
    const [selectedBank, setSelectedBank] = useState(null);
    const [initialFormData, setInitialFormData] = useState({
        bank_name: '',
        branch: '',
        holder_name: '',
        account_no: '',
    });

    const vendorId = useUserId();


    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
        setValue(name, value); // Update react-hook-form state
    };

    const handleAccountNumberChange = (e) => {
        const { name, value } = e.target;
        // Filter out non-numeric characters
        const numericValue = value.replace(/\D/g, '');
        setFormData({
            ...formData,
            [name]: numericValue
        });
        setValue(name, numericValue); // Update react-hook-form state
    };

    const onSubmit = async (data) => {
        // Check if there are any changes
        const hasChanges = Object.keys(formData).some(key => formData[key] !== initialFormData[key]);

        if (!hasChanges) {
            showAlterToast({
                icon: 'info',
                title: 'No changes to update.',
            });
            return;
        }

        try {
            const response = await apiPost({
                path: '/vendor/update_bank_details',
                requestBody: {
                    vendor_id: vendorId,
                    bank_name: data.bank_name,
                    branch: data.branch,
                    holder_name: data.holder_name,
                    account_no: data.account_no,
                },
            });

            if (response.data.status === 200) {
                showAlterToast({
                    icon: 'success',
                    title: 'Bank details updated successfully!',
                });
            } else {
                showAlterToast({
                    icon: 'error',
                    title: response.data.message || 'Failed to update bank details.',
                });
            }
        } catch (error) {
            console.error('Error updating bank details:', error);
            showAlterToast({
                icon: 'error',
                title: 'An error occurred while updating bank details.',
            });
        }
    };

    useEffect(() => {
        const fetchVendorData = async () => {
            try {
                const response = await apiPost({
                    path: '/vendor/view',
                    requestBody: { id: vendorId },
                });
                const vendorData = response.data.data;
                const bankDetails = {
                    bank_name: vendorData.bankDetails.bank_name || '',
                    branch: vendorData.bankDetails.branch || '',
                    holder_name: vendorData.bankDetails.holder_name || '',
                    account_no: vendorData.bankDetails.account_no || '',
                };
                setFormData(bankDetails);
                setInitialFormData(bankDetails);
                setValue('bank_name', bankDetails.bank_name);
                setValue('branch', bankDetails.branch);
                setValue('holder_name', bankDetails.holder_name);
                setValue('account_no', bankDetails.account_no);

                // Set the selected bank
                const selectedBank = bankData.find(bank => bank["Bank Name"] === bankDetails.bank_name);
                setSelectedBank(selectedBank);
            } catch (error) {
                console.error('Error fetching vendor data:', error);
            }
        };

        if (vendorId) {
            fetchVendorData();
        }
    }, [vendorId, setValue]);

    return (
        <FormProvider {...methods}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: theme.typography.h6.fontSize,
                            fontWeight: theme.typography.h6.fontWeight,
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 1,
                        }}
                    >
                        <AccountBalance />Bank Information
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <MAutocompleteTextField
                                name="bank_name"
                                control={control}
                                label="Bank Name"
                                required
                                placeholder="Bank Name"
                                options={bankData}
                                getOptionLabel={(option) => option["Bank Name"]}
                                value={selectedBank}
                                onChange={(newValue) => {
                                    setSelectedBank(newValue);
                                    setFormData({
                                        ...formData,
                                        bank_name: newValue ? newValue["Bank Name"] : ''
                                    });
                                    setValue('bank_name', newValue ? newValue["Bank Name"] : '');
                                }}
                                error={!!errors.bank_name}
                                helperText={errors.bank_name ? errors.bank_name.message : ''}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <MTextField
                                name="branch"
                                control={control}
                                label="Branch"
                                required
                                placeholder="Branch"
                                value={formData.branch || ''}
                                onChange={handleInputChange}
                                error={!!errors.branch}
                                helperText={errors.branch ? errors.branch.message : ''}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <MTextField
                                name="holder_name"
                                control={control}
                                label="Holder Name"
                                required
                                placeholder="Holder Name"
                                value={formData.holder_name || ''}
                                onChange={handleInputChange}
                                error={!!errors.holder_name}
                                helperText={errors.holder_name ? errors.holder_name.message : ''}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <MTextField
                                name="account_no"
                                control={control}
                                label="Account Number"
                                required
                                placeholder="Account Number"
                                value={formData.account_no || ''}
                                onChange={handleAccountNumberChange}
                                error={!!errors.account_no}
                                helperText={errors.account_no ? errors.account_no.message : ''}
                            />
                        </Grid>
                    </Grid>
                    <Button variant="contained" sx={{ alignSelf: "flex-end", mt: 2 }} onClick={handleSubmit(onSubmit)}>
                        Save
                    </Button>
                </Box>
            </Box>
        </FormProvider>
    );
}

export default BankInformation;