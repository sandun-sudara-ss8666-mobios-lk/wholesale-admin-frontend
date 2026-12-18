import {
    Box,
    Button,
    Card,
    CardMedia,
    Chip,
    CircularProgress,
    Container,
    Grid,
    IconButton,
    Stack,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material";
import {
    CheckCircle,
    OpenInNew,
    Palette,
    Refresh as RefreshIcon,
} from "@mui/icons-material";
import {useCallback, useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {useDispatch, useSelector} from "react-redux";
import {clearAllThemeData} from "../../../reducers/palletteReducer.js";
import TemplateService from "../../../service/TemplateService.js";
import VenderService from "../../../service/VendorService.js";
import {showAlterToast} from "../../../utils/swalHelper.js";
import {createIcon} from "../../../utils/IconHelper";
import HomePage from "../../../assets/images/Templates/HomePage.png";
import NoData from "../../../assets/images/nodata.png";

function Templates() {
    const vendorId = useSelector((state) => state.auth?.userData?.id);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const theme = useTheme();
    const SelectIcon = createIcon("solar:pallete-2-bold-duotone", {fontSize: 32});

    const [templates, setTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [loading, setLoading] = useState(true);

    const handleTemplateClick = (template) => {
        // Navigate using template_code as primary identifier (fallback to template_id or id)
        const code = template.template_code || template.template_id;
        const navId = code || template.id;
        const templateId = template.id;
        const tempId = template.tempId || template.id;
        const idNum = Number(templateId);
        const resolvedTheme =
            template.selectedTheme ||
            (idNum === 4 ? "modern" : idNum === 3 ? "classic" : idNum === 2 ? "black" : "default");
        const resolvedBackendId = template.id;

        // If opening a template different from the currently published template,
        // clear previous template's palette and font settings so they do not leak
        if (
            selectedTemplate &&
            Number(selectedTemplate) !== idNum &&
            String(selectedTemplate) !== String(navId)
        ) {
            dispatch(clearAllThemeData());
        }

        navigate(`/template-theme/${navId}`, {
            state: {
                templateId: navId,
                id: template.id,
                tableId: template.id,
                tempId: tempId,
                selectedTheme: resolvedTheme,
                backendTemplateId: resolvedBackendId,
                publishedTemplateId: selectedTemplate,
                template_code: code,
                template_id: code,
                template: template,
            },
        });
    };

    const fetchSelectedTemplate = async () => {
        if (!vendorId) return;
        try {
            const response = await VenderService.view({vendor_id: vendorId});
            if (response?.data?.template?.id) {
                setSelectedTemplate(response.data.template.id);
            }
        } catch (error) {
            console.log("Fetch selected template error:", error?.message);
        }
    };

    const fetchTemplates = useCallback(async () => {
        setLoading(true);
        try {
            const response = await TemplateService.listTemplates({
                page: 1,
                limit: 100,
                isActive: true,
            });

            if (response?.data?.status === 200 && response?.data?.data) {
                const resData = response.data.data;
                const templateList = Array.isArray(resData?.data)
                    ? resData.data
                    : Array.isArray(resData)
                        ? resData
                        : Array.isArray(response?.data)
                            ? response.data
                            : [];

                // Defensively filter for active templates only and sort by id in ascending order
                const activeTemplates = templateList
                    .filter(
                        (item) => item.isActive === true || item.isActive === "true" || item.isActive === 1
                    )
                    .sort((a, b) => {
                        const idA = a?.id ?? a?.template_id ?? 0;
                        const idB = b?.id ?? b?.template_id ?? 0;
                        const numA = Number(idA);
                        const numB = Number(idB);
                        if (!isNaN(numA) && !isNaN(numB)) {
                            return numA - numB;
                        }
                        return String(idA).localeCompare(String(idB), undefined, { numeric: true });
                    });

                setTemplates(activeTemplates);
            } else {
                setTemplates([]);
            }
            await fetchSelectedTemplate();
        } catch (error) {
            console.error("Fetch active templates error:", error?.message);
            setTemplates([]);
            const errorMsg =
                error?.response?.data?.message ||
                error?.message ||
                "Failed to fetch active templates.";
            showAlterToast({icon: "error", title: errorMsg});
        } finally {
            setLoading(false);
        }
    }, [vendorId]);

    useEffect(() => {
        fetchTemplates();
    }, [fetchTemplates]);

    const getPreviewImage = (template) => {
        const rawImage = template.image || template.preview_image;
        if (rawImage) {
            return TemplateService.getTemplateImageUrl(rawImage);
        }
        return HomePage;
    };

    const getDemoTemplateUrl = (template) => {
        const demoUrl =
            template.demo_template_url ||
            template.demo_url ||
            template.demoTemplateUrl ||
            template.demoUrl;
        if (!demoUrl) return "";

        try {
            const url = new URL(demoUrl);
            return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
        } catch {
            return "";
        }
    };

    return (
        <Container
            maxWidth="xl"
            sx={{
                minHeight: "100%",
                py: {xs: 2.5, sm: 4},
                px: {xs: 2, sm: 3},
            }}
        >
            {/* Header Section */}
            <Box
                sx={{
                    mb: 4,
                    display: "flex",
                    flexDirection: {xs: "column", sm: "row"},
                    justifyContent: "space-between",
                    alignItems: {xs: "flex-start", sm: "center"},
                    gap: 2,
                    pb: 2,
                    borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
                }}
            >
                <Box sx={{display: "flex", alignItems: "center", gap: 1.5}}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 48,
                            height: 48,
                            borderRadius: "14px",
                            background: `linear-gradient(135deg, ${theme.palette.primary.main}15 0%, ${theme.palette.primary.main}30 100%)`,
                            color: theme.palette.primary.main,
                            flexShrink: 0,
                        }}
                    >
                        <SelectIcon/>
                    </Box>
                    <Box>
                        <Typography variant="h5" sx={{fontWeight: 800, letterSpacing: "-0.02em", color: "#0F172A"}}>
                            Template Selection
                        </Typography>
                        <Typography variant="body2" sx={{color: "#64748B", mt: 0.2}}>
                            Choose an active design template and personalize the storefront identity for your store.
                        </Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Chip
                        icon={<Palette sx={{fontSize: 16}}/>}
                        label={`${templates.length} ${templates.length === 1 ? "Template" : "Templates"} Available`}
                        variant="outlined"
                        size="small"
                        sx={{
                            fontWeight: 600,
                            borderColor: "rgba(0, 0, 0, 0.12)",
                            backgroundColor: "#FAFAFA",
                        }}
                    />
                    <Tooltip title="Refresh Active Templates">
                        <IconButton
                            size="small"
                            onClick={fetchTemplates}
                            disabled={loading}
                            sx={{
                                border: "1px solid rgba(0, 0, 0, 0.12)",
                                borderRadius: "8px",
                                backgroundColor: "#FAFAFA",
                            }}
                        >
                            <RefreshIcon fontSize="small" sx={{color: "#64748B"}}/>
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Box>

            {/* Main Content: Loading, Empty, or Templates Grid */}
            {loading ? (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        py: 12,
                    }}
                >
                    <CircularProgress size={44} thickness={4}/>
                    <Typography variant="body2" sx={{color: "#64748B", mt: 2, fontWeight: 500}}>
                        Loading active templates...
                    </Typography>
                </Box>
            ) : templates.length === 0 ? (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        py: 10,
                        px: 3,
                        backgroundColor: "#FFFFFF",
                        borderRadius: "20px",
                        border: "1px dashed #CBD5E1",
                        textAlign: "center",
                    }}
                >
                    <img
                        src={NoData}
                        alt="No Active Templates"
                        style={{width: "130px", marginBottom: "16px", opacity: 0.85}}
                    />
                    <Typography variant="h6" sx={{fontWeight: 700, color: "#334155"}}>
                        No Active Templates Found
                    </Typography>
                    <Typography variant="body2" sx={{color: "#64748B", mt: 0.5, maxWidth: 450}}>
                        There are currently no active templates available. Please activate templates in Template
                        Management or check back later.
                    </Typography>
                </Box>
            ) : (
                <Grid container spacing={3.5}>
                    {templates.map((template, index) => {
                        const templateCode = template.template_code || template.template_id;
                        const isSelected =
                            selectedTemplate !== null &&
                            selectedTemplate !== undefined &&
                            (Number(template.id) === Number(selectedTemplate) ||
                                String(template.id) === String(selectedTemplate) ||
                                (templateCode && String(templateCode) === String(selectedTemplate)));

                        const previewImg = getPreviewImage(template);
                        const demoTemplateUrl = getDemoTemplateUrl(template);

                        return (
                            <Grid item xs={12} sm={6} md={6} lg={3} key={template.id || templateCode || index}>
                                <Card
                                    // onClick={() => handleTemplateClick(template)}
                                    sx={{
                                        height: "100%",
                                        display: "flex",
                                        flexDirection: "column",
                                        borderRadius: "16px",
                                        position: "relative",
                                        overflow: "hidden",
                                        border: isSelected
                                            ? `2px solid ${theme.palette.success.main}`
                                            : "1px solid #E2E8F0",
                                        boxShadow: isSelected
                                            ? "0 12px 28px -6px rgba(16, 185, 129, 0.25)"
                                            : "0 2px 8px rgba(0, 0, 0, 0.04)",
                                        transition: "all 0.25s ease",
                                        background: "#FFFFFF",
                                        "&:hover": {
                                            transform: "translateY(-6px)",
                                            boxShadow: isSelected
                                                ? "0 18px 36px -6px rgba(16, 185, 129, 0.35)"
                                                : "0 12px 24px -4px rgba(0, 0, 0, 0.08)",
                                            borderColor: isSelected
                                                ? theme.palette.success.main
                                                : theme.palette.primary.main,
                                            "& .template-media": {
                                                transform: "scale(1.03)",
                                            },
                                        },
                                    }}
                                >
                                    {/* Badges Overlay */}
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: 12,
                                            left: 12,
                                            right: 12,
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            zIndex: 2,
                                            pointerEvents: "none",
                                        }}
                                    >
                                        {templateCode ? (
                                            <Chip
                                                label={templateCode}
                                                size="small"
                                                sx={{
                                                    backgroundColor: "rgba(15, 23, 42, 0.85)",
                                                    backdropFilter: "blur(4px)",
                                                    color: "#FFFFFF",
                                                    fontWeight: 700,
                                                    fontSize: "0.72rem",
                                                    letterSpacing: "0.04em",
                                                    borderRadius: "8px",
                                                    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                                                }}
                                            />
                                        ) : (
                                            <Box/>
                                        )}

                                    </Box>

                                    {/* Live demo preview; retain the template image when no demo URL is configured. */}
                                    <Box
                                        sx={{
                                            height: 300,
                                            width: "100%",
                                            overflow: "hidden",
                                            backgroundColor: "#F8FAFC",
                                            position: "relative",
                                        }}
                                    >
                                        {demoTemplateUrl ? (
                                            <Box
                                                component="iframe"
                                                title={`${template.name || "Template"} live demo preview`}
                                                src={demoTemplateUrl}
                                                loading="lazy"
                                                tabIndex={-1}
                                                aria-hidden="true"
                                                referrerPolicy="no-referrer"
                                                sx={{
                                                    position: "absolute",
                                                    top: 0,
                                                    left: 0,
                                                    width: "400%",
                                                    height: "400%",
                                                    border: 0,
                                                    transform: "scale(0.25)",
                                                    transformOrigin: "top left",
                                                    pointerEvents: "none",
                                                    backgroundColor: "#FFFFFF",
                                                }}
                                            />
                                        ) : (
                                            <CardMedia
                                                component="img"
                                                className="template-media"
                                                sx={{
                                                    height: "100%",
                                                    width: "100%",
                                                    objectFit: "cover",
                                                    objectPosition: "top",
                                                    transition: "transform 0.4s ease",
                                                    filter: isSelected ? "contrast(1.02)" : "none",
                                                }}
                                                image={previewImg}
                                                alt={template.name || "Template preview"}
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null;
                                                    e.currentTarget.src = HomePage;
                                                }}
                                            />
                                        )}

                                        {demoTemplateUrl && (
                                            <Button
                                                component="a"
                                                href={demoTemplateUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                size="small"
                                                variant="contained"
                                                endIcon={<OpenInNew sx={{ fontSize: 16 }} />}
                                                onClick={(event) => event.stopPropagation()}
                                                sx={{
                                                    position: "absolute",
                                                    top: 12,
                                                    right: 12,
                                                    zIndex: 2,
                                                    borderRadius: "999px",
                                                    px: 1.5,
                                                    py: 0.5,
                                                    textTransform: "none",
                                                    fontWeight: 700,
                                                    fontSize: "0.75rem",
                                                    color: "#0F172A",
                                                    backgroundColor: "rgba(255,255,255,0.94)",
                                                    boxShadow: "0 2px 8px rgba(15,23,42,0.18)",
                                                    "&:hover": {
                                                        backgroundColor: "#FFFFFF",
                                                    },
                                                }}
                                            >
                                                Open Store
                                            </Button>
                                        )}

                                        {/* Gradient bottom scrim */}
                                        <Box
                                            sx={{
                                                position: "absolute",
                                                bottom: 0,
                                                left: 0,
                                                right: 0,
                                                height: 48,
                                                background: "linear-gradient(to top, rgba(0,0,0,0.2) 0%, transparent 100%)",
                                                pointerEvents: "none",
                                            }}
                                        />
                                    </Box>

                                    {/* Card Info Section */}
                                    <Box
                                        sx={{
                                            p: 2.5,
                                            display: "flex",
                                            flexDirection: "column",
                                            flexGrow: 1,
                                            justifyContent: "space-between",
                                            background: isSelected
                                                ? "linear-gradient(180deg, rgba(16, 185, 129, 0.02) 0%, rgba(16, 185, 129, 0.06) 100%)"
                                                : "#FFFFFF",
                                        }}
                                    >
                                        <Box sx={{mb: 2}}>
                                            <Stack
                                                direction="row"
                                                justifyContent="space-between"
                                                alignItems="center"
                                                sx={{ mb: 0.75, minHeight: 24 }}
                                            >
                                                <Typography
                                                    variant="overline"
                                                    sx={{
                                                        color: demoTemplateUrl ? "#0F766E" : "#64748B",
                                                        fontWeight: 700,
                                                        fontSize: "0.68rem",
                                                        letterSpacing: "0.08em",
                                                        lineHeight: 1,
                                                    }}
                                                >
                                                    {demoTemplateUrl ? "LIVE STORE PREVIEW" : "TEMPLATE PREVIEW"}
                                                </Typography>
                                                {isSelected && (
                                                    <Chip
                                                        icon={<CheckCircle sx={{"&&": {color: "#FFFFFF", fontSize: 14}}}/>}
                                                        label="ACTIVE"
                                                        size="small"
                                                        sx={{
                                                            height: 22,
                                                            backgroundColor: theme.palette.success.main,
                                                            color: "#FFFFFF",
                                                            fontWeight: 700,
                                                            fontSize: "0.66rem",
                                                            letterSpacing: "0.03em",
                                                            borderRadius: "8px",
                                                        }}
                                                    />
                                                )}
                                            </Stack>
                                            {/* Template Title */}
                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    fontWeight: 800,
                                                    color: isSelected ? theme.palette.success.dark : "#0F172A",
                                                    fontSize: "1.05rem",
                                                    letterSpacing: "-0.01em",
                                                    mb: 0.5,
                                                }}
                                            >
                                                {template.name}
                                            </Typography>

                                            {/* Description */}
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    color: "#64748B",
                                                    fontSize: "0.82rem",
                                                    lineHeight: 1.45,
                                                    display: "-webkit-box",
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: "vertical",
                                                    overflow: "hidden",
                                                }}
                                            >
                                                {template.description || "Fully customizable eCommerce layout with modern responsive components."}
                                            </Typography>
                                        </Box>

                                        {/* Template actions */}
                                        <Stack direction="row" spacing={1} sx={{ width: "100%" }}>
                                            <Button
                                                fullWidth
                                                component="a"
                                                href={demoTemplateUrl || undefined}
                                                target={demoTemplateUrl ? "_blank" : undefined}
                                                rel={demoTemplateUrl ? "noopener noreferrer" : undefined}
                                                variant="outlined"
                                                color="info"
                                                disabled={!demoTemplateUrl}
                                                title={demoTemplateUrl ? "Open the live template demo" : "No demo URL configured"}
                                                onClick={(event) => event.stopPropagation()}
                                                sx={{
                                                    flex: 1,
                                                    minWidth: 0,
                                                    px: 1,
                                                    borderRadius: "10px",
                                                    textTransform: "none",
                                                    fontWeight: 700,
                                                    fontSize: { xs: "0.72rem", sm: "0.8rem" },
                                                    whiteSpace: "nowrap",
                                                    py: 1,
                                                }}
                                            >
                                                View demo
                                            </Button>
                                            <Button
                                                fullWidth
                                                variant={isSelected ? "contained" : "outlined"}
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    handleTemplateClick(template);
                                                }}
                                                sx={{
                                                    flex: 1,
                                                    minWidth: 0,
                                                    px: 1,
                                                    borderRadius: "10px",
                                                    textTransform: "none",
                                                    fontWeight: 700,
                                                    fontSize: { xs: "0.72rem", sm: "0.8rem" },
                                                    whiteSpace: "nowrap",
                                                    py: 1,
                                                    backgroundColor: isSelected
                                                        ? theme.palette.success.main
                                                        : "transparent",
                                                    color: isSelected
                                                        ? "#FFFFFF"
                                                        : theme.palette.primary.main,
                                                    borderColor: isSelected
                                                        ? theme.palette.success.main
                                                        : theme.palette.primary.main,
                                                    transition: "all 0.2s ease",
                                                    "&:hover": {
                                                        backgroundColor: isSelected
                                                            ? theme.palette.success.dark
                                                            : theme.palette.primary.main,
                                                        color: "#FFFFFF",
                                                        borderColor: isSelected
                                                            ? theme.palette.success.dark
                                                            : theme.palette.primary.main,
                                                        boxShadow: isSelected
                                                            ? "0 4px 12px rgba(16, 185, 129, 0.35)"
                                                            : "0 4px 12px rgba(0, 0, 0, 0.12)",
                                                    },
                                                }}
                                            >
                                                Customize
                                            </Button>
                                        </Stack>
                                    </Box>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            )}
        </Container>
    );
}

export default Templates;
