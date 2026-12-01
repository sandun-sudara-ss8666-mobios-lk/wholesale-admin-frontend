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

const EditTermsPageComMinimalist = ({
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

    const primaryColor = selectedColorPalette?.primary || "#C48464";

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
                bgcolor: "#FAF7F2",
                p: { xs: 2.5, sm: 3, md: 5 },
                borderRadius: "32px",
                border: "1px solid rgba(226, 218, 208, 0.7)",
                boxShadow: "0 20px 50px -10px rgba(42, 33, 27, 0.05)",
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    textAlign: "center",
                    py: { xs: 3, md: 5 },
                    px: 2,
                    mb: 4.5,
                }}
            >
                <Chip
                    icon={<Gavel sx={{ fontSize: 15, color: `${primaryColor} !important` }} />}
                    label="TERMS & CONDITIONS"
                    size="small"
                    sx={{
                        bgcolor: "rgba(196, 132, 100, 0.12)",
                        color: primaryColor,
                        fontWeight: 600,
                        fontSize: "0.72rem",
                        letterSpacing: "0.15em",
                        borderRadius: "20px",
                        mb: 2,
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
                        fontFamily: "serif",
                        fontSize: { xs: "2rem", md: "2.8rem" },
                        color: "#2C231E",
                        letterSpacing: "-0.01em",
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
                        color: "#786C64",
                        fontSize: { xs: "0.95rem", md: "1.05rem" },
                        maxWidth: 680,
                        mx: "auto",
                        lineHeight: 1.7,
                    }}
                />

                {tempComponentContent?.lastUpdated && (
                    <Typography variant="caption" sx={{ color: "#9E928A", display: "block", mt: 1.5 }}>
                        Last Revised: {tempComponentContent.lastUpdated}
                    </Typography>
                )}
            </Box>

            {/* Main Layout */}
            <Grid container spacing={4} alignItems="flex-start">
                <Grid item xs={12} md={4} lg={3.5}>
                    <Box sx={{ position: { md: "sticky" }, top: 24, display: "flex", flexDirection: "column", gap: 2.5 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "20px",
                                bgcolor: "#FFFFFF",
                                border: "1px solid rgba(226, 218, 208, 0.7)",
                            }}
                        >
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", color: "#61544D", mb: 1.5, fontSize: "0.75rem" }}>
                                Document Sections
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
                                            <Search sx={{ fontSize: 18, color: "#9E928A" }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mb: 2,
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "12px",
                                        bgcolor: "#FAF7F2",
                                    },
                                }}
                            />

                            {filteredTopics.length === 0 ? (
                                <Typography variant="caption" sx={{ color: "#9E928A", fontStyle: "italic", p: 1 }}>
                                    No topics to display.
                                </Typography>
                            ) : (
                                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.6, maxHeight: 380, overflowY: "auto", pr: 0.5 }}>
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
                                                        bgcolor: isTopicActive ? "rgba(196, 132, 100, 0.12)" : "transparent",
                                                        color: isTopicActive ? primaryColor : "#61544D",
                                                        fontWeight: isTopicActive ? 600 : 400,
                                                        fontSize: "0.82rem",
                                                        "&:hover": {
                                                            bgcolor: "rgba(196, 132, 100, 0.06)",
                                                            color: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <Typography variant="caption" sx={{ fontWeight: 600, minWidth: 18, color: isTopicActive ? primaryColor : "#9E928A" }}>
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
                                                                        borderRadius: "6px",
                                                                        cursor: "pointer",
                                                                        color: isSubActive ? primaryColor : "#786C64",
                                                                        fontWeight: isSubActive ? 600 : 400,
                                                                        fontSize: "0.78rem",
                                                                        bgcolor: isSubActive ? "rgba(196, 132, 100, 0.08)" : "transparent",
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
                                borderRadius: "20px",
                                bgcolor: "rgba(196, 132, 100, 0.08)",
                                border: "1px solid rgba(196, 132, 100, 0.2)",
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <HelpOutline sx={{ color: primaryColor, fontSize: 18 }} />
                                <Typography variant="subtitle2" fontWeight={600} sx={{ color: "#2C231E" }}>
                                    Legal Questions
                                </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: "#786C64", display: "block", mb: 1.5, lineHeight: 1.6 }}>
                                If you need clarification on any point or need to exercise consumer rights:
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                                {tempComponentContent?.contactEmail && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <MailOutline sx={{ fontSize: 16, color: primaryColor }} />
                                        <Typography variant="caption" fontWeight={600} sx={{ color: "#2C231E" }}>
                                            {tempComponentContent.contactEmail}
                                        </Typography>
                                    </Box>
                                )}
                                {tempComponentContent?.contactPhone && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <PhoneOutlined sx={{ fontSize: 16, color: primaryColor }} />
                                        <Typography variant="caption" fontWeight={600} sx={{ color: "#2C231E" }}>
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
                                borderRadius: "20px",
                                border: "1.5px dashed rgba(226, 218, 208, 0.9)",
                                bgcolor: "#FFFFFF",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 44, color: "#9E928A", mb: 1.5 }} />
                            <Typography variant="h6" fontWeight={700} sx={{ color: "#2C231E", mb: 0.8, fontFamily: "serif" }}>
                                No Terms & Conditions Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#786C64", maxWidth: 440, mx: "auto" }}>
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
                                        borderRadius: "20px",
                                        bgcolor: "#FFFFFF",
                                        border: "1px solid rgba(226, 218, 208, 0.7)",
                                        transition: "border-color 0.2s ease",
                                        "&:hover": {
                                            borderColor: primaryColor,
                                        },
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                                        <Box
                                            sx={{
                                                width: 28,
                                                height: 28,
                                                borderRadius: "50%",
                                                bgcolor: "rgba(196, 132, 100, 0.15)",
                                                color: primaryColor,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 600,
                                                fontSize: "0.8rem",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {topicIdx + 1}
                                        </Box>
                                        <Typography
                                            variant="h6"
                                            fontWeight={600}
                                            sx={{
                                                fontSize: { xs: "1.05rem", md: "1.15rem" },
                                                fontFamily: "serif",
                                                color: "#2C231E",
                                            }}
                                        >
                                            {topic.title}
                                        </Typography>
                                    </Box>

                                    {topic.description && (
                                        <Typography
                                            sx={{
                                                color: "#5C5048",
                                                fontSize: { xs: "0.92rem", md: "0.96rem" },
                                                lineHeight: 1.8,
                                                whiteSpace: "pre-line",
                                                mb: topic.subtopics?.length ? 1.5 : 0,
                                            }}
                                        >
                                            {topic.description}
                                        </Typography>
                                    )}

                                    {topic.subtopics && topic.subtopics.length > 0 && (
                                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: topic.description ? 1.5 : 0.5 }}>
                                            <Divider sx={{ my: 0.5, borderColor: "rgba(226, 218, 208, 0.4)" }} />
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
                                                        fontWeight={600}
                                                        sx={{ color: "#2C231E", fontSize: "0.92rem", mb: 0.4 }}
                                                    >
                                                        {sub.title}
                                                    </Typography>
                                                    {sub.description && (
                                                        <Typography
                                                            sx={{
                                                                color: "#786C64",
                                                                fontSize: { xs: "0.88rem", md: "0.92rem" },
                                                                lineHeight: 1.75,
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

EditTermsPageComMinimalist.propTypes = templateProps;

export default EditTermsPageComMinimalist;
