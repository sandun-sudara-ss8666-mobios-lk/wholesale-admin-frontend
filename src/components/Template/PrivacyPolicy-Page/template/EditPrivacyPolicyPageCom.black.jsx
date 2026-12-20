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

const EditPrivacyPolicyPageComBlack = ({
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

    const primaryColor = selectedColorPalette?.primary || "#C9A84C";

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
                bgcolor: "#080808",
                p: { xs: 2, sm: 3, md: 4.5 },
                borderRadius: "20px",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                boxShadow: "0 24px 60px rgba(0, 0, 0, 0.8)",
            }}
        >
            {/* 1. Dark Luxury Hero Header */}
            <Box
                sx={{
                    textAlign: "center",
                    py: { xs: 4, md: 6 },
                    px: 2,
                    mb: 4.5,
                    borderRadius: "16px",
                    background: `radial-gradient(circle at top, ${alpha(primaryColor, 0.15)} 0%, transparent 60%), linear-gradient(135deg, #141412 0%, #0A0A0A 100%)`,
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                {/* Minimalist Gold Accent Rule */}
                <Box
                    sx={{
                        width: 42,
                        height: 2,
                        bgcolor: primaryColor,
                        borderRadius: 1,
                        mx: "auto",
                        mb: 2,
                        boxShadow: `0 0 10px ${alpha(primaryColor, 0.6)}`,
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
                        fontWeight: 700,
                        fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif",
                        fontSize: { xs: "2rem", md: "2.8rem" },
                        color: primaryColor,
                        letterSpacing: "-0.01em",
                        textShadow: `0 4px 24px ${primaryColor}40`,
                        mb: 1.5,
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
                        color: "rgba(255, 255, 255, 0.7)",
                        fontSize: { xs: "0.95rem", md: "1.02rem" },
                        maxWidth: 700,
                        mx: "auto",
                        lineHeight: 1.65,
                        fontWeight: 300,
                    }}
                />

                {isEditMode && (
                    <Box sx={{ mt: 2, display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                        <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.5)", fontWeight: 500 }}>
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
                                color: primaryColor,
                            }}
                        />
                    </Box>
                )}
            </Box>

            {/* 2. Main Two-Column Layout */}
            <Grid container spacing={3.5} alignItems="flex-start">
                {/* Left: Sticky Dark Luxury Sidebar */}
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
                                borderRadius: "16px",
                                bgcolor: "#111111",
                                border: "1px solid rgba(255, 255, 255, 0.08)",
                                boxShadow: "0 12px 30px rgba(0, 0, 0, 0.6)",
                            }}
                        >
                            <Typography
                                variant="subtitle2"
                                sx={{
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.12em",
                                    fontSize: "0.76rem",
                                    color: primaryColor,
                                    mb: 1.5,
                                }}
                            >
                                Policy Index
                            </Typography>

                            <TextField
                                size="small"
                                fullWidth
                                placeholder="Filter clauses..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search sx={{ fontSize: 18, color: "rgba(255, 255, 255, 0.4)" }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mb: 2,
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "10px",
                                        bgcolor: "rgba(255, 255, 255, 0.03)",
                                        color: "#FFFFFF",
                                        fontSize: "0.85rem",
                                        border: "1px solid rgba(255, 255, 255, 0.08)",
                                        "&:hover": { borderColor: alpha(primaryColor, 0.5) },
                                        "&.Mui-focused": { borderColor: primaryColor },
                                    },
                                }}
                            />

                            {filteredTopics.length === 0 ? (
                                <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.4)", fontStyle: "italic", p: 1 }}>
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
                                                        borderRadius: "10px",
                                                        cursor: "pointer",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1.2,
                                                        transition: "all 0.2s ease",
                                                        bgcolor: isTopicActive ? alpha(primaryColor, 0.15) : "transparent",
                                                        color: isTopicActive ? primaryColor : "rgba(255, 255, 255, 0.8)",
                                                        fontWeight: isTopicActive ? 700 : 500,
                                                        fontSize: "0.84rem",
                                                        borderLeft: isTopicActive ? `3px solid ${primaryColor}` : "3px solid transparent",
                                                        "&:hover": {
                                                            bgcolor: "rgba(255, 255, 255, 0.05)",
                                                            color: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontWeight: 700,
                                                            color: isTopicActive ? primaryColor : "rgba(255, 255, 255, 0.3)",
                                                            minWidth: 18,
                                                        }}
                                                    >
                                                        {String(idx + 1).padStart(2, "0")}
                                                    </Typography>
                                                    <Typography variant="body2" noWrap sx={{ fontSize: "inherit", fontWeight: "inherit", color: "inherit", minWidth: 0, flex: 1 }}>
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
                                                                        py: 0.5,
                                                                        px: 1,
                                                                        borderRadius: "6px",
                                                                        cursor: "pointer",
                                                                        color: isSubActive ? primaryColor : "rgba(255, 255, 255, 0.5)",
                                                                        fontWeight: isSubActive ? 600 : 400,
                                                                        fontSize: "0.78rem",
                                                                        bgcolor: isSubActive ? alpha(primaryColor, 0.1) : "transparent",
                                                                        "&:hover": {
                                                                            color: primaryColor,
                                                                            bgcolor: "rgba(255, 255, 255, 0.03)",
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

                        {/* Privacy Inquiries Card */}
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "16px",
                                bgcolor: "#111111",
                                border: `1px solid ${alpha(primaryColor, 0.25)}`,
                                boxShadow: "0 12px 30px rgba(0, 0, 0, 0.6)",
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <HelpOutline sx={{ color: primaryColor, fontSize: 18 }} />
                                <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#FFFFFF", fontSize: "0.85rem" }}>
                                    Privacy Support
                                </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.6)", display: "block", mb: 2, lineHeight: 1.5 }}>
                                Direct inquiries regarding privacy safeguards, consent management, or personal data requests:
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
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
                                            sx={{ fontWeight: 600, color: "rgba(255, 255, 255, 0.9)", minWidth: 0, overflowWrap: "anywhere" }}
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
                                            sx={{ fontWeight: 600, color: "rgba(255, 255, 255, 0.9)", minWidth: 0, overflowWrap: "anywhere" }}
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
                                            sx={{ fontWeight: 600, color: "rgba(255, 255, 255, 0.9)", minWidth: 0, overflowWrap: "anywhere" }}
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
                                border: "1px dashed rgba(255, 255, 255, 0.15)",
                                bgcolor: "#111111",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 44, color: "rgba(255, 255, 255, 0.3)", mb: 1.5 }} />
                            <Typography variant="h6" fontWeight={700} sx={{ color: "rgba(255, 255, 255, 0.9)", mb: 0.8 }}>
                                No Privacy Policy Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.5)", maxWidth: 440, mx: "auto" }}>
                                {isEditMode
                                    ? "Add your privacy topics and nested clauses using the content editor below."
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
                                        bgcolor: "#111111",
                                        border: "1px solid rgba(255, 255, 255, 0.08)",
                                        transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                                        "&:hover": {
                                            borderColor: alpha(primaryColor, 0.3),
                                            boxShadow: `0 8px 30px rgba(0, 0, 0, 0.5)`,
                                        },
                                    }}
                                >
                                    {/* Topic Header */}
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5, minWidth: 0 }}>
                                        <Box
                                            sx={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: "8px",
                                                bgcolor: alpha(primaryColor, 0.12),
                                                color: primaryColor,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 700,
                                                fontSize: "0.85rem",
                                                flexShrink: 0,
                                                border: `1px solid ${alpha(primaryColor, 0.2)}`,
                                            }}
                                        >
                                            {topicIdx + 1}
                                        </Box>
                                        <Typography
                                            variant="h6"
                                            fontWeight={700}
                                            sx={{
                                                fontSize: { xs: "1.1rem", md: "1.2rem" },
                                                color: "#FFFFFF",
                                                fontFamily: "'Playfair Display', Georgia, serif",
                                                letterSpacing: "0.01em",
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
                                                color: "rgba(255, 255, 255, 0.7)",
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
                                            <Divider sx={{ my: 0.5, borderColor: "rgba(255, 255, 255, 0.08)" }} />
                                            {topic.subtopics.map((sub) => (
                                                <Box
                                                    key={sub.id}
                                                    id={`sub-${sub.id}`}
                                                    sx={{
                                                        pl: 2,
                                                        borderLeft: `2.5px solid ${alpha(primaryColor, 0.5)}`,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        sx={{ color: primaryColor, fontSize: "0.95rem", mb: 0.5 }}
                                                    >
                                                        {sub.title}
                                                    </Typography>
                                                    {sub.description && (
                                                        <Typography
                                                            sx={{
                                                                color: "rgba(255, 255, 255, 0.65)",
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

EditPrivacyPolicyPageComBlack.propTypes = templateProps;

export default EditPrivacyPolicyPageComBlack;

