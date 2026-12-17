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

const EditPrivacyPolicyPageComModern = ({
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

    const primaryColor = selectedColorPalette?.primary || "#0EA5E9";
    const secondaryColor = selectedColorPalette?.secondary || "#38BDF8";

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
                bgcolor: "#F0F9FF",
                p: { xs: 2, sm: 3, md: 4.5 },
                borderRadius: "28px",
                border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
                boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.1)}`,
            }}
        >
            {/* 1. Modern Hero Banner */}
            <Box
                sx={{
                    textAlign: "center",
                    py: { xs: 4, md: 5.5 },
                    px: 2,
                    mb: 4,
                    borderRadius: "24px",
                    background: `linear-gradient(135deg, ${alpha(primaryColor, 0.12)} 0%, ${alpha(secondaryColor, 0.06)} 50%, #FFFFFF 100%)`,
                    border: "1px solid rgba(255, 255, 255, 0.8)",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.03)",
                }}
            >
                <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1, mb: 1.5, flexWrap: "wrap", justifyContent: "center" }}>
                    <Chip
                        icon={<Security sx={{ fontSize: 16, color: `${primaryColor} !important` }} />}
                        label="DATA PRIVACY & COMPLIANCE"
                        size="small"
                        sx={{
                            bgcolor: alpha(primaryColor, 0.15),
                            color: primaryColor,
                            fontWeight: 700,
                            borderRadius: "12px",
                            fontSize: "0.72rem",
                        }}
                    />
                    {tempComponentContent?.lastUpdated && (
                        <Chip
                            label={`Effective: ${tempComponentContent.lastUpdated}`}
                            size="small"
                            sx={{
                                bgcolor: "#FFFFFF",
                                borderRadius: "12px",
                                fontSize: "0.74rem",
                                border: `1px solid ${alpha(primaryColor, 0.2)}`,
                            }}
                        />
                    )}
                </Box>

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
                        fontSize: { xs: "2rem", md: "2.7rem" },
                        color: "#0C4A6E",
                        letterSpacing: "-0.02em",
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
                        color: "#0369A1",
                        fontSize: { xs: "0.95rem", md: "1.05rem" },
                        maxWidth: 720,
                        mx: "auto",
                        lineHeight: 1.65,
                    }}
                />

                {isEditMode && (
                    <Box sx={{ mt: 2, display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                        <Typography variant="caption" sx={{ color: "#0284C7", fontWeight: 500 }}>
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
                {/* Left: Modern Sticky Sidebar */}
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
                                borderRadius: "20px",
                                bgcolor: "#FFFFFF",
                                border: `1px solid ${alpha(primaryColor, 0.15)}`,
                                boxShadow: `0 10px 25px -5px ${alpha(primaryColor, 0.07)}`,
                            }}
                        >
                            <Typography
                                variant="subtitle2"
                                sx={{
                                    fontWeight: 800,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.08em",
                                    color: "#0C4A6E",
                                    mb: 1.5,
                                    fontSize: "0.78rem",
                                }}
                            >
                                Policy Navigation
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
                                            <Search sx={{ fontSize: 18, color: primaryColor }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mb: 2,
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "14px",
                                        bgcolor: "#F0F9FF",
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
                                                        borderRadius: "12px",
                                                        cursor: "pointer",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1.2,
                                                        transition: "all 0.2s ease",
                                                        bgcolor: isTopicActive ? alpha(primaryColor, 0.12) : "transparent",
                                                        color: isTopicActive ? primaryColor : "#334155",
                                                        fontWeight: isTopicActive ? 700 : 500,
                                                        fontSize: "0.84rem",
                                                        "&:hover": {
                                                            bgcolor: alpha(primaryColor, 0.06),
                                                            color: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <Box
                                                        sx={{
                                                            width: 22,
                                                            height: 22,
                                                            borderRadius: "6px",
                                                            bgcolor: isTopicActive ? primaryColor : alpha(primaryColor, 0.1),
                                                            color: isTopicActive ? "#FFFFFF" : primaryColor,
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            fontWeight: 700,
                                                            fontSize: "0.7rem",
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        {idx + 1}
                                                    </Box>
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
                                                                        borderRadius: "8px",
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

                        {/* Privacy Help Card */}
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "20px",
                                bgcolor: "#FFFFFF",
                                border: `1px solid ${alpha(primaryColor, 0.2)}`,
                                boxShadow: `0 10px 25px -5px ${alpha(primaryColor, 0.08)}`,
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <HelpOutline sx={{ color: primaryColor, fontSize: 20 }} />
                                <Typography variant="subtitle2" fontWeight={800} sx={{ color: "#0C4A6E" }}>
                                    Privacy Support
                                </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: "#0369A1", display: "block", mb: 2, lineHeight: 1.5 }}>
                                Have questions regarding our data collection, security measures, or GDPR / CCPA rights?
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
                                            sx={{ fontWeight: 600, color: "#0F172A", minWidth: 0, overflowWrap: "anywhere" }}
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
                                            sx={{ fontWeight: 600, color: "#0F172A", minWidth: 0, overflowWrap: "anywhere" }}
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
                                            sx={{ fontWeight: 600, color: "#0F172A", minWidth: 0, overflowWrap: "anywhere" }}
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
                                borderRadius: "20px",
                                border: `1.5px dashed ${alpha(primaryColor, 0.3)}`,
                                bgcolor: "#FFFFFF",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 48, color: primaryColor, mb: 1.5, opacity: 0.7 }} />
                            <Typography variant="h6" fontWeight={800} sx={{ color: "#0C4A6E", mb: 0.8 }}>
                                No Privacy Policy Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#0369A1", maxWidth: 440, mx: "auto" }}>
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
                                        borderRadius: "20px",
                                        bgcolor: "#FFFFFF",
                                        border: `1px solid ${alpha(primaryColor, 0.15)}`,
                                        transition: "all 0.25s ease",
                                        "&:hover": {
                                            borderColor: primaryColor,
                                            boxShadow: `0 12px 30px -10px ${alpha(primaryColor, 0.15)}`,
                                        },
                                    }}
                                >
                                    {/* Topic Header */}
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5, minWidth: 0 }}>
                                        <Box
                                            sx={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: "10px",
                                                bgcolor: alpha(primaryColor, 0.12),
                                                color: primaryColor,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 800,
                                                fontSize: "0.85rem",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {topicIdx + 1}
                                        </Box>
                                        <Typography
                                            variant="h6"
                                            fontWeight={800}
                                            sx={{
                                                fontSize: { xs: "1.1rem", md: "1.22rem" },
                                                color: "#0C4A6E",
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
                                            <Divider sx={{ my: 0.5, borderColor: "#E0F2FE" }} />
                                            {topic.subtopics.map((sub) => (
                                                <Box
                                                    key={sub.id}
                                                    id={`sub-${sub.id}`}
                                                    sx={{
                                                        p: 1.8,
                                                        borderRadius: "14px",
                                                        bgcolor: "#F8FAFC",
                                                        borderLeft: `3px solid ${primaryColor}`,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        sx={{ color: "#0C4A6E", fontSize: "0.95rem", mb: 0.5 }}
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

EditPrivacyPolicyPageComModern.propTypes = templateProps;

export default EditPrivacyPolicyPageComModern;

