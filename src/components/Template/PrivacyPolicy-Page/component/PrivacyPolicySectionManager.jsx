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
    Security,
    SubdirectoryArrowRight,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { topicShape } from "../EditPrivacyPolicyPageCom.type.js";

const PrivacyPolicySectionManager = ({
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
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                        <Security sx={{ color: primaryColor, fontSize: 22 }} />
                        <Typography variant="h6" fontWeight={700} sx={{ color: "#111827" }}>
                            Privacy Policy Content Editor ({topics.length} Topics)
                        </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: "#6B7280" }}>
                        Add and configure privacy topics (e.g. Information We Collect, Data Usage, Cookies), subtopics, and detailed policies.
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
                        No privacy topics added yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#64748B", mb: 2, maxWidth: 440, mx: "auto" }}>
                        Start structuring your policy by adding your first topic (e.g. &ldquo;1. Information We Collect&rdquo;, &ldquo;2. How We Use Your Data&rdquo;). You can nest specific subtopics and descriptions under each clause.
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
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    {topics.map((topic, topicIdx) => {
                        const isExpanded = expandedTopicId === topic.id;
                        const subtopics = topic.subtopics || [];

                        return (
                            <Accordion
                                key={topic.id}
                                expanded={isExpanded}
                                onChange={() =>
                                    setExpandedTopicId(isExpanded ? null : topic.id)
                                }
                                disableGutters
                                sx={{
                                    border: "1px solid #E2E8F0",
                                    borderRadius: "12px !important",
                                    "&:before": { display: "none" },
                                    boxShadow: isExpanded
                                        ? `0 4px 14px ${alpha(primaryColor, 0.08)}`
                                        : "none",
                                    transition: "all 0.2s ease-in-out",
                                    overflow: "hidden",
                                }}
                            >
                                <AccordionSummary
                                    expandIcon={<ExpandMore />}
                                    sx={{
                                        px: { xs: 1.5, sm: 2 },
                                        py: 1,
                                        bgcolor: isExpanded ? alpha(primaryColor, 0.04) : "#FFFFFF",
                                        "&:hover": { bgcolor: alpha(primaryColor, 0.06) },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            width: "100%",
                                            minWidth: 0,
                                            pr: 1,
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 1.5 }, flex: 1, minWidth: 0, mr: { xs: 1, sm: 2 } }}>
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    fontWeight: 700,
                                                    bgcolor: alpha(primaryColor, 0.12),
                                                    color: primaryColor,
                                                    px: 1,
                                                    py: 0.25,
                                                    borderRadius: 1,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                #{topicIdx + 1}
                                            </Typography>
                                            <TextField
                                                size="small"
                                                variant="standard"
                                                fullWidth
                                                placeholder="Topic Title (e.g. 1. Information We Collect)"
                                                value={topic.title || ""}
                                                onChange={(e) =>
                                                    handleTopicChange(topic.id, "title", e.target.value)
                                                }
                                                InputProps={{
                                                    disableUnderline: !isExpanded,
                                                    sx: {
                                                        fontWeight: 600,
                                                        fontSize: "0.95rem",
                                                        color: "#1E293B",
                                                    },
                                                }}
                                            />
                                        </Box>

                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: "#94A3B8",
                                                    mr: 1,
                                                    display: { xs: "none", sm: "block" },
                                                }}
                                            >
                                                {subtopics.length} {subtopics.length === 1 ? "subtopic" : "subtopics"}
                                            </Typography>
                                            <Tooltip title="Delete Topic">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleRemoveTopic(topic.id)}
                                                    sx={{ "&:hover": { bgcolor: alpha("#EF4444", 0.1) } }}
                                                >
                                                    <Delete fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Box>
                                </AccordionSummary>

                                <AccordionDetails sx={{ p: { xs: 1.5, sm: 2.5 }, bgcolor: "#FAFAFA", borderTop: "1px solid #F1F5F9" }}>
                                    {/* Topic Description */}
                                    <Box sx={{ mb: 2.5 }}>
                                        <Typography variant="caption" sx={{ fontWeight: 600, color: "#475569", mb: 0.5, display: "block" }}>
                                            Topic Overview / Description
                                        </Typography>
                                        <TextField
                                            fullWidth
                                            multiline
                                            minRows={2}
                                            placeholder="Enter introductory text or the complete terms for this topic..."
                                            value={topic.description || ""}
                                            onChange={(e) =>
                                                handleTopicChange(topic.id, "description", e.target.value)
                                            }
                                            sx={{
                                                bgcolor: "#FFFFFF",
                                                borderRadius: 1.5,
                                                "& .MuiOutlinedInput-root": {
                                                    borderRadius: 1.5,
                                                    fontSize: "0.9rem",
                                                },
                                            }}
                                        />
                                    </Box>

                                    {/* Subtopics Section */}
                                    <Divider sx={{ my: 2 }} />

                                    <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 1, mb: 1.5 }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
                                            Subtopics & Specific Clauses ({subtopics.length})
                                        </Typography>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            startIcon={<Add />}
                                            onClick={() => handleAddSubtopic(topic.id)}
                                            sx={{
                                                borderRadius: 1.5,
                                                textTransform: "none",
                                                borderColor: alpha(primaryColor, 0.4),
                                                color: primaryColor,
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
                                        <Box
                                            sx={{
                                                p: 2,
                                                textAlign: "center",
                                                bgcolor: "#FFFFFF",
                                                border: "1px dashed #CBD5E1",
                                                borderRadius: 2,
                                            }}
                                        >
                                            <Typography variant="caption" sx={{ color: "#94A3B8" }}>
                                                No subtopics added yet for this topic. Click &ldquo;Add Subtopic&rdquo; if you wish to break this topic down into smaller clauses (e.g. 1.1 Personal Data, 1.2 Cookies).
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                                            {subtopics.map((sub, subIdx) => (
                                                <Card
                                                    key={sub.id}
                                                    elevation={0}
                                                    sx={{
                                                        p: 1.5,
                                                        bgcolor: "#FFFFFF",
                                                        border: "1px solid #E2E8F0",
                                                        borderRadius: 2,
                                                    }}
                                                >
                                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, minWidth: 0 }}>
                                                        <SubdirectoryArrowRight sx={{ color: primaryColor, fontSize: 18, flexShrink: 0 }} />
                                                        <Typography variant="caption" sx={{ color: "#94A3B8", fontWeight: 700, flexShrink: 0 }}>
                                                            {topicIdx + 1}.{subIdx + 1}
                                                        </Typography>
                                                        <TextField
                                                            size="small"
                                                            fullWidth
                                                            placeholder="Subtopic Title (e.g. 1.1 Personal Information)"
                                                            value={sub.title || ""}
                                                            onChange={(e) =>
                                                                handleSubtopicChange(topic.id, sub.id, "title", e.target.value)
                                                            }
                                                            sx={{
                                                                minWidth: 0,
                                                                "& .MuiOutlinedInput-root": {
                                                                    borderRadius: 1,
                                                                    fontSize: "0.85rem",
                                                                    fontWeight: 600,
                                                                },
                                                            }}
                                                        />
                                                        <Tooltip title="Delete Subtopic">
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() => handleRemoveSubtopic(topic.id, sub.id)}
                                                            >
                                                                <Delete fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Box>

                                                    <TextField
                                                        fullWidth
                                                        multiline
                                                        minRows={2}
                                                        placeholder="Subtopic clause text and specific guidelines..."
                                                        value={sub.description || ""}
                                                        onChange={(e) =>
                                                            handleSubtopicChange(topic.id, sub.id, "description", e.target.value)
                                                        }
                                                        sx={{
                                                            mt: 0.5,
                                                            "& .MuiOutlinedInput-root": {
                                                                borderRadius: 1,
                                                                fontSize: "0.85rem",
                                                                bgcolor: "#FAFAFA",
                                                            },
                                                        }}
                                                    />
                                                </Card>
                                            ))}
                                        </Box>
                                    )}
                                </AccordionDetails>
                            </Accordion>
                        );
                    })}
                </Box>
            )}
        </Box>
    );
};

PrivacyPolicySectionManager.propTypes = {
    topics: PropTypes.arrayOf(topicShape),
    handleAddTopic: PropTypes.func.isRequired,
    handleTopicChange: PropTypes.func.isRequired,
    handleRemoveTopic: PropTypes.func.isRequired,
    handleAddSubtopic: PropTypes.func.isRequired,
    handleSubtopicChange: PropTypes.func.isRequired,
    handleRemoveSubtopic: PropTypes.func.isRequired,
    selectedColorPalette: PropTypes.object,
};

export default PrivacyPolicySectionManager;

