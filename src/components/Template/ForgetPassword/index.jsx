import {forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useState} from "react";
import {useParams} from "react-router-dom";
import {useSelector} from "react-redux";

import TemplateService from "../../../service/TemplateService.js";
import PageSkeleton from "../component/PageSkeleton.jsx";
import getTemplateName from "../../../utils/getTemplateName.js";
import ForgetPasswordOtpSection from "./ForgetPasswordOtpSection/index.jsx";
import {Box, Divider, Typography} from "@mui/material";
import ForgetPasswordNewPasswordSection from "./ForgetPasswordNewPasswordSection/index.jsx";
import ForgetPasswordEmailSection from "./ForgetPasswordEmailSection/index.jsx";

const defaultPageContent = {
    emailSection: {
        title: "Enter Your Email",
        emailTexFiledPlaceholder: "Enter Email or Phone Number",
        btnText: "Send",
        goBackText: "Go Back to Sign In"
    },
    otpSection: {
        title: "Enter Your OTP",
        subTitle: "A Verification code has been sent to your Email",
        resendText: "Resend OTP",
        verifyBtnText: "Verify",
        resendBtnText: "Resend OTP",
        goBackText: "Go Back to Sign In"
    },
    passwordSection: {
        title: "Reset Password",
        subTitle: "Sign in to access your account and explore a world of endless shopping possibilities.",
        newPasswordPlaceholder: "Enter New Password",
        confirmPasswordPlaceholder: "Enter Password Again",
        saveBtnText: "Save"
    }
};


const EditForgetPasswordCom = forwardRef(({selectedColorPalette, isEditMode}, ref) => {
    const [isLoading, setIsLoading] = useState(false);
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const vendorId = useSelector((state) => state.auth.userData.id);
    const [isChanged, setIsChanged] = useState(false);
    const [pageContent, setPageContent] = useState(null);
    const [tempPageContent, setTempPageContent] = useState(null);

    const handleSaveChanges = () => {
        setPageContent(tempPageContent);
    };

    const handleCancelChanges = () => {
        setTempPageContent(pageContent);
    };

    const fetchPageContent = async () => {
        try {
            setIsLoading(true);
            const response = await TemplateService.templateView({
                vendor_id: vendorId,
                path: "forgot-password",
            });
            if (response.status === 201 && response.data && response.data.data) {
                const components = response.data.data.components || [];
                const email = components.find((c) => c.type === "Email");
                const otp = components.find((c) => c.type === "Otp");
                const password = components.find((c) => c.type === "Password");
                const content = {
                    emailSection: email.props,
                    otpSection: otp.props,
                    newPasswordSection: password.props,
                };
                setPageContent(content);
                setTempPageContent(content);
            } else {
                setPageContent(defaultPageContent);
                setTempPageContent(defaultPageContent);
            }
        } catch (error) {
            console.log(error);
            setPageContent(defaultPageContent);
            setTempPageContent(defaultPageContent);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (value, index) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
    };

    useImperativeHandle(ref, () => ({
        getContent: async () => {
            try {
                if (!isChanged) {
                    console.log("No changes to save. in Forget password page");
                    return {
                        isSuccess: true,
                        message: "No changes to save. in Forget password page",
                        name: "Forget password page",
                    };
                }
                const contentToSave = [
                    {
                        type: "Email",
                        props: {
                            title: pageContent.emailSection.title,
                            emailTexFiledPlaceholder: pageContent.emailSection.emailTexFiledPlaceholder,
                            btnText: pageContent.emailSection.btnText,
                            goBackText: pageContent.emailSection.goBackText,
                        },
                        settings: {}
                    },
                    {
                        type: "Otp",
                        props: {
                            title: pageContent.otpSection.title,
                            subTitle: pageContent.otpSection.subTitle,
                            resendText: pageContent.otpSection.resendText,
                            verifyBtnText: pageContent.otpSection.verifyBtnText,
                            resendBtnText: pageContent.otpSection.resendBtnText,
                            goBackText: pageContent.otpSection.goBackText,
                        },
                        settings: {}
                    },
                    {
                        type: "Password",
                        props: {
                            title: pageContent.passwordSection.title,
                            subTitle: pageContent.passwordSection.subTitle,
                            newPasswordPlaceholder: pageContent.passwordSection.newPasswordPlaceholder,
                            confirmPasswordPlaceholder: pageContent.passwordSection.confirmPasswordPlaceholder,
                            saveBtnText: pageContent.passwordSection.saveBtnText,
                        },
                        settings: {}
                    }
                ];
                console.log(contentToSave)
                const response = await TemplateService.templateSave({
                    name: "Forget Password Page",
                    path: "forgot-password",
                    vendor_id: vendorId,
                    preview_image: null,
                    components: contentToSave,
                });
                if (response.status == 201) {
                    return {
                        isSuccess: true,
                        message: "forget password page content saved successfully",
                        name: "forgetPassword page",
                    };
                } else {
                    return {
                        isSuccess: false,
                        message: "forget password page content save unsuccessful",
                        name: "forgetPassword page",
                    };
                }
            } catch (error) {
                console.log(error);
            }
        },
        handleSaveChanges,
        handleCancelChanges
    }));

    const handelChangeText = (field, value) => {
        const keys = field.split(".");
        setTempPageContent((prev) => ({
            ...prev,
            [keys[0]]: {
                ...prev[keys[0]],
                [keys[1]]: value
            }
        }));
        setIsChanged(true);
    };

    const handleRestoreDefault = (field) => {
        const keys = field.split(".");
        setTempPageContent((prev) => ({
            ...prev,
            [keys[0]]: {
                ...prev[keys[0]],
                [keys[1]]: pageContent[keys[0]][keys[1]],
            }
        }));
    };

    useEffect(() => {
        fetchPageContent();
    }, []);

    const handleOtpChange = (value, index) => {
        handleChange(value, index);
    };

    const emailOnTextChange = (field, value) => {
        handelChangeText(`emailSection.${field}`, value);
    };

    const emailOnRestoreDefault = (field) => {
        handleRestoreDefault(`emailSection.${field}`);
    };

    const otpOnTextChange = (field, value) => {
        handelChangeText(`otpSection.${field}`, value);
    };

    const otpOnRestoreDefault = (field) => {
        handleRestoreDefault(`otpSection.${field}`);
    };

    const passwordOnTextChange = (field, value) => {
        handelChangeText(`passwordSection.${field}`, value);
    };

    const passwordOnRestoreDefault = (field) => {
        handleRestoreDefault(`passwordSection.${field}`);
    };

    return (
        isLoading ? <PageSkeleton/> :
            <Suspense fallback={<PageSkeleton/>}>
                <Box display="flex" gap={2} flexDirection="column" justifyContent="center" alignItems="center"
                     minHeight="100vh" bgcolor="#111" p={2}
                     sx={{ "& .MuiCard-root": { maxWidth: "100%" } }}>
                    <Box sx={{width: "100%", border: "2px solid #333", borderRadius: 2, backgroundColor: "#222"}}>
                        <Typography sx={{pl: 2, fontWeight: 800, color: "#ccc"}}>Enter Email Section</Typography>
                        <Divider sx={{borderColor: "#333"}}/>
                        <ForgetPasswordEmailSection
                            sectionData={tempPageContent?.emailSection}
                            isEditMode={isEditMode}
                            selectedColorPalette={selectedColorPalette}
                            onTextChange={emailOnTextChange}
                            onRestoreDefault={emailOnRestoreDefault}
                        />
                    </Box>

                    <Box sx={{width: "100%", border: "2px solid #333", borderRadius: 2, backgroundColor: "#222"}}>
                        <Typography sx={{pl: 2, fontWeight: 800, color: "#ccc"}}>OTP Section</Typography>
                        <Divider sx={{borderColor: "#333"}}/>
                        <ForgetPasswordOtpSection
                            sectionData={tempPageContent?.otpSection}
                            isEditMode={isEditMode}
                            selectedColorPalette={selectedColorPalette}
                            otp={otp}
                            onOtpChange={handleOtpChange}
                            onTextChange={otpOnTextChange}
                            onRestoreDefault={otpOnRestoreDefault}
                        />
                    </Box>

                    <Box sx={{width: "100%", border: "2px solid #333", borderRadius: 2, backgroundColor: "#222"}}>
                        <Typography sx={{pl: 2, fontWeight: 800, color: "#ccc"}}>New Password Section</Typography>
                        <Divider sx={{borderColor: "#333"}}/>
                        <ForgetPasswordNewPasswordSection
                            sectionData={tempPageContent?.newPasswordSection}
                            isEditMode={isEditMode}
                            selectedColorPalette={selectedColorPalette}
                            showPassword={showPassword}
                            showConfirmPassword={showConfirmPassword}
                            onTogglePassword={() => setShowPassword(!showPassword)}
                            onToggleConfirmPassword={() => setShowConfirmPassword(!showConfirmPassword)}
                            onTextChange={passwordOnTextChange}
                            onRestoreDefault={passwordOnRestoreDefault}
                        />
                    </Box>
                </Box>
            </Suspense>
    );
});


export default EditForgetPasswordCom;
