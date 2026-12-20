import { useState } from "react";
import PropTypes from "prop-types";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Card,
    Divider,
    IconButton,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import {
    Add,
    Delete,
    ExpandMore,
    SubdirectoryArrowRight,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { topicShape } from "../EditTermsPageCom.type.js";

const TermsSectionManager = ({
    topics = [],
    handleAddTopic,
    handleTopicChange,
    handleRemoveTopic,
    handleAddSubtopic,
    handleSubtopicChange,
    handleRemoveSubtopic,
    selectedColorPalette,
}) => {
    const [expandedTopicId, setExpandedTopicId] = useState(topics[0]?.id || null);
    const primaryColor = selectedColorPalette?.primary || "#1976d2";

    return (
        <Box
            sx={{
                mt: 4,
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                bgcolor: "#FFFFFF",
                border: "1px solid rgba(0, 0, 0, 0.08)",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.04)",
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" },
                    gap: 1.5,
                    mb: 2.5,
                }}
            >
                <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ color: "#111827" }}>
                        Terms & Conditions Content Editor ({topics.length} Topics)
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#6B7280" }}>
                        Add your topics, subtopics, and descriptions. All changes are saved when you click Save Changes.
                    </Typography>
                </Box>

                <Button
                    size="small"
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddTopic}
                    sx={{
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 600,
                        bgcolor: primaryColor,
                        "&:hover": {
                            bgcolor: primaryColor,
                            filter: "brightness(0.9)",
                        },
                    }}
                >
                    Add Topic
                </Button>
            </Box>

            {/* Empty State */}
            {topics.length === 0 ? (
                <Card
                    elevation={0}
                    sx={{
                        p: { xs: 2.5, sm: 4 },
                        textAlign: "center",
                        borderRadius: "14px",
                        border: "2px dashed #E2E8F0",
                        bgcolor: "#F8FAFC",
                    }}
                >
                    <Typography variant="subtitle1" fontWeight={600} sx={{ color: "#334155", mb: 0.5 }}>
                        No terms topics added yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#64748B", mb: 2, maxWidth: 440, mx: "auto" }}>
                        Get started by adding your first topic (e.g. &ldquo;1. Introduction&rdquo;, &ldquo;2. Account Registration&rdquo;). You can add descriptions and nested subtopics under each topic.
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={handleAddTopic}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            bgcolor: primaryColor,
                            "&:hover": { bgcolor: primaryColor, filter: "brightness(0.9)" },
                        }}
                    >
                        Add First Topic
                    </Button>
                </Card>
            ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {topics.map((topic, topicIdx) => {
                        const isExpanded = expandedTopicId === topic.id;
                        const subtopics = topic.subtopics || [];

                        return (
                            <Accordion
                                key={topic.id}
                                expanded={isExpanded}
                                onChange={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                                sx={{
                                    borderRadius: "14px !important",
                                    border: `1.5px solid ${isExpanded ? alpha(primaryColor, 0.4) : "#E5E7EB"}`,
                                    "&:before": { display: "none" },
                                    boxShadow: isExpanded ? `0 6px 18px ${alpha(primaryColor, 0.08)}` : "none",
                                    overflow: "hidden",
                                    transition: "all 0.2s ease",
                                }}
                            >
                                <AccordionSummary
                                    expandIcon={<ExpandMore />}
                                    sx={{
                                        bgcolor: isExpanded ? alpha(primaryColor, 0.06) : "#F9FAFB",
                                        px: { xs: 1.5, sm: 2.5 },
                                        py: 0.8,
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, width: "100%", minWidth: 0, pr: 1 }}>
                                        <Box
                                            sx={{
                                                width: 26,
                                                height: 26,
                                                borderRadius: "6px",
                                                bgcolor: alpha(primaryColor, 0.15),
                                                color: primaryColor,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontWeight: 700,
                                                fontSize: "0.78rem",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {topicIdx + 1}
                                        </Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                fontSize: "0.95rem",
                                                color: isExpanded ? primaryColor : "#1F2937",
                                                flex: 1,
                                                minWidth: 0,
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {topic.title || `Topic ${topicIdx + 1}`}
                                        </Typography>
                                        {subtopics.length > 0 && (
                                            <Typography variant="caption" sx={{ color: "#6B7280", mr: 1, display: { xs: "none", sm: "block" } }}>
                                                {subtopics.length} {subtopics.length === 1 ? "subtopic" : "subtopics"}
                                            </Typography>
                                        )}
                                        <Tooltip title="Delete Topic">
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleRemoveTopic(topic.id);
                                                }}
                                                sx={{
                                                    opacity: 0.7,
                                                    "&:hover": { opacity: 1, bgcolor: "#FEE2E2" },
                                                }}
                                            >
                                                <Delete fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                </AccordionSummary>

                                <AccordionDetails sx={{ p: { xs: 2, sm: 3 }, bgcolor: "#FFFFFF", display: "flex", flexDirection: "column", gap: 2.5 }}>
                                    {/* Topic Inputs */}
                                    <TextField
                                        label="Topic Title"
                                        size="small"
                                        fullWidth
                                        value={topic.title || ""}
                                        onChange={(e) => handleTopicChange(topic.id, "title", e.target.value)}
                                        placeholder="e.g. 1. Use of the Site"
                                        sx={{
                                            "& .MuiOutlinedInput-root": { borderRadius: "10px" },
                                        }}
                                    />

                                    <TextField
                                        label="Topic Description (Optional overview or body text)"
                                        size="small"
                                        multiline
                                        minRows={2}
                                        maxRows={8}
                                        fullWidth
                                        value={topic.description || ""}
                                        onChange={(e) => handleTopicChange(topic.id, "description", e.target.value)}
                                        placeholder="Enter general overview or paragraph for this topic..."
                                        sx={{
                                            "& .MuiOutlinedInput-root": { borderRadius: "10px" },
                                        }}
                                    />

                                    <Divider sx={{ my: 0.5, borderColor: "#F1F5F9" }} />

                                    {/* Subtopics Management */}
                                    <Box sx={{ pl: { xs: 0, sm: 1.5 } }}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                flexWrap: "wrap",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                gap: 1,
                                                mb: 1.5,
                                            }}
                                        >
                                            <Typography
                                                variant="subtitle2"
                                                fontWeight={700}
                                                sx={{
                                                    color: "#374151",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 0.8,
                                                }}
                                            >
                                                <SubdirectoryArrowRight sx={{ fontSize: 18, color: primaryColor }} />
                                                Subtopics ({subtopics.length})
                                            </Typography>

                                            <Button
                                                size="small"
                                                variant="outlined"
                                                startIcon={<Add />}
                                                onClick={() => handleAddSubtopic(topic.id)}
                                                sx={{
                                                    borderRadius: 2,
                                                    textTransform: "none",
                                                    borderColor: alpha(primaryColor, 0.4),
                                                    color: primaryColor,
                                                    fontSize: "0.78rem",
                                                    "&:hover": {
                                                        borderColor: primaryColor,
                                                        bgcolor: alpha(primaryColor, 0.05),
                                                    },
                                                }}
                                            >
                                                Add Subtopic
                                            </Button>
                                        </Box>

                                        {subtopics.length === 0 ? (
                                            <Typography variant="caption" sx={{ color: "#9CA3AF", fontStyle: "italic", display: "block", pl: { xs: 0, sm: 3 } }}>
                                                No subtopics yet under this topic. (Optional: click &ldquo;Add Subtopic&rdquo; if you want clauses like 1.1, 1.2, etc.)
                                            </Typography>
                                        ) : (
                                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, pl: { xs: 0.5, sm: 2 } }}>
                                                {subtopics.map((sub, subIdx) => (
                                                    <Box
                                                        key={sub.id}
                                                        sx={{
                                                            p: 2,
                                                            borderRadius: "10px",
                                                            bgcolor: "#F8FAFC",
                                                            border: "1px solid #E2E8F0",
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            gap: 1.5,
                                                        }}
                                                    >
                                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                            <TextField
                                                                label={`Subtopic ${topicIdx + 1}.${subIdx + 1} Title`}
                                                                size="small"
                                                                fullWidth
                                                                value={sub.title || ""}
                                                                onChange={(e) =>
                                                                    handleSubtopicChange(topic.id, sub.id, "title", e.target.value)
                                                                }
                                                                placeholder="e.g. 1.1 Account Eligibility"
                                                                sx={{
                                                                    "& .MuiOutlinedInput-root": { borderRadius: "8px", bgcolor: "#FFFFFF" },
                                                                }}
                                                            />
                                                            <Tooltip title="Delete Subtopic">
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => handleRemoveSubtopic(topic.id, sub.id)}
                                                                    sx={{ opacity: 0.7, "&:hover": { opacity: 1, bgcolor: "#FEE2E2" } }}
                                                                >
                                                                    <Delete fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>

                                                        <TextField
                                                            label={`Subtopic ${topicIdx + 1}.${subIdx + 1} Description`}
                                                            size="small"
                                                            multiline
                                                            minRows={2}
                                                            maxRows={6}
                                                            fullWidth
                                                            value={sub.description || ""}
                                                            onChange={(e) =>
                                                                handleSubtopicChange(topic.id, sub.id, "description", e.target.value)
                                                            }
                                                            placeholder="Enter detailed legal explanation or terms for this subtopic..."
                                                            sx={{
                                                                "& .MuiOutlinedInput-root": { borderRadius: "8px", bgcolor: "#FFFFFF" },
                                                            }}
                                                        />
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}
                                    </Box>
                                </AccordionDetails>
                            </Accordion>
                        );
                    })}
                </Box>
            )}
        </Box>
    );
};

TermsSectionManager.propTypes = {
    topics: PropTypes.arrayOf(topicShape).isRequired,
    handleAddTopic: PropTypes.func.isRequired,
    handleTopicChange: PropTypes.func.isRequired,
    handleRemoveTopic: PropTypes.func.isRequired,
    handleAddSubtopic: PropTypes.func.isRequired,
    handleSubtopicChange: PropTypes.func.isRequired,
    handleRemoveSubtopic: PropTypes.func.isRequired,
    selectedColorPalette: PropTypes.object,
};

export default TermsSectionManager;
