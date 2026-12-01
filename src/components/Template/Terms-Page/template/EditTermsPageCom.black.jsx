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
import { alpha } from "@mui/material/styles";
import EditableText from "../../component/EditableText.jsx";
import { templateProps } from "../EditTermsPageCom.type.js";

const EditTermsPageComBlack = ({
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
                                    letterSpacing: "0.15em",
                                    color: primaryColor,
                                    fontSize: "0.75rem",
                                    mb: 1.8,
                                }}
                            >
                                Table of Contents
                            </Typography>

                            <TextField
                                size="small"
                                fullWidth
                                placeholder="Search topics & subtopics..."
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
                                        bgcolor: "#171717",
                                        fontSize: "0.85rem",
                                        color: "#FFFFFF",
                                        "& fieldset": { borderColor: "rgba(255, 255, 255, 0.1)" },
                                        "&:hover fieldset": { borderColor: primaryColor },
                                        "&.Mui-focused fieldset": { borderColor: primaryColor },
                                    },
                                }}
                            />

                            {filteredTopics.length === 0 ? (
                                <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.4)", fontStyle: "italic", p: 1 }}>
                                    No topics to display.
                                </Typography>
                            ) : (
                                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.6, maxHeight: 390, overflowY: "auto", pr: 0.5 }}>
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
                                                        transition: "all 0.25s ease",
                                                        bgcolor: isTopicActive ? alpha(primaryColor, 0.15) : "transparent",
                                                        color: isTopicActive ? primaryColor : "rgba(255, 255, 255, 0.8)",
                                                        borderLeft: isTopicActive ? `3px solid ${primaryColor}` : "3px solid transparent",
                                                        fontWeight: isTopicActive ? 600 : 500,
                                                        fontSize: "0.84rem",
                                                        "&:hover": {
                                                            bgcolor: alpha(primaryColor, 0.08),
                                                            color: "#FFFFFF",
                                                        },
                                                    }}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontWeight: 700,
                                                            color: isTopicActive ? primaryColor : "rgba(255, 255, 255, 0.35)",
                                                            minWidth: 18,
                                                        }}
                                                    >
                                                        {String(idx + 1).padStart(2, "0")}
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        noWrap
                                                        sx={{
                                                            fontSize: "inherit",
                                                            fontWeight: "inherit",
                                                            color: "inherit",
                                                        }}
                                                    >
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
                                                                        color: isSubActive ? primaryColor : "rgba(255, 255, 255, 0.55)",
                                                                        fontWeight: isSubActive ? 600 : 400,
                                                                        fontSize: "0.78rem",
                                                                        bgcolor: isSubActive ? alpha(primaryColor, 0.1) : "transparent",
                                                                        "&:hover": {
                                                                            color: primaryColor,
                                                                            bgcolor: alpha(primaryColor, 0.05),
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

                        {/* Legal Support Box */}
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "16px",
                                bgcolor: alpha(primaryColor, 0.06),
                                border: `1px solid ${alpha(primaryColor, 0.25)}`,
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <HelpOutline sx={{ color: primaryColor, fontSize: 19 }} />
                                <Typography variant="subtitle2" fontWeight={700} sx={{ color: primaryColor }}>
                                    Need Legal Assistance?
                                </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.65)", display: "block", mb: 2, lineHeight: 1.6 }}>
                                Have questions regarding our client confidentiality, shipping guarantees, or dispute arbitration?
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                {tempComponentContent?.contactEmail && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <MailOutline sx={{ fontSize: 16, color: primaryColor }} />
                                        <Typography variant="caption" fontWeight={600} sx={{ color: "rgba(255, 255, 255, 0.9)" }}>
                                            {tempComponentContent.contactEmail}
                                        </Typography>
                                    </Box>
                                )}
                                {tempComponentContent?.contactPhone && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <PhoneOutlined sx={{ fontSize: 16, color: primaryColor }} />
                                        <Typography variant="caption" fontWeight={600} sx={{ color: "rgba(255, 255, 255, 0.9)" }}>
                                            {tempComponentContent.contactPhone}
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </Card>
                    </Box>
                </Grid>

                {/* Right: Dark Luxury Topics & Subtopics List */}
                <Grid item xs={12} md={8} lg={8.5}>
                    {filteredTopics.length === 0 ? (
                        <Card
                            elevation={0}
                            sx={{
                                p: 5,
                                textAlign: "center",
                                borderRadius: "16px",
                                border: "1.5px dashed rgba(255, 255, 255, 0.15)",
                                bgcolor: "#111111",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 44, color: alpha(primaryColor, 0.5), mb: 1.5 }} />
                            <Typography
                                variant="h6"
                                fontWeight={700}
                                sx={{
                                    fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif",
                                    color: "#FFFFFF",
                                    mb: 0.8,
                                }}
                            >
                                No Terms & Conditions Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.6)", maxWidth: 440, mx: "auto" }}>
                                {isEditMode
                                    ? "Add your topics, subtopics, and descriptions using the editor section below."
                                    : "This store has not published any terms or conditions yet."}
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
                                        transition: "border-color 0.25s ease, box-shadow 0.25s ease",
                                        "&:hover": {
                                            borderColor: alpha(primaryColor, 0.5),
                                            boxShadow: `0 8px 30px ${alpha(primaryColor, 0.1)}`,
                                        },
                                    }}
                                >
                                    {/* Topic Header */}
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                                        <Box
                                            sx={{
                                                width: 30,
                                                height: 30,
                                                borderRadius: "8px",
                                                bgcolor: alpha(primaryColor, 0.15),
                                                color: primaryColor,
                                                border: `1px solid ${alpha(primaryColor, 0.3)}`,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 700,
                                                fontSize: "0.82rem",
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
                                                fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif",
                                                color: "#FFFFFF",
                                                letterSpacing: "-0.01em",
                                            }}
                                        >
                                            {topic.title}
                                        </Typography>
                                    </Box>

                                    {/* Topic Description */}
                                    {topic.description && (
                                        <Typography
                                            sx={{
                                                color: "rgba(255, 255, 255, 0.82)",
                                                fontSize: { xs: "0.92rem", md: "0.98rem" },
                                                lineHeight: 1.75,
                                                fontWeight: 300,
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
                                            <Divider sx={{ my: 0.5, borderColor: "rgba(255, 255, 255, 0.07)" }} />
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
                                                        sx={{ color: "#FFFFFF", fontSize: "0.95rem", mb: 0.5 }}
                                                    >
                                                        {sub.title}
                                                    </Typography>
                                                    {sub.description && (
                                                        <Typography
                                                            sx={{
                                                                color: "rgba(255, 255, 255, 0.72)",
                                                                fontSize: { xs: "0.88rem", md: "0.92rem" },
                                                                lineHeight: 1.7,
                                                                fontWeight: 300,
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

EditTermsPageComBlack.propTypes = templateProps;

export default EditTermsPageComBlack;
