import {
    forwardRef,
    lazy,
    Suspense,
    useCallback,
    useEffect,
    useImperativeHandle,
    useState,
} from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import TemplateService from "../../../service/TemplateService.js";
import ImageService from "../../../service/ImageService.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import { showAlterToast } from "../../../utils/swalHelper.js";
import { createDefaultPromotionConfig } from "./promotionPopupDefaults.js";
import { indexProps } from "./PromotionPopup.type.js";

const components = {
    default: lazy(() => import("./template/EditPromotionPopupCom.default.jsx")),
    black: lazy(() => import("./template/EditPromotionPopupCom.black.jsx")),
};

export const EditPromotionPopupCom = forwardRef(
    (
        {
            selectedColorPalette,
            isEditMode,
            setIsEditMode,
            templateId: propTemplateId,
        },
        ref
    ) => {
        const { templateId: routeTemplateId } = useParams();
        const activeTemplateId = propTemplateId || routeTemplateId || 1;
        const vendorId = useSelector((state) => state.auth?.userData?.id);

        const [config, setConfig] = useState(createDefaultPromotionConfig);
        const [savedConfig, setSavedConfig] = useState(createDefaultPromotionConfig);

        const templateName = getTemplateName(activeTemplateId);
        const Component = components[templateName] || components.default;

        // Fetch saved promotion configuration from backend or fallback to default data
        const fetchPromotionSettings = useCallback(async () => {
            const loadDefaultData = () => {
                const defaultCfg = createDefaultPromotionConfig();
                setConfig(defaultCfg);
                setSavedConfig(defaultCfg);
            };

            if (!vendorId) {
                loadDefaultData();
                return;
            }

            try {
                const response = await TemplateService.templateView({
                    vendor_id: vendorId,
                    path: "promotion-popup",
                });

                const isSuccess =
                    (response?.status === 201 ||
                        response?.data?.status === 201 ||
                        response?.status === 200 ||
                        response?.data?.status === 200);

                if (isSuccess && response?.data?.data?.components && response.data.data.components.length > 0) {
                    const fetchedComps = response.data.data.components;
                    const promoComp = fetchedComps.find(
                        (c) => c.type === "PromotionPopup" || c.name === "PromotionPopup"
                    );

                    if (promoComp?.props) {
                        const mergedConfig = {
                            ...createDefaultPromotionConfig(),
                            ...promoComp.props,
                            bannerImage: {
                                ...createDefaultPromotionConfig().bannerImage,
                                ...(promoComp.props.bannerImage || {}),
                            },
                            floatingIcon: {
                                ...createDefaultPromotionConfig().floatingIcon,
                                ...(promoComp.props.floatingIcon || {}),
                            },
                            content: {
                                ...createDefaultPromotionConfig().content,
                                ...(promoComp.props.content || {}),
                            },
                        };
                        setConfig(mergedConfig);
                        setSavedConfig(mergedConfig);
                    } else {
                        // Component not found in response, load default data
                        loadDefaultData();
                    }
                } else {
                    // Response is not 201 / success or has no components -> load default data
                    loadDefaultData();
                }
            } catch (error) {
                // If 404 (not yet configured) or request failure, gracefully load default promotional settings
                console.log('errorrrrrrrrr', error);
                loadDefaultData();
            }
        }, [vendorId]);

        useEffect(() => {
            fetchPromotionSettings();
        }, [fetchPromotionSettings]);

        const handleConfigChange = (newConfig) => {
            setConfig(newConfig);
        };

        // Helper to upload media file if an actual File instance
        const prepareMediaForSave = async (mediaObj, type) => {
            if (!mediaObj) return null;
            if (mediaObj.file instanceof File) {
                try {
                    const uploadedName = await ImageService.uploadImage({
                        file: mediaObj.file,
                        type,
                    });
                    if (uploadedName) {
                        return {
                            ...mediaObj,
                            url: ImageService.getImage({ name: uploadedName, type }),
                            preview: ImageService.getImage({ name: uploadedName, type }),
                            name: uploadedName,
                            file: null,
                        };
                    }
                } catch (e) {
                    console.error("Error uploading promotion media:", e);
                }
            }
            return mediaObj;
        };

        // Core save logic - called only when user clicks Publish button
        const savePromotionSettings = async () => {
            try {
                const finalBanner = await prepareMediaForSave(config.bannerImage, "promotion");
                const finalFloatingIcon = await prepareMediaForSave(config.floatingIcon, "promotion");

                const payloadConfig = {
                    ...config,
                    bannerImage: finalBanner,
                    floatingIcon: finalFloatingIcon,
                };

                const componentsPayload = [
                    {
                        type: "PromotionPopup",
                        name: "PromotionPopup",
                        props: payloadConfig,
                        settings: {
                            layout: payloadConfig.layout,
                            floatingPosition: payloadConfig.floatingIcon?.position,
                        },
                    },
                ];

                const response = await TemplateService.templateSave({
                    name: "Promotion_Popup",
                    path: "promotion-popup",
                    vendor_id: vendorId,
                    template_id: activeTemplateId,
                    preview_image: null,
                    components: componentsPayload,
                });

                const isSuccess =
                    response?.status === 201 ||
                    response?.status === 200 ||
                    response?.data?.status === 201 ||
                    response?.data?.status === 200;

                if (isSuccess) {
                    setConfig(payloadConfig);
                    setSavedConfig(payloadConfig);
                    return {
                        isSuccess: true,
                        message: "Promotion popup published successfully!",
                        name: "Promotion Popup",
                    };
                } else {
                    return {
                        isSuccess: false,
                        message: "Failed to publish promotion popup.",
                        name: "Promotion Popup",
                    };
                }
            } catch (err) {
                console.error("Publish promotion popup error:", err);
                return {
                    isSuccess: false,
                    message: err.message || "Failed to publish promotion popup.",
                    name: "Promotion Popup",
                };
            }
        };

        // Imperative ref methods exposed to EditLogin.jsx
        useImperativeHandle(ref, () => ({
            getContent: async () => {
                // Called only when the user clicks the Publish button in EditLogin
                return await savePromotionSettings();
            },
            handleSaveChanges: () => {
                // Local save only - commits to state without calling /template-page/create
                setSavedConfig({ ...config });
                if (typeof setIsEditMode === "function") {
                    setIsEditMode(false);
                }
                showAlterToast({
                    icon: "success",
                    title: "Promotion popup changes saved locally!",
                });
            },
            handleCancelChanges: () => {
                setConfig({ ...savedConfig });
                if (typeof setIsEditMode === "function") {
                    setIsEditMode(false);
                }
            },
            handleEditMode: () => {
                if (typeof setIsEditMode === "function") {
                    setIsEditMode(true);
                }
            },
            changeIsChanged: () => {},
        }));

        return (
            <Suspense
                fallback={
                    <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                        <CircularProgress />
                    </Box>
                }
            >
                <Component
                    selectedColorPalette={selectedColorPalette}
                    isEditMode={isEditMode}
                    config={config}
                    onConfigChange={handleConfigChange}
                />
            </Suspense>
        );
    }
);

EditPromotionPopupCom.displayName = "EditPromotionPopupCom";
EditPromotionPopupCom.propTypes = indexProps;

export default EditPromotionPopupCom;
