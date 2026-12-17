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

const EditPrivacyPolicyPageComMinimalist = ({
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
                    icon={<Security sx={{ fontSize: 15, color: `${primaryColor} !important` }} />}
                    label="PRIVACY POLICY & DATA CARE"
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

                {isEditMode ? (
                    <Box sx={{ mt: 1.5, display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                        <Typography variant="caption" sx={{ color: "#9E928A" }}>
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
                            sx={{ fontWeight: 600, color: "#2C231E" }}
                        />
                    </Box>
                ) : (
                    tempComponentContent?.lastUpdated && (
                        <Typography variant="caption" sx={{ color: "#9E928A", display: "block", mt: 1.5 }}>
                            Last Revised: {tempComponentContent.lastUpdated}
                        </Typography>
                    )
                )}
            </Box>

            {/* Main Layout */}
            <Grid container spacing={4} alignItems="flex-start">
                {/* Left Column */}
                <Grid item xs={12} md={4} lg={3.5}>
                    <Box
                        sx={{
                            position: { md: "sticky" },
                            top: 24,
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
                        }}
                    >
                        <Card
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: "24px",
                                bgcolor: "#FFFFFF",
                                border: "1px solid rgba(226, 218, 208, 0.7)",
                            }}
                        >
                            <Typography
                                variant="subtitle2"
                                sx={{
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.1em",
                                    fontSize: "0.74rem",
                                    color: "#9E928A",
                                    mb: 2,
                                }}
                            >
                                Summary Index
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
                                            <Search sx={{ fontSize: 18, color: "#9E928A" }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mb: 2.5,
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "16px",
                                        bgcolor: "#FAF7F2",
                                        fontSize: "0.85rem",
                                        border: "none",
                                    },
                                }}
                            />

                            {filteredTopics.length === 0 ? (
                                <Typography variant="caption" sx={{ color: "#9E928A", fontStyle: "italic", p: 1 }}>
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
                                                        bgcolor: isTopicActive ? "rgba(196, 132, 100, 0.12)" : "transparent",
                                                        color: isTopicActive ? primaryColor : "#2C231E",
                                                        fontWeight: isTopicActive ? 700 : 500,
                                                        fontSize: "0.84rem",
                                                        "&:hover": {
                                                            bgcolor: "rgba(196, 132, 100, 0.06)",
                                                        },
                                                    }}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontWeight: 700,
                                                            color: isTopicActive ? primaryColor : "#B5A9A0",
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
                                                    <Box sx={{ display: "flex", flexDirection: "column", pl: 3.5, gap: 0.2, my: 0.2 }}>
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
                                                                        borderRadius: "8px",
                                                                        cursor: "pointer",
                                                                        color: isSubActive ? primaryColor : "#786C64",
                                                                        fontWeight: isSubActive ? 600 : 400,
                                                                        fontSize: "0.78rem",
                                                                        bgcolor: isSubActive ? "rgba(196, 132, 100, 0.08)" : "transparent",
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

                        {/* Minimalist Privacy Help Card */}
                        <Card
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: "24px",
                                bgcolor: "#FFFFFF",
                                border: "1px solid rgba(226, 218, 208, 0.7)",
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                                <HelpOutline sx={{ color: primaryColor, fontSize: 18 }} />
                                <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#2C231E" }}>
                                    Privacy Support
                                </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: "#786C64", display: "block", mb: 2, lineHeight: 1.6 }}>
                                Have questions regarding our data practices or wish to submit a data erasure request?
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
                                            sx={{ fontWeight: 600, color: "#2C231E", minWidth: 0, overflowWrap: "anywhere" }}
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
                                            sx={{ fontWeight: 600, color: "#2C231E", minWidth: 0, overflowWrap: "anywhere" }}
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
                                            sx={{ fontWeight: 600, color: "#2C231E", minWidth: 0, overflowWrap: "anywhere" }}
                                        />
                                    </Box>
                                )}
                            </Box>
                        </Card>
                    </Box>
                </Grid>

                {/* Right Column: Content */}
                <Grid item xs={12} md={8} lg={8.5}>
                    {filteredTopics.length === 0 ? (
                        <Card
                            elevation={0}
                            sx={{
                                p: { xs: 3, sm: 5 },
                                textAlign: "center",
                                borderRadius: "24px",
                                border: "1px dashed rgba(226, 218, 208, 0.9)",
                                bgcolor: "#FFFFFF",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 44, color: "#B5A9A0", mb: 1.5 }} />
                            <Typography variant="h6" fontWeight={700} sx={{ color: "#2C231E", mb: 0.8 }}>
                                No Privacy Policy Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#786C64", maxWidth: 440, mx: "auto" }}>
                                {isEditMode
                                    ? "Add your privacy topics and nested clauses using the content editor below."
                                    : "This store has not published a privacy policy yet."}
                            </Typography>
                        </Card>
                    ) : (
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 3.5 }}>
                            {filteredTopics.map((topic, topicIdx) => (
                                <Card
                                    key={topic.id}
                                    id={`topic-${topic.id}`}
                                    elevation={0}
                                    sx={{
                                        p: { xs: 3, sm: 4 },
                                        borderRadius: "24px",
                                        bgcolor: "#FFFFFF",
                                        border: "1px solid rgba(226, 218, 208, 0.7)",
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2, minWidth: 0 }}>
                                        <Typography
                                            variant="h6"
                                            fontWeight={700}
                                            sx={{
                                                fontSize: { xs: "1.1rem", md: "1.25rem" },
                                                fontFamily: "serif",
                                                color: "#2C231E",
                                                minWidth: 0,
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {topicIdx + 1}. {topic.title}
                                        </Typography>
                                    </Box>

                                    {topic.description && (
                                        <Typography
                                            sx={{
                                                color: "#574C45",
                                                fontSize: { xs: "0.92rem", md: "0.96rem" },
                                                lineHeight: 1.8,
                                                whiteSpace: "pre-line",
                                                mb: topic.subtopics?.length ? 2.5 : 0,
                                            }}
                                        >
                                            {topic.description}
                                        </Typography>
                                    )}

                                    {topic.subtopics && topic.subtopics.length > 0 && (
                                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                                            <Divider sx={{ my: 0.5, borderColor: "rgba(226, 218, 208, 0.5)" }} />
                                            {topic.subtopics.map((sub) => (
                                                <Box
                                                    key={sub.id}
                                                    id={`sub-${sub.id}`}
                                                    sx={{
                                                        pl: 2.5,
                                                        borderLeft: `2px solid ${primaryColor}`,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        sx={{ color: "#2C231E", fontSize: "0.95rem", mb: 0.5 }}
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

            {/* Edit Mode Manager */}
            {isEditMode && renderSectionManager()}
        </Paper>
    );
};

EditPrivacyPolicyPageComMinimalist.propTypes = templateProps;

export default EditPrivacyPolicyPageComMinimalist;

