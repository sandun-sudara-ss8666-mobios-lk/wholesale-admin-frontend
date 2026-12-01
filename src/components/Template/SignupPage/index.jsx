import { forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Draggable } from "@hello-pangea/dnd";
import { createTheme } from "@mui/material/styles";
import { Box, TextField, useTheme } from "@mui/material";
import { useParams } from "react-router-dom";
import * as Yup from "yup";
import { useSelector } from "react-redux";
import { selectAllThemeData } from "../../../reducers/palletteReducer.js";
import { buildCentralLogoImage, getLogoImageName } from "../../../utils/logoSettings.js";
import { apiPost } from "../../../api/apiManager.js";
import TemplateService from "../../../service/TemplateService.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import loginHero from "../../../assets/images/heroAvatar.png";
import welcomeLogo from "../../../assets/images/welcomeLogo.png";
import PageSkeleton from "../component/PageSkeleton.jsx";
import LTextField from "../../MarketTextField/LTextField.jsx";
import LPasswordField from "../../MarketPasswordField/LPasswordField.jsx";
import Lcaptcha from "../../Login/Lcaptcha.jsx";
import EditableText from "../component/EditableText.jsx";
import { indexProps } from "./EditSignupCom.type.js";

const phoneNumberRegex = /^[\+]?[1-9][\d]{0,15}$/;

const validationSchema = Yup.object().shape({
  firstName: Yup.string().required("First name is required"),
  lastName: Yup.string().required("Last name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phoneNumber: Yup.string()
    .test("phone", "Invalid phone number", (value) => {
      return phoneNumberRegex.test(value);
    })
    .required("Phone number is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm password is required"),
  captcha: Yup.string().required("CAPTCHA is required"),
});

const defaultTextContent = {
  welcomeTitle: "WELCOME",
  welcomeDescription:
    "Create your vendor account and start managing your store with ease.",
  firstNameLabel: "First Name",
  firstNamePlaceholder: "Enter your first name",
  lastNameLabel: "Last Name",
  lastNamePlaceholder: "Enter your last name",
  emailLabel: "Email Address",
  emailPlaceholder: "Enter your email",
  phoneLabel: "Phone Number",
  phonePlaceholder: "Enter your phone number",
  passwordLabel: "Password",
  passwordPlaceholder: "Minimum 8 character long password",
  confirmPasswordLabel: "Confirm Password",
  confirmPasswordPlaceholder: "Minimum 8 character long password",
  termsText:
    "By creating an account, I confirm that I've read and agree to Terms & Conditions.",
  signupButtonText: "Sign up",
  loginText: "Already have an account? Login",
  backToHomeText: "Back to Home",
  imagePosition: "left",
};

const components = {
  default: lazy(() => import("./template/EditSignupCom.default.jsx")),
  black: lazy(() => import("./template/EditSignupCom.black.jsx")),
  modern: lazy(() => import("./template/EditSignupCom.modern.jsx")),
  classic: lazy(() => import("./template/EditSignupCom.classic.jsx")),
  minimalist: lazy(() => import("./template/EditSignupCom.minimalist.jsx")),
};

const EditSignupCom = forwardRef(({
  selectedColorPalette,
  isEditMode,
  setIsEditMode,
  heroImage: propHeroImage,
  tempHeroImage: propTempHeroImage,
  onContentChange,
}, ref) => {
  const allThemeData = useSelector(selectAllThemeData);
  const centralLogoImage = buildCentralLogoImage(allThemeData?.logoSettings, welcomeLogo);
  const centralLogoName = getLogoImageName(allThemeData?.logoSettings);
  const vendorId = useSelector((state) => state.auth.userData.id);
  const fontSettings = allThemeData?.fontSettings || {
    header1: { font: "Arial", style: "Regular", size: "20", color: "#000000" },
    header2: { font: "Arial", style: "Regular", size: "16", color: "#000000" },
    header3: { font: "Arial", style: "Regular", size: "14", color: "#000000" },
  };

  const header1 = fontSettings.header1;
  const header2 = fontSettings.header2;
  const header3 = fontSettings.header3;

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
  const defaultHeroObj = { name: null, file: loginHero, preview: loginHero };
  const [heroImage, setHeroImage] = useState(defaultHeroObj);
  const [logoImage, setLogoImage] = useState();
  const [logoImageSize, setLogoImageSize] = useState(32);

  const [textContent, setTextContent] = useState(defaultTextContent);
  const [tempTextContent, setTempTextContent] = useState(defaultTextContent);
  const [tempHeroImage, setTempHeroImage] = useState(defaultHeroObj);
  const [tempLogoImage, setTempLogoImage] = useState();
  const [tempLogoImageSize, setTempLogoImageSize] = useState(32);

  const [isChanged, setIsChanged] = useState(false);

  useImperativeHandle(ref, () => ({
    handleSaveChanges: () => handleSaveChanges(),
    handleCancelChanges: () => handleCancelChanges(),
    getContent: async () => {
      if (!isChanged) {
        return {
          isSuccess: true,
          message: "No changes to save. in SignUp page",
          name: "SignUp page",
        };
      }
      let heroImageUrl = heroImage?.name || null;
      let logoImageUrl = centralLogoName || logoImage?.name || null;
      try {
        if (heroImage?.file instanceof File) {
          const heroFormData = new FormData();
          heroFormData.append("file", heroImage.file);
          heroFormData.append("type", "hero");
          const heroResponse = await apiPost({
            path: "/media/upload",
            requestBody: heroFormData,
            headers: { "Content-Type": "multipart/form-data" },
          });
          if (
            heroResponse?.data?.status === 201 ||
            heroResponse?.status === 201
          ) {
            heroImageUrl = heroResponse.data.data;
          }
        }

        const signupPageContent = [
          {
            type: "Hero",
            props: {
              image: heroImageUrl,
              position: textContent?.imagePosition || tempTextContent?.imagePosition || "left",
            },
          },
          {
            type: "Header",
            props: {
              icon: logoImageUrl,
              iconSize: logoImageSize,
              title: textContent.welcomeTitle,
              subTitle: textContent.welcomeDescription,
            },
          },
          {
            type: "Input",
            props: {
              label: textContent.firstNameLabel,
              placeholder: textContent.firstNamePlaceholder,
              name: "firstName",
              inputType: "text",
            },
          },
          {
            type: "Input",
            props: {
              label: textContent.lastNameLabel,
              placeholder: textContent.lastNamePlaceholder,
              name: "lastName",
              inputType: "text",
            },
          },
          {
            type: "Input",
            props: {
              label: textContent.emailLabel,
              placeholder: textContent.emailPlaceholder,
              name: "email",
              inputType: "text",
            },
          },
          {
            type: "Input",
            props: {
              label: textContent.phoneLabel,
              placeholder: textContent.phonePlaceholder,
              name: "phone",
              inputType: "text",
            },
          },
          {
            type: "Input",
            props: {
              label: textContent.passwordLabel,
              placeholder: textContent.passwordPlaceholder,
              name: "password",
              inputType: "text",
            },
          },
          {
            type: "Input",
            props: {
              label: textContent.confirmPasswordLabel,
              placeholder: textContent.confirmPasswordPlaceholder,
              name: "confirmPassword",
              inputType: "text",
            },
          },
          {
            type: "Captcha",
            props: { label: "Enter the Captcha", name: "captcha", inputType: "image" },
          },
          {
            type: "Action",
            props: { termsLabel: textContent.termsText },
          },
          {
            type: "Button",
            props: { text: textContent.signupButtonText, variant: "contained" },
          },
          {
            type: "links",
            props: {
              loginTextLabel: textContent.loginText,
              backHomeLabel: textContent.backToHomeText,
            },
          },
        ];

        const response = await TemplateService.templateSave({
          name: "signup_page",
          path: "signup",
          vendor_id: vendorId,
          template_id: 1,
          preview_image: null,
          components: signupPageContent,
        });
        if (response.status == 201) {
          return {
            isSuccess: true,
            message: "SingUp page content saved successfully",
            name: "SignUp Page",
          };
        } else {
          return {
            isSuccess: false,
            message: "SingUp page content save unsuccessful",
            name: "SignUp Page",
          };
        }
      } catch (error) {
        return {
          isSuccess: false,
          message: "SingUp page content save unsuccessful",
          name: "SignUp Page",
        };
      }
    },
  }));

  const [fieldOrder, setFieldOrder] = useState([
    { id: "name-fields", component: "nameFields" },
    { id: "contact-fields", component: "contactFields" },
    { id: "password-fields", component: "passwordFields" },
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
    const logoImgObj = centralLogoImage;
    const heroImgObj = { name: "", file: loginHero, preview: loginHero };
    setTextContent(defaultTextContent);
    setHeroImage(heroImgObj);
    setLogoImage(logoImgObj);
    setLogoImageSize(32);

    setTempTextContent(defaultTextContent);
    setTempHeroImage(heroImgObj);
    setTempLogoImage(logoImgObj);
    setTempLogoImageSize(32);
  };

  const fetchPageContent = async () => {
    try {
      setIsLoading(true);
      const response = await TemplateService.templateView({
        vendor_id: vendorId,
        path: "signup",
      });
      if (
        response &&
        response.status === 201 &&
        response.data &&
        response.data.data
      ) {
        const components = response.data.data.components || [];
        const fetchLogoImage =
          components.find((c) => c.type === "Header")?.props?.icon || null;
        const fetchHeroImage =
          components.find((c) => c.type === "Hero")?.props?.image || null;
        const fetchLogImageSize =
          components.find((c) => c.type === "Header")?.props?.iconSize || 30;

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
          firstNameLabel:
            components.find(
              (c) => c.type === "Input" && c.props.name === "firstName"
            )?.props?.label || "",
          firstNamePlaceholder:
            components.find(
              (c) => c.type === "Input" && c.props.name === "firstName"
            )?.props?.placeholder || "",
          lastNameLabel:
            components.find(
              (c) => c.type === "Input" && c.props.name === "lastName"
            )?.props?.label || "",
          lastNamePlaceholder:
            components.find(
              (c) => c.type === "Input" && c.props.name === "lastName"
            )?.props?.placeholder || "",
          emailLabel:
            components.find(
              (c) => c.type === "Input" && c.props.name === "email"
            )?.props?.label || "",
          emailPlaceholder:
            components.find(
              (c) => c.type === "Input" && c.props.name === "email"
            )?.props?.placeholder || "",
          phoneLabel:
            components.find(
              (c) => c.type === "Input" && c.props.name === "phone"
            )?.props?.label || "",
          phonePlaceholder:
            components.find(
              (c) => c.type === "Input" && c.props.name === "phone"
            )?.props?.placeholder || "",
          passwordLabel:
            components.find(
              (c) => c.type === "Input" && c.props.name === "password"
            )?.props?.label || "",
          passwordPlaceholder:
            components.find(
              (c) => c.type === "Input" && c.props.name === "password"
            )?.props?.placeholder || "",
          confirmPasswordLabel:
            components.find(
              (c) => c.type === "Input" && c.props.name === "confirmPassword"
            )?.props?.label || "",
          confirmPasswordPlaceholder:
            components.find(
              (c) => c.type === "Input" && c.props.name === "confirmPassword"
            )?.props?.placeholder || "",
          termsText:
            components.find((c) => c.type === "Action")?.props?.termsLabel || "",
          signupButtonText:
            components.find((c) => c.type === "Button")?.props?.text || "",
          loginText:
            components.find((c) => c.type === "links")?.props
              ?.loginTextLabel || "",
          backToHomeText:
            components.find((c) => c.type === "links")?.props
              ?.backHomeLabel || "",
          imagePosition:
            components.find((c) => c.type === "Hero")?.props?.position || "left",
        };
        setTextContent(fetchContent);
        setLogoImage(logoObj);
        setHeroImage(heroObj);
        setLogoImageSize(fetchLogImageSize);

        setTempTextContent(fetchContent);
        setTempHeroImage(heroObj);
        setTempLogoImage(logoObj);
        setTempLogoImageSize(fetchLogImageSize);
        if (onContentChange) {
          onContentChange({ heroImage: heroObj });
        }
      } else {
        setDefaultContent();
      }
    } catch (error) {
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
      logoChanged: logoImage?.preview !== tempLogoImage?.preview,
      previousLogo: logoImage,
      newLogo: tempLogoImage,
      heroChanged: heroImage?.preview !== tempHeroImage?.preview,
      previousHero: heroImage,
      newHero: tempHeroImage,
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
    setLogoImageSize(tempLogoImageSize);
    setIsEditMode(false);
    if (onContentChange) {
      onContentChange({ heroImage: tempHeroImage });
    }
  };

  const handleCancelChanges = () => {
    setTempTextContent({ ...textContent });
    setTempLogoImage(logoImage);
    setTempHeroImage(heroImage);
    setTempLogoImageSize(logoImageSize);
    setIsEditMode(false);
  };

  const handleTextChange = useCallback((field, value) => {
    setTempTextContent((prev) => ({
      ...prev,
      [field]: value,
    }));
    setIsChanged(true);
  }, []);

  const handleLogoImageSizeChange = (value) => {
    const size = Math.max(16, Math.min(256, Number(value)));
    setTempLogoImageSize(size);
    setIsChanged(true);
  };

  const handleHeroUpload = (event) => {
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
        const newHero = { preview: e.target.result, file: file };
        setTempHeroImage(newHero);
        setIsChanged(true);
        if (onContentChange) {
          onContentChange({ heroImage: newHero });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRestoreHero = () => {
    const defaultHero = { preview: loginHero, file: null };
    setTempHeroImage(defaultHero);
    setIsChanged(true);
    if (onContentChange) {
      onContentChange({ heroImage: defaultHero });
    }
  };

  const handleDragEnd = (result) => {
    const dragEndTimestamp = new Date().toISOString();

    if (!result.destination) {
      setDragDropChanges((prevChanges) => ({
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
      }));
      return;
    }

    const previousOrder = [...fieldOrder];
    const items = Array.from(fieldOrder);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const moveDirection =
      result.destination.index > result.source.index ? "down" : "up";

    setDragDropChanges((prevChanges) => ({
      ...prevChanges,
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
    }));

    setFieldOrder(items);
  };

  const handleDragStart = (start) => {
    setDragDropChanges((prevChanges) => ({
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
    }));
  };

  const handleDragUpdate = (update) => {
    setDragDropChanges((prevChanges) => ({
      ...prevChanges,
      lastAction: "drag_updating",
      timestamp: new Date().toISOString(),
      dragState: {
        ...prevChanges.dragState,
        draggedTo: update.destination?.index || null,
      },
    }));
  };

  const handleRestoreDefault = useCallback(
    (field) => {
      setTempTextContent((prev) => ({
        ...prev,
        [field]: defaultTextContent[field],
      }));
      setIsChanged(true);
    },
    [defaultTextContent]
  );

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
    setDragDropChanges((prevChanges) => ({
      ...prevChanges,
      currentOrder: fieldOrder,
      lastAction: "field_order_updated",
      timestamp: new Date().toISOString(),
    }));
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
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (error) {
      console.error("Signup error:", error);
    }
  };

  const renderFormField = (fieldInfo, index) => {
    const { id, component } = fieldInfo;

    let fieldComponent;
    switch (component) {
      case "nameFields":
        fieldComponent = (
          <Box sx={{ mb: isEditMode ? 1 : 1 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 0.4, sm: 0.5 },
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Box sx={{ mb: isEditMode ? 1 : 0, mt: isEditMode ? 1 : 0 }}>
                  <EditableText
                    field="firstNameLabel"
                    value={tempTextContent?.firstNameLabel}
                    variant="subtitle2"
                    isEditMode={isEditMode}
                    tempTextContent={tempTextContent}
                    handleTextChange={handleTextChange}
                    handleRestoreDefault={handleRestoreDefault}
                  />
                </Box>
                <LTextField
                  name="firstName"
                  control={control}
                  placeholder={
                    isEditMode
                      ? tempTextContent?.firstNamePlaceholder
                      : textContent?.firstNamePlaceholder
                  }
                  error={!!errors.firstName}
                  helperText={errors?.firstName?.message}
                />
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.firstNamePlaceholder}
                    onChange={(e) =>
                      handleTextChange("firstNamePlaceholder", e.target.value)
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
              <Box sx={{ flex: 1 }}>
                <Box sx={{ mb: isEditMode ? 1 : 0, mt: isEditMode ? 1 : 0 }}>
                  <EditableText
                    field="lastNameLabel"
                    value={tempTextContent?.lastNameLabel}
                    variant="subtitle2"
                    sx={{
                      color: theme.palette.text.primary,
                    }}
                    isEditMode={isEditMode}
                    tempTextContent={tempTextContent}
                    handleTextChange={handleTextChange}
                    handleRestoreDefault={handleRestoreDefault}
                  />
                </Box>
                <LTextField
                  name="lastName"
                  control={control}
                  placeholder={
                    isEditMode
                      ? tempTextContent?.lastNamePlaceholder
                      : textContent?.lastNamePlaceholder
                  }
                  error={!!errors.lastName}
                  helperText={errors?.lastName?.message}
                />
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.lastNamePlaceholder}
                    onChange={(e) =>
                      handleTextChange("lastNamePlaceholder", e.target.value)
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
            </Box>
          </Box>
        );
        break;

      case "contactFields":
        fieldComponent = (
          <Box sx={{ mb: isEditMode ? 1 : 1 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 0.4, sm: 0.5 },
              }}
            >
              <Box sx={{ flex: 1 }}>
                <EditableText
                  field="emailLabel"
                  value={tempTextContent?.emailLabel}
                  variant="subtitle2"
                  sx={{
                    mb: isEditMode ? 1 : 0.5,
                    color: theme.palette.text.primary,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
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
              <Box sx={{ flex: 1 }}>
                <EditableText
                  field="phoneLabel"
                  value={tempTextContent?.phoneLabel}
                  variant="subtitle2"
                  sx={{
                    mb: isEditMode ? 1 : 0.5,
                    color: theme.palette.text.primary,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
                <LTextField
                  name="phoneNumber"
                  control={control}
                  placeholder={
                    isEditMode
                      ? tempTextContent?.phonePlaceholder
                      : textContent?.phonePlaceholder
                  }
                  error={!!errors.phoneNumber}
                  helperText={errors?.phoneNumber?.message}
                />
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.phonePlaceholder}
                    onChange={(e) =>
                      handleTextChange("phonePlaceholder", e.target.value)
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
            </Box>
          </Box>
        );
        break;

      case "passwordFields":
        fieldComponent = (
          <Box sx={{ mb: isEditMode ? 1 : 1 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 0.4, sm: 0.5 },
              }}
            >
              <Box sx={{ flex: 1 }}>
                <EditableText
                  field="passwordLabel"
                  value={tempTextContent?.passwordLabel}
                  variant="subtitle2"
                  sx={{
                    mb: isEditMode ? 1 : 0.5,
                    color: theme.palette.text.primary,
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
              <Box sx={{ flex: 1 }}>
                <EditableText
                  field="confirmPasswordLabel"
                  value={tempTextContent?.confirmPasswordLabel}
                  variant="subtitle2"
                  sx={{
                    mb: isEditMode ? 1 : 0.5,
                    color: theme.palette.text.primary,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
                <LPasswordField
                  name="confirmPassword"
                  control={control}
                  placeholder={
                    isEditMode
                      ? tempTextContent?.confirmPasswordPlaceholder
                      : textContent?.confirmPasswordPlaceholder
                  }
                  error={!!errors.confirmPassword}
                  helperText={errors?.confirmPassword?.message}
                />
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.confirmPasswordPlaceholder}
                    onChange={(e) =>
                      handleTextChange(
                        "confirmPasswordPlaceholder",
                        e.target.value
                      )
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
            </Box>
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
            handleHeroUpload={handleHeroUpload}
            handleHeroImageUpload={handleHeroUpload}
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
});

EditSignupCom.displayName = "EditSignupCom";

EditSignupCom.propTypes = indexProps;

EditSignupCom.defaultProps = {
  selectedColorPalette: null,
};

export default EditSignupCom;
