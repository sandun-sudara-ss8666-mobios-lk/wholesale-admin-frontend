import { forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Draggable } from "@hello-pangea/dnd";
import { createTheme } from "@mui/material/styles";
import { Box, TextField, useTheme } from "@mui/material";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { selectAllThemeData } from "../../../reducers/palletteReducer.js";
import { buildCentralLogoImage, getLogoImageName } from "../../../utils/logoSettings.js";
import { apiPost } from "../../../api/apiManager.js";
import { showAlterToast } from "../../../utils/swalHelper.js";
import TemplateService from "../../../service/TemplateService.js";
import { loginAction } from "../../../reducers/auth.reducer.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import loginHero from "../../../assets/images/heroAvatar.png";
import HeroImage from "../../../assets/images/heroAvatar.png";
import welcomeLogo from "../../../assets/images/welcomeLogo.png";
import PageSkeleton from "../component/PageSkeleton.jsx";
import LTextField from "../../MarketTextField/LTextField.jsx";
import LPasswordField from "../../MarketPasswordField/LPasswordField.jsx";
import Lcaptcha from "../../Login/Lcaptcha.jsx";
import EditableText from "../component/EditableText.jsx";
import { indexProps } from "./EditLoginCom.type.js";

const phoneNumberRegex = /^[\+]?[1-9][\d]{0,15}$/;

const validationSchema = Yup.object().shape({
    email: Yup.string()
        .test("email-or-phone", "Invalid email or phone number", (value) => {
            const isValidEmail = Yup.string().email().isValidSync(value);
            const isValidPhone = phoneNumberRegex.test(value);
            return isValidEmail || isValidPhone;
        })
        .required("Email or phone number is required"),
    password: Yup.string().required("Password is required"),
    captcha: Yup.string().required("CAPTCHA is required"),
});

const defaultTextContent = {
    welcomeTitle: "WELCOME",
    welcomeDescription:
        "Sign in to access your vendor account and manage your store with ease.",
    emailLabel: "Email / Phone Number",
    emailPlaceholder: "Enter email / phone number",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter password",
    rememberMeText: "Remember Me",
    forgotPasswordText: "Forgot Password?",
    loginButtonText: "Log in",
    registerText: "Don't have an account? Register Now",
    backToHomeText: "Back to Home",
    imagePosition: "left",
};

const components = {
    default: lazy(() => import("./template/EditLoginCom.default.jsx")),
    black: lazy(() => import("./template/EditLoginCom.black.jsx")),
    modern: lazy(() => import("./template/EditLoginCom.modern.jsx")),
    classic: lazy(() => import("./template/EditLoginCom.classic.jsx")),
    minimalist: lazy(() => import("./template/EditLoginCom.minimalist.jsx")),
};

const EditLoginCom = forwardRef(
    (
        {
            selectedColorPalette,
            onEditModeChange,
            onContentChange,
            isEditMode,
            setIsEditMode,
            heroImage: propHeroImage,
            tempHeroImage: propTempHeroImage,
        },
        ref
    ) => {
        const allThemeData = useSelector(selectAllThemeData);
        const centralLogoImage = buildCentralLogoImage(allThemeData?.logoSettings, welcomeLogo);
        const centralLogoName = getLogoImageName(allThemeData?.logoSettings);
        const vendorId = useSelector((state) => state.auth.userData.id);
        const dispatch = useDispatch();
        const fontSettings = allThemeData?.fontSettings || {
            header1: {
                font: "Arial",
                style: "Regular",
                size: "20",
                color: "#000000",
            },
            header2: {
                font: "Arial",
                style: "Regular",
                size: "16",
                color: "#000000",
            },
            header3: {
                font: "Arial",
                style: "Regular",
                size: "14",
                color: "#000000",
            },
        };

        const header1 = fontSettings.header1;
        const header2 = fontSettings.header2;
        const header3 = fontSettings.header3;

        const navigate = useNavigate();
        const {
            control,
            handleSubmit,
            setValue,
            register,
            formState: { errors },
        } = useForm({
            resolver: yupResolver(validationSchema),
        });
        const theme = useTheme();
        const formRef = useRef({});
        const palette =
            selectedColorPalette ||
            useSelector((state) => state.basic.selectedPalette);
        const [rememberMe, setRememberMe] = useState(false);

        const [isLoading, setIsLoading] = useState(false);
        const [textContent, setTextContent] = useState(defaultTextContent);
        const [logoImage, setLogoImage] = useState();
        const defaultHeroObj = {
            name: null,
            file: loginHero,
            preview: loginHero,
        };
        const [heroImage, setHeroImage] = useState(defaultHeroObj);

        const [tempTextContent, setTempTextContent] = useState(defaultTextContent);
        const [tempLogoImage, setTempLogoImage] = useState({
            preview: welcomeLogo,
            file: welcomeLogo,
        });
        const [tempHeroImage, setTempHeroImage] = useState(defaultHeroObj);

        const [logoImageSize, setLogoImageSize] = useState(50);
        const [tempLogoImageSize, setTempLogoImageSize] = useState(50);
        const handleLogoImageSizeChange = (value) => {
            if (value === "") {
                setTempLogoImageSize("");
                setIsChanged(true);
                return;
            }
            const num = Number(value);
            if (!isNaN(num)) {
                const size = Math.max(16, Math.min(256, num));
                setTempLogoImageSize(size);
                setIsChanged(true);
            }
        };

        const [isChanged, setIsChanged] = useState(false);

        useImperativeHandle(ref, () => ({
            getContent: async () => {
                if (!isChanged) {
                    return {
                        isSuccess: true,
                        message: "No changes to save. in Login page",
                        name: "Login page",
                    };
                }
                let logoUrl = centralLogoName || logoImage?.name || null;
                let heroUrl = heroImage?.name || null;
                if (heroImage?.file instanceof File) {
                    const formDataHero = new FormData();
                    formDataHero.append("file", heroImage.file);
                    formDataHero.append("type", "hero");
                    const responseHero = await apiPost({
                        path: `/media/upload`,
                        requestBody: formDataHero,
                        headers: { "Content-Type": "multipart/form-data" },
                    });
                    if (responseHero.data.status === 201 && responseHero.data?.data) {
                        setHeroImage((prev) => ({
                            ...prev,
                            name: responseHero.data.data,
                        }));
                        heroUrl = responseHero.data.data;
                    }
                }
                const effectiveSize = isEditMode
                    ? (Number(tempLogoImageSize) || logoImageSize || 50)
                    : (logoImageSize || Number(tempLogoImageSize) || 50);

                const currentText = isEditMode ? tempTextContent : textContent;

                const loginPageContent = [
                    {
                        type: "Hero",
                        props: {
                            image: heroUrl,
                            position: currentText?.imagePosition || "left",
                        },
                    },
                    {
                        type: "Header",
                        props: {
                            icon: logoUrl,
                            iconSize: effectiveSize,
                            title: currentText.welcomeTitle,
                            subTitle: currentText.welcomeDescription,
                        },
                    },
                    {
                        type: "Input",
                        props: {
                            label: currentText.emailLabel,
                            placeholder: currentText.emailPlaceholder,
                            name: "email",
                            inputType: "text",
                        },
                    },
                    {
                        type: "Input",
                        props: {
                            label: currentText.passwordLabel,
                            placeholder: currentText.passwordPlaceholder,
                            name: "password",
                            inputType: "password",
                        },
                    },
                    {
                        type: "Captcha",
                        props: {
                            label: "Enter the Captcha",
                            name: "password",
                            inputType: "image",
                        },
                    },
                    {
                        type: "Action",
                        props: {
                            rememberMeLabel: currentText.rememberMeText,
                            forgotPasswordLabel: currentText.forgotPasswordText,
                        },
                    },
                    {
                        type: "Button",
                        props: {
                            text: currentText.loginButtonText,
                            variant: "contained",
                        },
                    },
                    {
                        type: "links",
                        props: {
                            registerLabel: currentText.registerText,
                            backHomeLabel: currentText.backToHomeText,
                        },
                    },
                ];
                const response = await TemplateService.templateSave({
                    name: "Login_page",
                    path: "login",
                    vendor_id: vendorId,
                    preview_image: null,
                    components: loginPageContent,
                });
                if (response.status === 200 || response.status === 201) {
                    setIsChanged(false);
                    return {
                        isSuccess: true,
                        message: "Login page content saved successfully",
                        name: "Login page",
                    };
                } else {
                    return {
                        isSuccess: false,
                        message: "Login page content save unsuccessful",
                        name: "Login page",
                    };
                }
            },
            handleSaveChanges,
            handleCancelChanges,
        }));

        const [fieldOrder, setFieldOrder] = useState([
            { id: "email-field", component: "email" },
            { id: "password-field", component: "password" },
            { id: "captcha-field", component: "captcha" },
        ]);

        const [dragDropChanges, setDragDropChanges] = useState({
            lastAction: "initialized",
            timestamp: new Date().toISOString(),
            dragState: {
                isDragging: false,
                draggedItem: null,
                draggedFrom: null,
                draggedTo: null,
                draggedComponent: null,
            },
            fieldOrderHistory: [],
            currentOrder: fieldOrder,
            changesSummary: {
                totalMoves: 0,
                lastMovedItem: null,
                lastMoveDirection: null,
            },
        });

        const setDefaultContent = () => {
            setTextContent(defaultTextContent);
            setHeroImage({
                name: null,
                file: HeroImage,
                preview: HeroImage,
            });
            setLogoImage(centralLogoImage);
            setLogoImageSize(50);

            setTempTextContent(defaultTextContent);
            setTempHeroImage({
                name: null,
                file: HeroImage,
                preview: HeroImage,
            });
            setTempLogoImage(centralLogoImage);
            setTempLogoImageSize(50);
        };

        const fetchPageContent = async () => {
            try {
                setIsLoading(true);
                const response = await TemplateService.templateView({
                    vendor_id: vendorId,
                    path: "login",
                });
                if (
                    response &&
                    (response.status === 200 || response.status === 201) &&
                    response.data &&
                    response.data.data
                ) {
                    const components = response.data.data.components || [];

                    const fetchHeroImage =
                        components.find((c) => c.type === "Hero")?.props?.image || null;
                    const headerProps = components.find((c) => c.type === "Header")?.props;
                    const fetchLogoImage = headerProps?.icon || null;
                    const fetchLogImageSize =
                        headerProps?.iconSize !== undefined && headerProps?.iconSize !== null
                            ? Number(headerProps.iconSize)
                            : 50;

                    const heroObj = {
                        name: fetchHeroImage,
                        file: null,
                        preview:
                            fetchHeroImage == null
                                ? loginHero
                                : `${import.meta.env.VITE_BASE_URL}/media/${fetchHeroImage}?type=hero`,
                    };

                    const pageLogoObj = {
                        name: fetchLogoImage,
                        file: null,
                        preview:
                            fetchLogoImage == null
                                ? welcomeLogo
                                : `${import.meta.env.VITE_BASE_URL}/media/${fetchLogoImage}?type=logo`,
                    };
                    const logoObj = centralLogoName ? centralLogoImage : pageLogoObj;

                    const fetchContent = {
                        welcomeTitle:
                            components.find((c) => c.type === "Header")?.props?.title || "",
                        welcomeDescription:
                            components.find((c) => c.type === "Header")?.props?.subTitle || "",
                        emailLabel:
                            components.find(
                                (c) => c.type === "Input" && c.props.name === "email"
                            )?.props?.label || "",
                        emailPlaceholder:
                            components.find(
                                (c) => c.type === "Input" && c.props.name === "email"
                            )?.props?.placeholder || "",
                        passwordLabel:
                            components.find(
                                (c) => c.type === "Input" && c.props.name === "password"
                            )?.props?.label || "",
                        passwordPlaceholder:
                            components.find(
                                (c) => c.type === "Input" && c.props.name === "password"
                            )?.props?.placeholder || "",
                        rememberMeText:
                            components.find((c) => c.type === "Action")?.props
                                ?.rememberMeLabel || "",
                        forgotPasswordText:
                            components.find((c) => c.type === "Action")?.props
                                ?.forgotPasswordLabel || "",
                        loginButtonText:
                            components.find((c) => c.type === "Button")?.props?.text || "",
                        registerText:
                            components.find((c) => c.type === "links")?.props
                                ?.registerLabel || "",
                        backToHomeText:
                            components.find((c) => c.type === "links")?.props
                                ?.backHomeLabel || "",
                        logoImage: logoObj,
                        heroImage: heroObj,
                        logoImageSize: fetchLogImageSize,
                        imagePosition: components.find((c) => c.type === "Hero")?.props?.position || "left",
                    };
                    setTextContent(fetchContent);
                    setLogoImage(logoObj);
                    setHeroImage(heroObj);
                    setLogoImageSize(fetchLogImageSize);

                    setTempTextContent(fetchContent);
                    setTempLogoImage(logoObj);
                    setTempHeroImage(heroObj);
                    setTempLogoImageSize(fetchLogImageSize);
                    if (onContentChange) {
                        onContentChange({ heroImage: heroObj });
                    }
                } else {
                    setDefaultContent();
                }
            } catch (error) {
                console.error("Error fetching login page content:", error);
                setDefaultContent();
            } finally {
                setIsLoading(false);
            }
        };

        const handleSaveChanges = () => {
            const changesSummary = {
                previousContent: textContent,
                newContent: tempTextContent,
                changedFields: [],
                logoChanged: logoImage !== tempLogoImage,
                previousLogo: logoImage,
                newLogo: tempLogoImage,
            };

            Object.keys(tempTextContent).forEach((key) => {
                if (textContent[key] !== tempTextContent[key]) {
                    changesSummary.changedFields.push({
                        field: key,
                        oldValue: textContent[key],
                        newValue: tempTextContent[key],
                    });
                }
            });

            setTextContent(tempTextContent);
            setLogoImage(tempLogoImage);
            setHeroImage(tempHeroImage);
            const savedSize = Number(tempLogoImageSize) || logoImageSize || 50;
            if (savedSize !== logoImageSize) {
                setIsChanged(true);
            }
            setLogoImageSize(savedSize);
            setTempLogoImageSize(savedSize);
            setIsEditMode(false);
            if (onContentChange) {
                onContentChange({ heroImage: tempHeroImage });
            }
        };

        const handleCancelChanges = () => {
            setTempTextContent({ ...textContent });
            setTempLogoImage(logoImage);
            setTempLogoImageSize(logoImageSize);
            setTempHeroImage(heroImage);
            setIsEditMode(false);
        };

        const handleTextChange = useCallback((field, value) => {
            setTempTextContent((prev) => ({
                ...prev,
                [field]: value,
            }));
            setIsChanged(true);
        }, []);

        const handleRestoreDefault = useCallback((field) => {
            setTempTextContent((prev) => ({
                ...prev,
                [field]: defaultTextContent[field],
            }));
            setIsChanged(true);
        }, []);

        const handleHeroImageUpload = (event) => {
            const file = event.target.files[0];
            if (file) {
                if (!file.type.startsWith("image/")) {
                    alert("Please select a valid image file");
                    return;
                }
                if (file.size > 5 * 1024 * 1024) {
                    alert("File size should be less than 5MB");
                    return;
                }
                const reader = new FileReader();
                reader.onload = (e) => {
                    const uploadedHero = { preview: e.target.result, file: file };
                    setTempHeroImage(uploadedHero);
                    setIsChanged(true);
                    if (onContentChange) {
                        onContentChange({ heroImage: uploadedHero });
                    }
                };
                reader.readAsDataURL(file);
            }
        };

        const handleRestoreHero = () => {
            const restoredHero = { preview: loginHero, file: null };
            setTempHeroImage(restoredHero);
            setIsChanged(true);
            if (onContentChange) {
                onContentChange({ heroImage: restoredHero });
            }
        };

        useEffect(() => {
            if (!centralLogoName) return;
            setLogoImage(centralLogoImage);
            setTempLogoImage(centralLogoImage);
        }, [centralLogoName, centralLogoImage.preview]);

        useEffect(() => {
            fetchPageContent();
            const initialChanges = {
                lastAction: "component_mounted",
                timestamp: new Date().toISOString(),
                dragState: {
                    isDragging: false,
                    draggedItem: null,
                    draggedFrom: null,
                    draggedTo: null,
                    draggedComponent: null,
                },
                fieldOrderHistory: [fieldOrder],
                currentOrder: fieldOrder,
                changesSummary: {
                    totalMoves: 0,
                    lastMovedItem: null,
                    lastMoveDirection: null,
                },
            };
            setDragDropChanges(initialChanges);
        }, []);

        useEffect(() => {
            setDragDropChanges((prevChanges) => {
                const updatedChanges = {
                    ...prevChanges,
                    currentOrder: fieldOrder,
                    lastAction: "field_order_updated",
                    timestamp: new Date().toISOString(),
                };
                return updatedChanges;
            });
        }, [fieldOrder]);

        const dynamicTheme = createTheme({
            palette: {
                primary: {
                    light: selectedColorPalette?.secondary || "#B7E1BC",
                    main: selectedColorPalette?.primary || "#4EC25C",
                    dark: selectedColorPalette?.primary || "#4EC25C",
                    contrastText: "#FFFFFF",
                },
                secondary: {
                    main: selectedColorPalette?.secondary || "#B7E1BC",
                },
                accent: {
                    main: selectedColorPalette?.accent || "#000000",
                },
            },
        });

        const onSubmit = async (formData) => {
            try {
                const captchaResponse = await apiPost({
                    path: "/user/captcha/validate",
                    requestBody: {
                        captchaId: formRef.current.captchaID,
                        captchaText: formRef.current.captcha,
                    },
                });

                if (captchaResponse.data.data === "VALIDATED") {
                    const response = await apiPost({
                        path: "/auth/vendor/login",
                        requestBody: {
                            email: formData.email,
                            password: formData.password,
                        },
                    });

                    if (response.status === 201) {
                        const { access_token, ...userData } = response.data.data;
                        localStorage.setItem("access_token", access_token);
                        localStorage.setItem("rf_token", userData.refresh_token);
                        localStorage.setItem("remember", rememberMe ? "true" : "false");

                        dispatch(
                            loginAction({
                                token: access_token,
                                userData: userData,
                                expiry: response.data.data.expiry,
                            })
                        );
                        navigate("/dashboard");

                        showAlterToast({
                            icon: "success",
                            title: "Vendor signed in",
                        });
                    }
                } else {
                    throw new Error("Invalid CAPTCHA");
                }
            } catch (error) {
                console.error("Error during form submission:", error);
                formRef.current.fetchCaptcha();

                showAlterToast({
                    icon: "error",
                    title:
                        error?.response?.data?.message ||
                        "Invalid CAPTCHA. Please try again.",
                });
            }
        };

        const handleDragEnd = (result) => {
            const dragEndTimestamp = new Date().toISOString();

            if (!result.destination) {
                setDragDropChanges((prevChanges) => {
                    const cancelledChanges = {
                        ...prevChanges,
                        lastAction: "drag_cancelled",
                        timestamp: dragEndTimestamp,
                        dragState: {
                            isDragging: false,
                            draggedItem: result.draggableId,
                            draggedFrom: result.source.index,
                            draggedTo: null,
                            draggedComponent: fieldOrder[result.source.index]?.component,
                        },
                    };
                    return cancelledChanges;
                });
                return;
            }

            const previousOrder = [...fieldOrder];
            const items = Array.from(fieldOrder);
            const [reorderedItem] = items.splice(result.source.index, 1);
            items.splice(result.destination.index, 0, reorderedItem);

            const moveDirection =
                result.destination.index > result.source.index ? "down" : "up";

            setDragDropChanges((prevChanges) => {
                const newChanges = {
                    lastAction: "drag_completed",
                    timestamp: dragEndTimestamp,
                    dragState: {
                        isDragging: false,
                        draggedItem: result.draggableId,
                        draggedFrom: result.source.index,
                        draggedTo: result.destination.index,
                        draggedComponent: reorderedItem.component,
                    },
                    fieldOrderHistory: [...prevChanges.fieldOrderHistory, previousOrder],
                    currentOrder: items,
                    changesSummary: {
                        totalMoves: prevChanges.changesSummary.totalMoves + 1,
                        lastMovedItem: reorderedItem,
                        lastMoveDirection: moveDirection,
                    },
                    detailedChange: {
                        movedItem: reorderedItem,
                        fromPosition: result.source.index,
                        toPosition: result.destination.index,
                        direction: moveDirection,
                        previousOrder: previousOrder.map((item) => ({
                            component: item.component,
                            id: item.id,
                        })),
                        newOrder: items.map((item) => ({
                            component: item.component,
                            id: item.id,
                        })),
                        componentsOrder: {
                            before: previousOrder.map((item) => item.component),
                            after: items.map((item) => item.component),
                        },
                    },
                };
                return newChanges;
            });

            setFieldOrder(items);
        };

        const handleDragStart = (start) => {
            setDragDropChanges((prevChanges) => {
                const startChanges = {
                    ...prevChanges,
                    lastAction: "drag_started",
                    timestamp: new Date().toISOString(),
                    dragState: {
                        isDragging: true,
                        draggedItem: start.draggableId,
                        draggedFrom: start.source.index,
                        draggedTo: null,
                        draggedComponent: fieldOrder[start.source.index]?.component,
                    },
                };
                return startChanges;
            });
        };

        const handleDragUpdate = (update) => {
            setDragDropChanges((prevChanges) => {
                const updateChanges = {
                    ...prevChanges,
                    lastAction: "drag_updating",
                    timestamp: new Date().toISOString(),
                    dragState: {
                        ...prevChanges.dragState,
                        draggedTo: update.destination?.index || null,
                    },
                };
                return updateChanges;
            });
        };

        const renderFormField = (fieldInfo, index) => {
            const { id, component } = fieldInfo;

            let fieldComponent;
            switch (component) {
                case "email":
                    fieldComponent = (
                        <Box sx={{ mb: isEditMode ? 1 : 1 }}>
                            <Box sx={{ mb: isEditMode ? 1 : 0, mt: isEditMode ? 1 : 0 }}>
                                <EditableText
                                    field="emailLabel"
                                    value={tempTextContent?.emailLabel}
                                    variant="subtitle2"
                                    sx={{
                                        mb: isEditMode ? 1 : 0.5,
                                        color: theme.palette.text.primary,
                                        fontSize: "h6",
                                        fontFamily: header2?.font || "Arial",
                                        fontWeight: header2?.style === "Bold" ? "bold" : "normal",
                                    }}
                                    isEditMode={isEditMode}
                                    tempTextContent={tempTextContent}
                                    handleTextChange={handleTextChange}
                                    handleRestoreDefault={handleRestoreDefault}
                                />
                            </Box>
                            <Box>
                                {control && (
                                    <LTextField
                                        name="email"
                                        control={control}
                                        placeholder={
                                            isEditMode
                                                ? tempTextContent?.emailPlaceholder
                                                : textContent?.emailPlaceholder
                                        }
                                        error={!!errors.email}
                                        helperText={errors?.email?.message}
                                    />
                                )}
                            </Box>

                            {isEditMode && (
                                <TextField
                                    value={tempTextContent?.emailPlaceholder}
                                    onChange={(e) =>
                                        handleTextChange("emailPlaceholder", e.target.value)
                                    }
                                    variant="standard"
                                    size="small"
                                    placeholder="Edit Placeholder"
                                    sx={{
                                        mt: 1,
                                        mb: 1,
                                        width: "100%",
                                        "& .MuiInputBase-input": {
                                            fontSize: "0.75rem",
                                            color: theme.palette.text.secondary,
                                        },
                                    }}
                                />
                            )}
                        </Box>
                    );
                    break;

                case "password":
                    fieldComponent = (
                        <Box sx={{ mb: 1 }}>
                            <EditableText
                                field="passwordLabel"
                                value={tempTextContent?.passwordLabel}
                                variant="subtitle2"
                                sx={{
                                    mb: 0.5,
                                    color: theme.palette.text.primary,
                                    fontSize: "h6",
                                    fontFamily: header2?.font || "Arial",
                                    fontWeight: header2?.style === "Bold" ? "bold" : "normal",
                                }}
                                isEditMode={isEditMode}
                                tempTextContent={tempTextContent}
                                handleTextChange={handleTextChange}
                                handleRestoreDefault={handleRestoreDefault}
                            />

                            <LPasswordField
                                name="password"
                                control={control}
                                placeholder={
                                    isEditMode
                                        ? tempTextContent?.passwordPlaceholder
                                        : textContent?.passwordPlaceholder
                                }
                                error={!!errors.password}
                                helperText={errors?.password?.message}
                            />

                            {isEditMode && (
                                <TextField
                                    value={tempTextContent?.passwordPlaceholder}
                                    onChange={(e) =>
                                        handleTextChange("passwordPlaceholder", e.target.value)
                                    }
                                    variant="standard"
                                    size="small"
                                    placeholder="Edit Placeholder"
                                    sx={{
                                        width: "100%",
                                        "& .MuiInputBase-input": {
                                            fontSize: "0.75rem",
                                            color: theme.palette.text.secondary,
                                        },
                                    }}
                                />
                            )}
                        </Box>
                    );
                    break;

                case "captcha":
                    fieldComponent = (
                        <Box
                            sx={{ mt: isEditMode ? 2 : 0, minHeight: "120px", width: "100%" }}
                        >
                            <Lcaptcha
                                formRef={formRef}
                                register={register}
                                setValue={setValue}
                                error={errors?.captcha}
                                sx={{
                                    width: "100%",
                                    "& .MuiInputBase-root": { width: "100%" },
                                    "& .MuiFormControl-root": { width: "100%" },
                                    "& .captcha-input": { width: "100%" },
                                }}
                            />
                        </Box>
                    );
                    break;

                default:
                    console.log(`Unknown component type: ${component}`);
                    return null;
            }

            return (
                <Draggable draggableId={id} index={index} key={id}>
                    {(provided, snapshot) => (
                        <Box
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            sx={{
                                mb: snapshot.isDragging ? 2 : { xs: 0.6, sm: 0.8 },
                                transform: snapshot.isDragging ? "rotate(2deg)" : "none",
                                transition: snapshot.isDragging
                                    ? "none"
                                    : "transform 0.2s ease",
                                boxShadow: snapshot.isDragging
                                    ? `0 8px 25px rgba(0,0,0,0.3)`
                                    : "none",
                                cursor: snapshot.isDragging ? "grabbing" : "grab",
                                zIndex: snapshot.isDragging ? 1000 : 1,
                                backgroundColor: snapshot.isDragging
                                    ? selectedColorPalette?.secondary
                                        ? `${selectedColorPalette.secondary}20`
                                        : "rgba(255, 255, 255, 0.9)"
                                    : "transparent",
                                borderRadius: snapshot.isDragging ? "4px" : "0",
                                padding: snapshot.isDragging ? "4px" : "0",
                                minHeight: "auto",
                            }}
                        >
                            {fieldComponent}
                        </Box>
                    )}
                </Draggable>
            );
        };
        const { templateId } = useParams();
        const templateName = getTemplateName(templateId);
        const SelectedComponent = components[templateName] || components.default;

        return (
            <>
                {isLoading ? (
                    <PageSkeleton
                        width="100%"
                        height="100px"
                        selectedColorPalette={selectedColorPalette}
                    />
                ) : (
                    <Suspense fallback={<PageSkeleton width="100%" height="100px"
                        selectedColorPalette={selectedColorPalette} />}>
                        <SelectedComponent
                            selectedColorPalette={selectedColorPalette}
                            isEditMode={isEditMode}
                            textContent={textContent}
                            tempTextContent={tempTextContent}
                            logoImage={logoImage}
                            tempLogoImage={tempLogoImage}
                            heroImage={propHeroImage || heroImage}
                            tempHeroImage={propTempHeroImage || propHeroImage || tempHeroImage}
                            logoImageSize={logoImageSize}
                            tempLogoImageSize={tempLogoImageSize}
                            handleHeroImageUpload={handleHeroImageUpload}
                            handleRestoreHero={handleRestoreHero}
                            handleLogoImageSizeChange={handleLogoImageSizeChange}
                            handleTextChange={handleTextChange}
                            handleRestoreDefault={handleRestoreDefault}
                            handleSubmit={handleSubmit}
                            onSubmit={onSubmit}
                            renderFormField={renderFormField}
                            fieldOrder={fieldOrder}
                            handleDragEnd={handleDragEnd}
                            handleDragStart={handleDragStart}
                            handleDragUpdate={handleDragUpdate}
                            control={control}
                            errors={errors}
                            register={register}
                            setValue={setValue}
                            formRef={formRef}
                            rememberMe={rememberMe}
                            setRememberMe={setRememberMe}
                            dynamicTheme={dynamicTheme}
                            header1={header1}
                            header2={header2}
                            header3={header3}
                            theme={theme}
                            isLoading={isLoading}
                            buttonSettings={allThemeData?.buttonSettings}
                        />
                    </Suspense>
                )}
            </>
        );
    }
);

EditLoginCom.displayName = "EditLoginCom";

EditLoginCom.propTypes = indexProps;

EditLoginCom.defaultProps = {
    selectedColorPalette: null,
    onEditModeChange: () => {
    },
    onContentChange: () => {
    },
};

export default EditLoginCom;
