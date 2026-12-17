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
    HelpOutline,
    LocationOnOutlined,
    MailOutline,
    PhoneOutlined,
    Search,
    Security,
    ShieldOutlined,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import EditableText from "../../component/EditableText.jsx";
import { templateProps } from "../EditPrivacyPolicyPageCom.type.js";

const EditPrivacyPolicyPageComDefault = ({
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

    const primaryColor = selectedColorPalette?.primary || "#1976d2";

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
                bgcolor: "#F8FAFC",
                p: { xs: 2, sm: 3, md: 4 },
                borderRadius: "20px",
                border: `1.5px solid ${alpha(primaryColor, 0.2)}`,
            }}
        >
            {/* 1. Header Banner */}
            <Box
                sx={{
                    textAlign: "center",
                    py: { xs: 3, md: 5 },
                    px: 2,
                    mb: 4,
                    borderRadius: "16px",
                    background: `linear-gradient(135deg, ${alpha(primaryColor, 0.08)} 0%, #FFFFFF 100%)`,
                    border: "1px solid rgba(0, 0, 0, 0.06)",
                }}
            >
                <Chip
                    icon={<Security sx={{ fontSize: 16 }} />}
                    label="Privacy & Data Protection"
                    size="small"
                    sx={{
                        mb: 2,
                        fontWeight: 600,
                        bgcolor: alpha(primaryColor, 0.1),
                        color: primaryColor,
                        border: `1px solid ${alpha(primaryColor, 0.2)}`,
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
                        fontSize: { xs: "1.8rem", md: "2.6rem" },
                        color: "#0F172A",
                        letterSpacing: "-0.02em",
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
                        maxWidth: 720,
                        mx: "auto",
                        lineHeight: 1.6,
                    }}
                />

                {(tempComponentContent?.lastUpdated || isEditMode) && (
                    <Box sx={{ mt: 2, display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                        <Typography variant="caption" sx={{ color: "#94A3B8", fontWeight: 500 }}>
                            Last updated:
                        </Typography>
                        <EditableText
                            field="lastUpdated"
                            value={tempComponentContent?.lastUpdated || "Not specified"}
                            isEditMode={isEditMode}
                            tempTextContent={tempComponentContent}
                            handleTextChange={handelValueChange}
                            handleRestoreDefault={handleRestoreDefault}
                            variant="caption"
                            sx={{
                                fontWeight: 700,
                                color: "#475569",
                            }}
                        />
                    </Box>
                )}
            </Box>

            {/* 2. Main Two-Column Layout */}
            <Grid container spacing={3.5} alignItems="flex-start">
                {/* Left: Sticky Sidebar Table of Contents */}
                <Grid item xs={12} md={4} lg={3.5}>
                    <Box
                        sx={{
                            position: { md: "sticky" },
                            top: 24,
                            display: "flex",
                            flexDirection: "column",
                            gap: 2.5,
                        }}
                    >
                        {/* Table of Contents Card */}
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "14px",
                                bgcolor: "#FFFFFF",
                                border: "1px solid #E2E8F0",
                                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.03)",
                            }}
                        >
                            <Typography
                                variant="subtitle2"
                                sx={{
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.08em",
                                    color: "#334155",
                                    mb: 1.5,
                                }}
                            >
                                Table of Contents
                            </Typography>

                            <TextField
                                size="small"
                                fullWidth
                                placeholder="Search policy clauses..."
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
                                        borderRadius: "8px",
                                        bgcolor: "#F8FAFC",
                                        fontSize: "0.85rem",
                                    },
                                }}
                            />

                            {filteredTopics.length === 0 ? (
                                <Typography variant="caption" sx={{ color: "#94A3B8", fontStyle: "italic", p: 1 }}>
                                    No privacy topics to display.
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
                                                        p: 1.2,
                                                        borderRadius: "8px",
                                                        cursor: "pointer",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1.2,
                                                        transition: "all 0.2s ease",
                                                        bgcolor: isTopicActive ? alpha(primaryColor, 0.1) : "transparent",
                                                        color: isTopicActive ? primaryColor : "#334155",
                                                        fontWeight: isTopicActive ? 700 : 600,
                                                        fontSize: "0.84rem",
                                                        borderLeft: isTopicActive ? `3px solid ${primaryColor}` : "3px solid transparent",
                                                        "&:hover": {
                                                            bgcolor: alpha(primaryColor, 0.06),
                                                            color: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontWeight: 700,
                                                            color: isTopicActive ? primaryColor : "#94A3B8",
                                                            minWidth: 18,
                                                        }}
                                                    >
                                                        {String(idx + 1).padStart(2, "0")}
                                                    </Typography>
                                                    <Typography variant="body2" noWrap sx={{ fontSize: "inherit", fontWeight: "inherit", color: "inherit", minWidth: 0, flex: 1 }}>
                                                        {topic.title}
                                                    </Typography>
                                                </Box>

                                                {/* Subtopics in Sidebar */}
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
                                                                        py: 0.5,
                                                                        px: 1,
                                                                        borderRadius: "6px",
                                                                        cursor: "pointer",
                                                                        color: isSubActive ? primaryColor : "#64748B",
                                                                        fontWeight: isSubActive ? 600 : 400,
                                                                        fontSize: "0.78rem",
                                                                        bgcolor: isSubActive ? alpha(primaryColor, 0.08) : "transparent",
                                                                        "&:hover": {
                                                                            color: primaryColor,
                                                                            bgcolor: alpha(primaryColor, 0.04),
                                                                        },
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

                        {/* Privacy / Data Protection Support Card */}
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "14px",
                                bgcolor: alpha(primaryColor, 0.05),
                                border: `1px solid ${alpha(primaryColor, 0.2)}`,
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <HelpOutline sx={{ color: primaryColor, fontSize: 20 }} />
                                <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#0F172A" }}>
                                    Privacy Questions?
                                </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: "#64748B", display: "block", mb: 2, lineHeight: 1.5 }}>
                                Have questions about how we process your personal data, cookie consent, or data rights?
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                                {(tempComponentContent?.contactEmail || isEditMode) && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                                        <MailOutline sx={{ fontSize: 16, color: primaryColor, flexShrink: 0 }} />
                                        <EditableText
                                            field="contactEmail"
                                            value={tempComponentContent?.contactEmail || "privacy@example.com"}
                                            isEditMode={isEditMode}
                                            tempTextContent={tempComponentContent}
                                            handleTextChange={handelValueChange}
                                            handleRestoreDefault={handleRestoreDefault}
                                            variant="caption"
                                            sx={{ fontWeight: 600, color: "#1E293B", minWidth: 0, overflowWrap: "anywhere" }}
                                        />
                                    </Box>
                                )}
                                {(tempComponentContent?.contactPhone || isEditMode) && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                                        <PhoneOutlined sx={{ fontSize: 16, color: primaryColor, flexShrink: 0 }} />
                                        <EditableText
                                            field="contactPhone"
                                            value={tempComponentContent?.contactPhone || "+1 (555) 000-0000"}
                                            isEditMode={isEditMode}
                                            tempTextContent={tempComponentContent}
                                            handleTextChange={handelValueChange}
                                            handleRestoreDefault={handleRestoreDefault}
                                            variant="caption"
                                            sx={{ fontWeight: 600, color: "#1E293B", minWidth: 0, overflowWrap: "anywhere" }}
                                        />
                                    </Box>
                                )}
                                {(tempComponentContent?.contactAddress || isEditMode) && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                                        <LocationOnOutlined sx={{ fontSize: 16, color: primaryColor, flexShrink: 0 }} />
                                        <EditableText
                                            field="contactAddress"
                                            value={tempComponentContent?.contactAddress || "Data Protection Officer"}
                                            isEditMode={isEditMode}
                                            tempTextContent={tempComponentContent}
                                            handleTextChange={handelValueChange}
                                            handleRestoreDefault={handleRestoreDefault}
                                            variant="caption"
                                            sx={{ fontWeight: 600, color: "#1E293B", minWidth: 0, overflowWrap: "anywhere" }}
                                        />
                                    </Box>
                                )}
                            </Box>
                        </Card>
                    </Box>
                </Grid>

                {/* Right: Topics & Subtopics List */}
                <Grid item xs={12} md={8} lg={8.5}>
                    {filteredTopics.length === 0 ? (
                        <Card
                            elevation={0}
                            sx={{
                                p: { xs: 3, sm: 5 },
                                textAlign: "center",
                                borderRadius: "16px",
                                border: "1.5px dashed #CBD5E1",
                                bgcolor: "#FFFFFF",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 44, color: "#94A3B8", mb: 1.5 }} />
                            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155", mb: 0.8 }}>
                                No Privacy Policy Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#64748B", maxWidth: 440, mx: "auto" }}>
                                {isEditMode
                                    ? "Add your topics, subtopics, and descriptions using the editor section below."
                                    : "This store has not published a privacy policy yet."}
                            </Typography>
                        </Card>
                    ) : (
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                            {filteredTopics.map((topic, topicIdx) => (
                                <Card
                                    key={topic.id}
                                    id={`topic-${topic.id}`}
                                    elevation={0}
                                    sx={{
                                        p: { xs: 2.5, sm: 3.5 },
                                        borderRadius: "16px",
                                        bgcolor: "#FFFFFF",
                                        border: "1px solid #E2E8F0",
                                        transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                                        "&:hover": {
                                            borderColor: alpha(primaryColor, 0.4),
                                            boxShadow: "0 6px 20px rgba(0, 0, 0, 0.04)",
                                        },
                                    }}
                                >
                                    {/* Topic Header */}
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5, minWidth: 0 }}>
                                        <Box
                                            sx={{
                                                width: 30,
                                                height: 30,
                                                borderRadius: "8px",
                                                bgcolor: alpha(primaryColor, 0.12),
                                                color: primaryColor,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 700,
                                                fontSize: "0.85rem",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {topicIdx + 1}
                                        </Box>
                                        <Typography
                                            variant="h6"
                                            fontWeight={700}
                                            sx={{
                                                fontSize: { xs: "1.1rem", md: "1.2rem" },
                                                color: "#0F172A",
                                                letterSpacing: "-0.01em",
                                                minWidth: 0,
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {topic.title}
                                        </Typography>
                                    </Box>

                                    {/* Topic Description (Overview) */}
                                    {topic.description && (
                                        <Typography
                                            sx={{
                                                color: "#334155",
                                                fontSize: { xs: "0.92rem", md: "0.96rem" },
                                                lineHeight: 1.75,
                                                whiteSpace: "pre-line",
                                                mb: topic.subtopics?.length ? 2 : 0,
                                            }}
                                        >
                                            {topic.description}
                                        </Typography>
                                    )}

                                    {/* Subtopics List */}
                                    {topic.subtopics && topic.subtopics.length > 0 && (
                                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: topic.description ? 1.5 : 0.5 }}>
                                            <Divider sx={{ my: 0.5, borderColor: "#F1F5F9" }} />
                                            {topic.subtopics.map((sub) => (
                                                <Box
                                                    key={sub.id}
                                                    id={`sub-${sub.id}`}
                                                    sx={{
                                                        pl: 2,
                                                        borderLeft: `2.5px solid ${alpha(primaryColor, 0.4)}`,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        sx={{ color: "#0F172A", fontSize: "0.95rem", mb: 0.5 }}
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

            {/* 3. Edit Mode Manager */}
            {isEditMode && renderSectionManager()}
        </Paper>
    );
};

EditPrivacyPolicyPageComDefault.propTypes = templateProps;

export default EditPrivacyPolicyPageComDefault;

