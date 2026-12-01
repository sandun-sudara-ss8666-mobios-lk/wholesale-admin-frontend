import { useState, useMemo } from "react";
import {
    Box,
    Card,
    Chip,
    Divider,
    Grid,
    InputAdornment,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import {
    Gavel,
    HelpOutline,
    MailOutline,
    PhoneOutlined,
    Search,
    ShieldOutlined,
} from "@mui/icons-material";
import EditableText from "../../component/EditableText.jsx";
import { templateProps } from "../EditTermsPageCom.type.js";

const EditTermsPageComClassic = ({
    selectedColorPalette,
    isEditMode,
    isLoading,
    tempComponentContent,
    topics = [],
    handelValueChange,
    handleRestoreDefault,
    renderSectionManager,
}) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeItemId, setActiveItemId] = useState(topics[0]?.id || "");

    const primaryColor = selectedColorPalette?.primary || "#FF7A00";

    const filteredTopics = useMemo(() => {
        if (!searchQuery.trim()) return topics;
        const q = searchQuery.toLowerCase();
        return topics.filter(
            (t) =>
                t.title.toLowerCase().includes(q) ||
                (t.description && t.description.toLowerCase().includes(q)) ||
                (t.subtopics &&
                    t.subtopics.some(
                        (sub) =>
                            sub.title.toLowerCase().includes(q) ||
                            (sub.description && sub.description.toLowerCase().includes(q))
                    ))
        );
    }, [topics, searchQuery]);

    if (isLoading) return null;

    const scrollToItem = (domId) => {
        setActiveItemId(domId);
        const el = document.getElementById(domId);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <Paper
            elevation={0}
            sx={{
                width: "100%",
                bgcolor: "#FFFFFF",
                p: { xs: 2.5, sm: 3, md: 4.5 },
                borderRadius: "14px",
                border: "1px solid #E2E8F0",
            }}
        >
            {/* Header Banner */}
            <Box
                sx={{
                    textAlign: "center",
                    py: { xs: 3, md: 4.5 },
                    px: 2,
                    mb: 4,
                    borderBottom: "1px solid #E2E8F0",
                }}
            >
                <Chip
                    icon={<Gavel sx={{ fontSize: 16, color: `${primaryColor} !important` }} />}
                    label="STANDARD CUSTOMER TERMS"
                    size="small"
                    sx={{
                        bgcolor: `${primaryColor}15`,
                        color: primaryColor,
                        fontWeight: 700,
                        fontSize: "0.72rem",
                        letterSpacing: "0.1em",
                        mb: 1.5,
                    }}
                />

                <EditableText
                    field="pageTitle"
                    value={tempComponentContent?.pageTitle}
                    isEditMode={isEditMode}
                    tempTextContent={tempComponentContent}
                    handleTextChange={handelValueChange}
                    handleRestoreDefault={handleRestoreDefault}
                    variant="h2"
                    sx={{
                        textAlign: "center",
                        fontWeight: 800,
                        fontSize: { xs: "1.9rem", md: "2.6rem" },
                        color: "#1E293B",
                        letterSpacing: "-0.01em",
                        mb: 1,
                    }}
                />

                <EditableText
                    field="pageSubTitle"
                    value={tempComponentContent?.pageSubTitle}
                    isEditMode={isEditMode}
                    tempTextContent={tempComponentContent}
                    handleTextChange={handelValueChange}
                    handleRestoreDefault={handleRestoreDefault}
                    multiline
                    sx={{
                        textAlign: "center",
                        color: "#64748B",
                        fontSize: { xs: "0.95rem", md: "1.05rem" },
                        maxWidth: 700,
                        mx: "auto",
                        lineHeight: 1.6,
                    }}
                />

                {tempComponentContent?.lastUpdated && (
                    <Typography variant="caption" sx={{ color: "#94A3B8", display: "block", mt: 1.5 }}>
                        Last Updated: {tempComponentContent.lastUpdated}
                    </Typography>
                )}
            </Box>

            {/* Main Layout */}
            <Grid container spacing={3.5} alignItems="flex-start">
                <Grid item xs={12} md={4} lg={3.5}>
                    <Box sx={{ position: { md: "sticky" }, top: 24, display: "flex", flexDirection: "column", gap: 2.5 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "10px",
                                bgcolor: "#FAFAFA",
                                border: "1px solid #E2E8F0",
                            }}
                        >
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#334155", mb: 1.5 }}>
                                Sections Overview
                            </Typography>

                            <TextField
                                size="small"
                                fullWidth
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search sx={{ fontSize: 18, color: "#94A3B8" }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mb: 2,
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "6px",
                                        bgcolor: "#FFFFFF",
                                    },
                                }}
                            />

                            {filteredTopics.length === 0 ? (
                                <Typography variant="caption" sx={{ color: "#94A3B8", fontStyle: "italic", p: 1 }}>
                                    No topics to display.
                                </Typography>
                            ) : (
                                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, maxHeight: 380, overflowY: "auto", pr: 0.5 }}>
                                    {filteredTopics.map((topic, idx) => {
                                        const topicDomId = `topic-${topic.id}`;
                                        const isTopicActive = activeItemId === topicDomId;

                                        return (
                                            <Box key={topic.id} sx={{ display: "flex", flexDirection: "column" }}>
                                                <Box
                                                    onClick={() => scrollToItem(topicDomId)}
                                                    sx={{
                                                        p: 1.1,
                                                        borderRadius: "6px",
                                                        cursor: "pointer",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1.2,
                                                        transition: "all 0.2s ease",
                                                        bgcolor: isTopicActive ? `${primaryColor}12` : "transparent",
                                                        color: isTopicActive ? primaryColor : "#475569",
                                                        fontWeight: isTopicActive ? 700 : 500,
                                                        fontSize: "0.82rem",
                                                        borderLeft: isTopicActive ? `3px solid ${primaryColor}` : "3px solid transparent",
                                                        "&:hover": {
                                                            bgcolor: `${primaryColor}08`,
                                                            color: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <Typography variant="caption" sx={{ fontWeight: 700, minWidth: 18, color: isTopicActive ? primaryColor : "#94A3B8" }}>
                                                        {String(idx + 1).padStart(2, "0")}
                                                    </Typography>
                                                    <Typography variant="body2" noWrap sx={{ fontSize: "inherit", fontWeight: "inherit", color: "inherit" }}>
                                                        {topic.title}
                                                    </Typography>
                                                </Box>

                                                {/* Subtopics */}
                                                {topic.subtopics && topic.subtopics.length > 0 && (
                                                    <Box sx={{ display: "flex", flexDirection: "column", pl: 3.5, gap: 0.3, my: 0.3 }}>
                                                        {topic.subtopics.map((sub) => {
                                                            const subDomId = `sub-${sub.id}`;
                                                            const isSubActive = activeItemId === subDomId;
                                                            return (
                                                                <Box
                                                                    key={sub.id}
                                                                    onClick={() => scrollToItem(subDomId)}
                                                                    sx={{
                                                                        py: 0.4,
                                                                        px: 1,
                                                                        borderRadius: "4px",
                                                                        cursor: "pointer",
                                                                        color: isSubActive ? primaryColor : "#64748B",
                                                                        fontWeight: isSubActive ? 600 : 400,
                                                                        fontSize: "0.78rem",
                                                                        bgcolor: isSubActive ? `${primaryColor}08` : "transparent",
                                                                        "&:hover": { color: primaryColor },
                                                                    }}
                                                                >
                                                                    <Typography variant="caption" noWrap sx={{ display: "block" }}>
                                                                        {sub.title}
                                                                    </Typography>
                                                                </Box>
                                                            );
                                                        })}
                                                    </Box>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            )}
                        </Card>

                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "10px",
                                bgcolor: "#FAFAFA",
                                border: "1px solid #E2E8F0",
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <HelpOutline sx={{ color: primaryColor, fontSize: 18 }} />
                                <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#0F172A" }}>
                                    Legal Support Desk
                                </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: "#64748B", display: "block", mb: 1.5, lineHeight: 1.5 }}>
                                Have questions regarding consumer protection or returns?
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                                {tempComponentContent?.contactEmail && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <MailOutline sx={{ fontSize: 16, color: primaryColor }} />
                                        <Typography variant="caption" fontWeight={600} sx={{ color: "#1E293B" }}>
                                            {tempComponentContent.contactEmail}
                                        </Typography>
                                    </Box>
                                )}
                                {tempComponentContent?.contactPhone && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <PhoneOutlined sx={{ fontSize: 16, color: primaryColor }} />
                                        <Typography variant="caption" fontWeight={600} sx={{ color: "#1E293B" }}>
                                            {tempComponentContent.contactPhone}
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </Card>
                    </Box>
                </Grid>

                <Grid item xs={12} md={8} lg={8.5}>
                    {filteredTopics.length === 0 ? (
                        <Card
                            elevation={0}
                            sx={{
                                p: 5,
                                textAlign: "center",
                                borderRadius: "12px",
                                border: "1.5px dashed #CBD5E1",
                                bgcolor: "#FFFFFF",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 44, color: "#94A3B8", mb: 1.5 }} />
                            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155", mb: 0.8 }}>
                                No Terms & Conditions Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#64748B", maxWidth: 440, mx: "auto" }}>
                                {isEditMode
                                    ? "Add your topics, subtopics, and descriptions using the editor section below."
                                    : "This store has not published any terms or conditions yet."}
                            </Typography>
                        </Card>
                    ) : (
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                            {filteredTopics.map((topic, topicIdx) => (
                                <Card
                                    key={topic.id}
                                    id={`topic-${topic.id}`}
                                    elevation={0}
                                    sx={{
                                        p: { xs: 2.5, sm: 3 },
                                        borderRadius: "10px",
                                        bgcolor: "#FFFFFF",
                                        border: "1px solid #E2E8F0",
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                            borderColor: primaryColor,
                                            boxShadow: "0 4px 15px rgba(0, 0, 0, 0.04)",
                                        },
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.2 }}>
                                        <Typography
                                            variant="subtitle2"
                                            sx={{
                                                fontWeight: 700,
                                                color: primaryColor,
                                                fontSize: "0.85rem",
                                            }}
                                        >
                                            § {topicIdx + 1}
                                        </Typography>
                                        <Typography
                                            variant="h6"
                                            fontWeight={700}
                                            sx={{
                                                fontSize: { xs: "1.05rem", md: "1.15rem" },
                                                color: "#0F172A",
                                            }}
                                        >
                                            {topic.title}
                                        </Typography>
                                    </Box>

                                    {topic.description && (
                                        <Typography
                                            sx={{
                                                color: "#334155",
                                                fontSize: { xs: "0.9rem", md: "0.95rem" },
                                                lineHeight: 1.75,
                                                whiteSpace: "pre-line",
                                                mb: topic.subtopics?.length ? 1.5 : 0,
                                            }}
                                        >
                                            {topic.description}
                                        </Typography>
                                    )}

                                    {topic.subtopics && topic.subtopics.length > 0 && (
                                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: topic.description ? 1.5 : 0.5 }}>
                                            <Divider sx={{ my: 0.5, borderColor: "#F1F5F9" }} />
                                            {topic.subtopics.map((sub) => (
                                                <Box
                                                    key={sub.id}
                                                    id={`sub-${sub.id}`}
                                                    sx={{
                                                        pl: 2,
                                                        borderLeft: `2.5px solid ${primaryColor}`,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        sx={{ color: "#0F172A", fontSize: "0.92rem", mb: 0.4 }}
                                                    >
                                                        {sub.title}
                                                    </Typography>
                                                    {sub.description && (
                                                        <Typography
                                                            sx={{
                                                                color: "#475569",
                                                                fontSize: { xs: "0.88rem", md: "0.92rem" },
                                                                lineHeight: 1.7,
                                                                whiteSpace: "pre-line",
                                                            }}
                                                        >
                                                            {sub.description}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            ))}
                                        </Box>
                                    )}
                                </Card>
                            ))}
                        </Box>
                    )}
                </Grid>
            </Grid>

            {isEditMode && renderSectionManager()}
        </Paper>
    );
};

EditTermsPageComClassic.propTypes = templateProps;

export default EditTermsPageComClassic;
