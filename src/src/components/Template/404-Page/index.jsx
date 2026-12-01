import {forwardRef, lazy, Suspense, useCallback, useEffect, useImperativeHandle, useState} from "react";
import PageSkeleton from "../component/PageSkeleton.jsx";
import EditableText from "../component/EditableText.jsx";
import TemplateService from "../../../service/TemplateService.js";
import {useSelector} from "react-redux";
import {useLocation} from "react-router-dom";
import Image from "../../../assets/images/403.png";
import {apiPost} from "../../../api/apiManager.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import {indexProps} from "./EditNotFoundCom.type.js";

const components = {
    default: lazy(() => import("./template/EditNotFoundCom.default.jsx")),
    black: lazy(() => import("./template/EditNotFoundCom.black.jsx")),
};

const defaultContent = {
    title_1: "Page Not Found",
    title_2: "404",
    title_3: "Oops! The page you're looking for doesn't exist.",
    image: {
        name: null,
        preview: Image,
        file: Image,
    },
};

const imageInputId = "not-found-image-upload";

const EditNotFoundCom = forwardRef(({selectedColorPalette, isEditMode, templateId}, ref) => {
    const location = useLocation();
    const vendorId = useSelector((state) => state.auth.userData.id);
    const [isLoading, setIsLoading] = useState(false);
    const [isChanged, setIsChanged] = useState(false);
    const [content, setContent] = useState(defaultContent);
    const [tempContent, setTempContent] = useState(defaultContent);

    const resolvedTemplateId = templateId || location.state?.templateId || location.state?.tempId;
    const templateName = getTemplateName(resolvedTemplateId);
    const SelectedComponent = components[templateName] || components.default;

    const fetchPageContent = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await TemplateService.templateView({
                vendor_id: vendorId,
                path: "404",
            });
            if (response.status === 201 && response.data && response.data.data) {
                const pageComponents = response.data.data.components || [];
                const main = pageComponents.find((component) => component.type === "Main");
                const image = pageComponents.find((component) => component.type === "Image");
                const fetchedContent = {
                    title_1: main?.props?.title_1 || defaultContent.title_1,
                    title_2: main?.props?.title_2 || defaultContent.title_2,
                    title_3: main?.props?.title_3 || defaultContent.title_3,
                    image: {
                        name: image?.props?.image || defaultContent.image.name,
                        preview: image?.props?.image
                            ? `${import.meta.env.VITE_BASE_URL}/media/${image.props.image}?type=logo`
                            : defaultContent.image.preview,
                        file: null,
                    },
                };
                setTempContent(fetchedContent);
                setContent(fetchedContent);
            } else {
                setContent(defaultContent);
                setTempContent(defaultContent);
            }
        } catch (err) {
            console.log(err);
            setContent(defaultContent);
            setTempContent(defaultContent);
        } finally {
            setIsLoading(false);
        }
    }, [vendorId]);

    const handleSaveChanges = () => {
        setContent(tempContent);
    };

    const handleCancelChanges = () => {
        setTempContent(content);
    };

    const handleTextChange = useCallback((field, value) => {
        setTempContent((prev) => ({
            ...prev,
            [field]: value,
        }));
        setIsChanged(true);
    }, []);

    const handleRestoreDefault = useCallback((field) => {
        setTempContent((prev) => ({
            ...prev,
            [field]: defaultContent[field],
        }));
        setIsChanged(true);
    }, []);

    const handleImageUpload = useCallback((event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new window.FileReader();
            reader.onload = (readerEvent) => {
                setTempContent((prev) => ({
                    ...prev,
                    image: {
                        name: file.name,
                        preview: readerEvent.target.result,
                        file,
                    },
                }));
                setIsChanged(true);
            };
            reader.readAsDataURL(file);
        }
    }, []);

    const handleImageInputClick = useCallback(() => {
        document.getElementById(imageInputId)?.click();
    }, []);

    const handleRestoreDefaultImage = useCallback(() => {
        setTempContent((prev) => ({
            ...prev,
            image: defaultContent.image,
        }));
        setIsChanged(true);
    }, []);

    const getImagePreview = useCallback((image) => {
        if (typeof image?.preview === "string") {
            return encodeURI(image.preview);
        }
        return image?.preview;
    }, []);

    const renderEditableText = useCallback(({
        field,
        value,
        sx,
    }) => (
        <EditableText
            field={field}
            value={value}
            isEditMode={isEditMode}
            handleTextChange={handleTextChange}
            tempTextContent={tempContent}
            handleRestoreDefault={handleRestoreDefault}
            sx={sx}
        />
    ), [handleRestoreDefault, handleTextChange, isEditMode, tempContent]);

    useImperativeHandle(ref, () => ({
        getContent: async () => {
            try {
                if (!isChanged) {
                    console.log("No changes to save. in Not Found page");
                    return {
                        isSuccess: true,
                        message: "No changes to save. in Not Found page",
                        name: "Not found page",
                    };
                }
                let image = content.image.name;
                if (content?.image.file instanceof File) {
                    const formDataLogo = new FormData();
                    formDataLogo.append("file", content.image.file);
                    formDataLogo.append("type", "logo");

                    const responseLogo = await apiPost({
                        path: "/media/upload",
                        requestBody: formDataLogo,
                        headers: {"Content-Type": "multipart/form-data"},
                    });

                    if (responseLogo?.data?.status === 201 && responseLogo.data?.data) {
                        image = responseLogo.data.data;
                    } else {
                        console.log("image upload error");
                    }
                }
                const pageContent = [
                    {
                        type: "Main",
                        props: {
                            title_1: content.title_1,
                            title_2: content.title_2,
                            title_3: content.title_3,
                        },
                    },
                    {
                        type: "Image",
                        props: {
                            image,
                        },
                    },
                ];
                const response = await TemplateService.templateSave({
                    name: "not_found_page",
                    path: "404",
                    vendor_id: vendorId,
                    preview_image: null,
                    components: pageContent,
                });
                if (response.status === 201) {
                    return {
                        isSuccess: true,
                        message: "NotFound page content saved successfully",
                        name: "NotFound page",
                    };
                }
                return {
                    isSuccess: false,
                    message: "NotFound page content save unsuccessful",
                    name: "NotFound page",
                };
            } catch (err) {
                console.log(err.message);
                return {
                    isSuccess: false,
                    message: "NotFound page content save unsuccessful",
                    name: "NotFound page",
                };
            }
        },
        handleSaveChanges,
        handleCancelChanges,
    }));

    useEffect(() => {
        fetchPageContent();
    }, [fetchPageContent]);

    if (isLoading) return <PageSkeleton/>;

    return (
        <Suspense fallback={<PageSkeleton/>}>
            <SelectedComponent
                selectedColorPalette={selectedColorPalette}
                isEditMode={isEditMode}
                tempContent={tempContent}
                imageInputId={imageInputId}
                renderEditableText={renderEditableText}
                handleImageUpload={handleImageUpload}
                handleImageInputClick={handleImageInputClick}
                handleRestoreDefaultImage={handleRestoreDefaultImage}
                getImagePreview={getImagePreview}
            />
        </Suspense>
    );
});

EditNotFoundCom.displayName = "EditNotFoundCom";
EditNotFoundCom.propTypes = indexProps;

export default EditNotFoundCom;
