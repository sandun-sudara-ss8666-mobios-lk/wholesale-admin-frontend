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
import EditableText from "../../component/EditableText.jsx";
import { templateProps } from "../EditPrivacyPolicyPageCom.type.js";

const EditPrivacyPolicyPageComClassic = ({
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
                    icon={<Security sx={{ fontSize: 16, color: `${primaryColor} !important` }} />}
                    label="DATA PRIVACY POLICY"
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

                {isEditMode ? (
                    <Box sx={{ mt: 1.5, display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                        <Typography variant="caption" sx={{ color: "#94A3B8" }}>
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
                            sx={{ fontWeight: 600, color: "#475569" }}
                        />
                    </Box>
                ) : (
                    tempComponentContent?.lastUpdated && (
                        <Typography variant="caption" sx={{ color: "#94A3B8", display: "block", mt: 1.5 }}>
                            Last Updated: {tempComponentContent.lastUpdated}
                        </Typography>
                    )
                )}
            </Box>

            {/* Main Layout */}
            <Grid container spacing={3.5} alignItems="flex-start">
                {/* Left: Classic Sticky Table of Contents */}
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
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "10px",
                                bgcolor: "#F8FAFC",
                                border: "1px solid #E2E8F0",
                            }}
                        >
                            <Typography
                                variant="subtitle2"
                                sx={{
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.08em",
                                    fontSize: "0.78rem",
                                    color: "#334155",
                                    mb: 1.5,
                                }}
                            >
                                Policy Clauses
                            </Typography>

                            <TextField
                                size="small"
                                fullWidth
                                placeholder="Search sections..."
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
                                                        p: 1,
                                                        borderRadius: "6px",
                                                        cursor: "pointer",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1,
                                                        transition: "all 0.15s ease",
                                                        bgcolor: isTopicActive ? `${primaryColor}15` : "transparent",
                                                        color: isTopicActive ? primaryColor : "#334155",
                                                        fontWeight: isTopicActive ? 700 : 500,
                                                        fontSize: "0.84rem",
                                                        "&:hover": {
                                                            bgcolor: `${primaryColor}10`,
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
                                                        {idx + 1}.
                                                    </Typography>
                                                    <Typography variant="body2" noWrap sx={{ fontSize: "inherit", fontWeight: "inherit", color: "inherit", minWidth: 0, flex: 1 }}>
                                                        {topic.title}
                                                    </Typography>
                                                </Box>

                                                {/* Subtopics */}
                                                {topic.subtopics && topic.subtopics.length > 0 && (
                                                    <Box sx={{ display: "flex", flexDirection: "column", pl: 3, gap: 0.2, my: 0.2 }}>
                                                        {topic.subtopics.map((sub) => {
                                                            const subDomId = `sub-${sub.id}`;
                                                            const isSubActive = activeItemId === subDomId;
                                                            return (
                                                                <Box
                                                                    key={sub.id}
                                                                    onClick={() => scrollToItem(subDomId)}
                                                                    sx={{
                                                                        py: 0.4,
                                                                        px: 0.8,
                                                                        borderRadius: "4px",
                                                                        cursor: "pointer",
                                                                        color: isSubActive ? primaryColor : "#64748B",
                                                                        fontWeight: isSubActive ? 600 : 400,
                                                                        fontSize: "0.78rem",
                                                                        bgcolor: isSubActive ? `${primaryColor}10` : "transparent",
                                                                        "&:hover": {
                                                                            color: primaryColor,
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

                        {/* Classic Privacy Help Card */}
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "10px",
                                bgcolor: "#F8FAFC",
                                border: "1px solid #E2E8F0",
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <HelpOutline sx={{ color: primaryColor, fontSize: 18 }} />
                                <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#1E293B" }}>
                                    Privacy Questions
                                </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: "#64748B", display: "block", mb: 2, lineHeight: 1.5 }}>
                                Reach our privacy office directly regarding your personal records or data preferences:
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

                {/* Right: Topics List */}
                <Grid item xs={12} md={8} lg={8.5}>
                    {filteredTopics.length === 0 ? (
                        <Card
                            elevation={0}
                            sx={{
                                p: { xs: 3, sm: 5 },
                                textAlign: "center",
                                borderRadius: "10px",
                                border: "1px dashed #CBD5E1",
                                bgcolor: "#FFFFFF",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 44, color: "#94A3B8", mb: 1.5 }} />
                            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155", mb: 0.8 }}>
                                No Privacy Policy Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#64748B", maxWidth: 440, mx: "auto" }}>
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
                                        p: { xs: 2.5, sm: 3 },
                                        borderRadius: "10px",
                                        bgcolor: "#FFFFFF",
                                        border: "1px solid #E2E8F0",
                                    }}
                                >
                                    {/* Topic Header */}
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5, minWidth: 0 }}>
                                        <Typography
                                            variant="h6"
                                            fontWeight={700}
                                            sx={{
                                                fontSize: { xs: "1.05rem", md: "1.15rem" },
                                                color: "#1E293B",
                                                minWidth: 0,
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {topicIdx + 1}. {topic.title}
                                        </Typography>
                                    </Box>

                                    {/* Topic Description (Overview) */}
                                    {topic.description && (
                                        <Typography
                                            sx={{
                                                color: "#475569",
                                                fontSize: { xs: "0.92rem", md: "0.95rem" },
                                                lineHeight: 1.7,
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
                                            <Divider sx={{ my: 0.5 }} />
                                            {topic.subtopics.map((sub, subIdx) => (
                                                <Box
                                                    key={sub.id}
                                                    id={`sub-${sub.id}`}
                                                    sx={{
                                                        pl: 2,
                                                        borderLeft: `2px solid ${primaryColor}`,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        sx={{ color: "#1E293B", fontSize: "0.92rem", mb: 0.5 }}
                                                    >
                                                        {topicIdx + 1}.{subIdx + 1} {sub.title}
                                                    </Typography>
                                                    {sub.description && (
                                                        <Typography
                                                            sx={{
                                                                color: "#64748B",
                                                                fontSize: { xs: "0.88rem", md: "0.91rem" },
                                                                lineHeight: 1.65,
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

            {/* Edit Mode Manager */}
            {isEditMode && renderSectionManager()}
        </Paper>
    );
};

EditPrivacyPolicyPageComClassic.propTypes = templateProps;

export default EditPrivacyPolicyPageComClassic;

