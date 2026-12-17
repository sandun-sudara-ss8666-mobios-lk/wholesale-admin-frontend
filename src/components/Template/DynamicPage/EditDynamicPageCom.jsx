import {forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState,} from "react";
import {Box, LinearProgress, Paper, TextField, Typography} from "@mui/material";
import TemplateService from "../../../service/TemplateService.js";
import {useSelector} from "react-redux";
import PageSkeleton from "../component/PageSkeleton.jsx";
import JoditEditor from "jodit-react";
import PropTypes from "prop-types";

// Helper: calculate content size in bytes
const calculateContentSize = (content) => {
    if (!content) return 0;
    const blob = new Blob([content], {type: "text/html;charset=utf-8"});
    return blob.size;
};

const EditDynamicPageCom = forwardRef(
    ({pageName, path, selectedColorPalette, isEditMode}, ref) => {
        const vendorId = useSelector((state) => state.auth.userData.id);

        const [isLoading, setIsLoading] = useState(false);
        const [pageContent, setPageContent] = useState();
        const [tempPageContent, setTempPageContent] = useState();
        const [isOverLimitWarning, setIsOverLimitWarning] = useState(false);

        // UI State for progress bar
        const [currentSize, setCurrentSize] = useState(0);

        // REF to hold size for Jodit Config (prevents re-renders/re-init)
        const sizeRef = useRef(0);

        const editor = useRef(null);
        const fileInputRef = useRef(null);

        const MAX_CONTENT_SIZE_BYTES = 1024 * 1024; // 1MB

        // ----------------------------
        // Jodit Editor Config
        // ----------------------------
        const config = useMemo(() => ({
            readonly: !isEditMode,
            placeholder: "Start typing...",
            minHeight: 400,
            buttons:
                "bold,italic,underline,|,ul,ol,|,link,|,font,fontsize,lineHeight,|,brush,paragraph,|,align,|,source,selectall,cut,copy,paste",
            events: {
                // remove 'beforeChange' to prevent fighting with React state updates
                keydown: (e) => {
                    // Use sizeRef here, NOT state
                    if (sizeRef.current >= MAX_CONTENT_SIZE_BYTES) {
                        // Allow backspace (8) and delete (46)
                        if (e.key === "Backspace" || e.key === "Delete" || e.which === 8 || e.which === 46) return;

                        // Allow navigation keys
                        if (e.key && (e.key.includes("Arrow") || e.key === "Home" || e.key === "End")) return;

                        e.preventDefault();
                        e.stopPropagation();
                    }
                },
                paste: (e) => {
                    if (sizeRef.current >= MAX_CONTENT_SIZE_BYTES) {
                        e.preventDefault();
                        e.stopPropagation();
                    }
                },
            },
            extraButtons: [
                {
                    name: "customImage",
                    iconURL: "https://img.icons8.com/sf-black-filled/64/image.png",
                    tooltip: "Upload Image",
                    exec: () => {
                        if (sizeRef.current >= MAX_CONTENT_SIZE_BYTES) {
                            alert("Maximum content size reached. Remove content first.");
                            return;
                        }
                        fileInputRef.current?.click();
                    },
                },
            ],
            // IMPORTANT: Removed 'currentSize' from dependencies to stop re-initialization
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }), [isEditMode, MAX_CONTENT_SIZE_BYTES]);

        // ----------------------------
        // Handle file/image upload
        // ----------------------------
        const handleFileChange = (event) => {
            const file = event.target.files?.[0];
            if (!file) return;

            if (file.size > MAX_CONTENT_SIZE_BYTES) {
                alert("Image too large. Must be under 1MB.");
                event.target.value = "";
                return;
            }

            // check against ref
            if (sizeRef.current >= MAX_CONTENT_SIZE_BYTES) {
                setIsOverLimitWarning(true);
                alert("Cannot insert image. Maximum size reached.");
                event.target.value = "";
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const instance = editor.current;
                if (instance) {
                    instance.selection.insertImage(e.target.result, null, 300);
                    // Trigger manual change to update state
                    handelContentChange("bodyHtml", instance.value);
                }
            };
            reader.readAsDataURL(file);
            event.target.value = "";
        };

        // ----------------------------
        // Fetch page content
        // ----------------------------
        const fetchPageContent = async () => {
            const defaultContent = {
                title: pageName,
                bodyHtml: "<p>This is a custom page. Click Edit to modify content.</p>",
            };

            try {
                setIsLoading(true);

                if (!path) {
                    setPageContent(defaultContent);
                    setTempPageContent(defaultContent);
                    const size = calculateContentSize(defaultContent.bodyHtml);
                    setCurrentSize(size);
                    sizeRef.current = size; // Sync Ref
                    return;
                }

                const response = await TemplateService.templateView({
                    vendor_id: vendorId,
                    path: path,
                });

                if (response.status === 201) {
                    const main = response.data?.data?.components?.find(
                        (c) => c.type === "Main"
                    );

                    setPageContent(main?.props);
                    setTempPageContent(main?.props);

                    const size = calculateContentSize(main?.props?.bodyHtml || "");
                    setCurrentSize(size);
                    sizeRef.current = size; // Sync Ref
                    setIsOverLimitWarning(size >= MAX_CONTENT_SIZE_BYTES);
                } else {
                    setPageContent(defaultContent);
                    setTempPageContent(defaultContent);
                    const size = calculateContentSize(defaultContent.bodyHtml);
                    setCurrentSize(size);
                    sizeRef.current = size; // Sync Ref
                }
            } catch (e) {
                console.error(e);
                setPageContent(defaultContent);
                setTempPageContent(defaultContent);
            } finally {
                setIsLoading(false);
            }
        };

        useEffect(() => {
            fetchPageContent();
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, []);

        // ----------------------------
        // Handle content change
        // ----------------------------
        const handelContentChange = (key, value) => {
            setTempPageContent((prev) => ({
                ...prev,
                [key]: value,
            }));

            if (key === "bodyHtml") {
                const size = calculateContentSize(value);

                // Update State (triggers render for progress bar)
                setCurrentSize(size);
                setIsOverLimitWarning(size >= MAX_CONTENT_SIZE_BYTES);

                // Update Ref (silently updates for Jodit config checks)
                sizeRef.current = size;
            }
        };

        // ----------------------------
        // Ref exposed methods
        // ----------------------------
        useImperativeHandle(ref, () => ({
            getContent: async () => {
                const finalHtml = tempPageContent?.bodyHtml || "";
                const size = calculateContentSize(finalHtml);

                if (size > MAX_CONTENT_SIZE_BYTES) {
                    return {
                        isSuccess: false,
                        message: "Content exceeds 1MB. Remove content first",
                        name: "Custom page",
                    }
                }

                const components = [
                    {
                        type: "Main",
                        props: {
                            title: tempPageContent?.title,
                            bodyHtml: tempPageContent?.bodyHtml,
                        },
                        settings: {},
                    },
                ];

                const response = await TemplateService.templateSave({
                    name: "Custom_Page",
                    path: path,
                    vendor_id: vendorId,
                    preview_image: null,
                    components: components,
                });

                if (response.status === 201) {
                    setPageContent(tempPageContent);
                    return {
                        isSuccess: true,
                        message: "Custom page content saved successfully",
                        name: "Custom page",
                    }
                }
                return {
                    isSuccess: false,
                    message: "Custom page content save unsuccessful",
                    name: "Custom page",
                }
            },

            handleSaveChanges: () => setPageContent(tempPageContent),

            handleCancelChanges: () => {
                setTempPageContent(pageContent);
                const size = calculateContentSize(pageContent?.bodyHtml || "");
                setCurrentSize(size);
                sizeRef.current = size; // Sync Ref
                setIsOverLimitWarning(size >= MAX_CONTENT_SIZE_BYTES);
            },
        }));

        // ----------------------------
        // Render
        // ----------------------------
        return isLoading ? (
            <PageSkeleton/>
        ) : (
            <Paper
                elevation={10}
                sx={{
                    position: "relative",
                    overflow: "hidden",
                    border: `2px solid ${selectedColorPalette?.primary || "#4EC25C"}`,
                    minHeight: "50vh",
                }}
            >
                <Box sx={{p: 2}}>
                    {isEditMode ? (
                        <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
                            <TextField
                                label="Page title"
                                value={tempPageContent?.title}
                                onChange={(e) => handelContentChange("title", e.target.value)}
                                fullWidth
                            />

                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                style={{display: "none"}}
                                onChange={handleFileChange}
                            />

                            {/* Progress bar + notice */}
                            <Box sx={{mt: 2, mb: 1}}>
                                <Typography variant="body2" sx={{fontWeight: 600}}>
                                    ⚠ Maximum content: 1MB
                                </Typography>
                                <Typography variant="caption" sx={{display: "block", mt: 0.5}}>
                                    Current size: {(currentSize / 1024).toFixed(1)} KB / 1024 KB
                                </Typography>
                                <LinearProgress
                                    variant="determinate"
                                    value={Math.min((currentSize / MAX_CONTENT_SIZE_BYTES) * 100, 100)}
                                    sx={{
                                        height: 8,
                                        borderRadius: 5,
                                        mt: 0.5,
                                        backgroundColor: "#e0e0e0",
                                        "& .MuiLinearProgress-bar": {
                                            backgroundColor:
                                                currentSize >= MAX_CONTENT_SIZE_BYTES
                                                    ? "#d32f2f"
                                                    : currentSize >= MAX_CONTENT_SIZE_BYTES * 0.8
                                                        ? "#f57c00"
                                                        : "#4caf50",
                                        },
                                    }}
                                />
                                {isOverLimitWarning && (
                                    <Typography color="error" variant="body2" sx={{mt: 1}}>
                                        🚨 Maximum content size reached! You can only delete content now.
                                    </Typography>
                                )}
                            </Box>

                            {/* JODIT EDITOR */}
                            <JoditEditor
                                ref={editor}
                                value={tempPageContent?.bodyHtml}
                                config={config}
                                tabIndex={1}
                                // We use onBlur for heavy updates if needed, but here onChange is fine
                                // because we fixed the config re-initialization issue.
                                onBlur={(newContent) => handelContentChange("bodyHtml", newContent)}
                                onChange={(newContent) => {
                                    // Optimization: Only update state if content actually changed
                                    if (newContent !== tempPageContent?.bodyHtml) {
                                        handelContentChange("bodyHtml", newContent);
                                    }
                                }}
                            />
                        </Box>
                    ) : (
                        <Box>
                            <Typography variant="h4">{tempPageContent?.title}</Typography>
                            <Box sx={{mt: 1, overflowX: "auto", "& img": {maxWidth: "100%", height: "auto"}}}>
                                <div
                                    dangerouslySetInnerHTML={{
                                        __html: tempPageContent?.bodyHtml,
                                    }}
                                />
                            </Box>
                        </Box>
                    )}
                </Box>
            </Paper>
        );
    }
);

EditDynamicPageCom.displayName = "EditDynamicPageCom";

EditDynamicPageCom.propTypes = {
    pageName: PropTypes.string,
    path: PropTypes.string,
    selectedColorPalette: PropTypes.shape({
        primary: PropTypes.string,
    }),
    isEditMode: PropTypes.bool,
};

export default EditDynamicPageCom;