import PropTypes from "prop-types";
import {
    Box,
    CircularProgress,
    IconButton,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
    Chip,
    useTheme,
} from "@mui/material";
import {
    Edit as EditIcon,
    Delete as DeleteIcon,
    BackupTableOutlined as BackupTableIcon,
} from "@mui/icons-material";
import dayjs from "dayjs";
import NoData from "../../../../assets/images/nodata.png";
import TemplateService from "../../../../service/TemplateService";

const HEADER_CELL_STYLE = {
    backgroundColor: "#F8FAFC",
    fontWeight: 700,
    color: "#475569",
    fontSize: "0.82rem",
    py: 1.75,
};

export default function TemplateTable({
                                          templates,
                                          loading,
                                          page = 1,
                                          limit = 10,
                                          onEdit,
                                          onDelete,
                                          onStatusToggle,
                                      }) {
    const theme = useTheme();

    return (
        <Box
            sx={{
                backgroundColor: "white",
                boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
                borderRadius: "16px",
                overflow: "hidden",
                border: "1px solid #E2E8F0",
            }}
        >
            <TableContainer sx={{maxHeight: 680, overflowX: "auto"}}>
                <Table stickyHeader sx={{minWidth: 860}}>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ ...HEADER_CELL_STYLE, width: 60 }}>
                                SL
                            </TableCell>
                            <TableCell sx={{ ...HEADER_CELL_STYLE, width: 100 }}>
                                Preview
                            </TableCell>
                            <TableCell align="center" sx={{ ...HEADER_CELL_STYLE, width: 140 }}>
                                Template Code
                            </TableCell>
                            <TableCell sx={HEADER_CELL_STYLE}>
                                Template Name
                            </TableCell>
                            <TableCell sx={HEADER_CELL_STYLE}>
                                Description
                            </TableCell>
                            <TableCell align="center" sx={{ ...HEADER_CELL_STYLE, width: 110 }}>
                                Status
                            </TableCell>
                            <TableCell sx={{ ...HEADER_CELL_STYLE, width: 160 }}>
                                Created At
                            </TableCell>
                            <TableCell align="center" sx={{ ...HEADER_CELL_STYLE, width: 140 }}>
                                Action
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={8} sx={{textAlign: "center", py: 8}}>
                                    <CircularProgress size={36}/>
                                    <Typography variant="body2" sx={{color: "#64748B", mt: 1.5}}>
                                        Loading templates...
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : templates.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} sx={{textAlign: "center", py: 8}}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <img
                                            src={NoData}
                                            alt="No Data"
                                            style={{width: "130px", marginBottom: "12px", opacity: 0.85}}
                                        />
                                        <Typography variant="h6" sx={{fontWeight: 600, color: "#334155"}}>
                                            No Templates Found
                                        </Typography>
                                        <Typography variant="body2" sx={{color: "#94A3B8", mt: 0.5}}>
                                            No templates match your current filter criteria or none have been created
                                            yet.
                                        </Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ) : (
                            templates.map((template, index) => {
                                const serialNumber = (page - 1) * limit + index + 1;
                                const imageUrl = template.image
                                    ? TemplateService.getTemplateImageUrl(template.image)
                                    : "";

                                return (
                                    <TableRow
                                        key={template.id}
                                        hover
                                        sx={{
                                            "&:last-child td, &:last-child th": {border: 0},
                                            transition: "background-color 0.2s ease",
                                        }}
                                    >
                                        {/* SL */}
                                        <TableCell
                                            sx={{
                                                fontSize: "0.85rem",
                                                color: "#64748B",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {serialNumber}
                                        </TableCell>

                                        {/* Image Preview Thumbnail */}
                                        <TableCell>
                                            <Box
                                                sx={{
                                                    width: 60,
                                                    height: 44,
                                                    borderRadius: "8px",
                                                    overflow: "hidden",
                                                    border: "1px solid #E2E8F0",
                                                    backgroundColor: "#F1F5F9",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                {imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={template.name}
                                                        style={{
                                                            width: "100%",
                                                            height: "100%",
                                                            objectFit: "cover",
                                                        }}
                                                        onError={(e) => {
                                                            e.target.style.display = "none";
                                                        }}
                                                    />
                                                ) : (
                                                    <BackupTableIcon sx={{fontSize: 22, color: "#94A3B8"}}/>
                                                )}
                                            </Box>
                                        </TableCell>
                                        {/* ID */}
                                        <TableCell
                                            align={"center"}
                                        >

                                            <Chip
                                                label={template.template_code ?? template.template_id ?? "-"}
                                                size="small"
                                                sx={{
                                                    height: 20,
                                                    width: "fit-content",
                                                    fontSize: "0.7rem",
                                                    fontWeight: 700,
                                                    bgcolor: "#E0F2FE",
                                                    color: "#0284C7",
                                                    fontFamily: "monospace",
                                                }}
                                            />


                                        </TableCell>
                                        {/* Name */}
                                        <TableCell>
                                            <Box sx={{display: "flex", flexDirection: "column", gap: 0.5}}>
                                                <Box sx={{display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap"}}>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            fontWeight: 700,
                                                            color: "#1E293B",
                                                            fontSize: "0.88rem",
                                                        }}
                                                    >
                                                        {template.name}
                                                    </Typography>
                                                    {template.version && (
                                                        <Chip
                                                            label={`v${template.version}`}
                                                            size="small"
                                                            sx={{
                                                                height: 18,
                                                                fontSize: "0.68rem",
                                                                fontWeight: 600,
                                                                bgcolor: "#F1F5F9",
                                                                color: "#64748B",
                                                            }}
                                                        />
                                                    )}
                                                </Box>
                                            </Box>
                                        </TableCell>


                                        {/* Description */}
                                        <TableCell sx={{maxWidth: 300}}>
                                            <Tooltip title={template.description || "No description"} arrow>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        color: template.description ? "#64748B" : "#94A3B8",
                                                        fontSize: "0.82rem",
                                                        display: "-webkit-box",
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient: "vertical",
                                                        overflow: "hidden",
                                                        fontStyle: template.description ? "normal" : "italic",
                                                    }}
                                                >
                                                    {template.description || "No description provided"}
                                                </Typography>
                                            </Tooltip>
                                        </TableCell>

                                        {/* Status Toggle Switch */}
                                        <TableCell align="center">
                                            <Tooltip
                                                title={
                                                    template.isActive
                                                        ? "Active: Click to deactivate"
                                                        : "Inactive: Click to activate"
                                                }
                                            >
                                                <Switch
                                                    checked={Boolean(template.isActive)}
                                                    onChange={() => onStatusToggle && onStatusToggle(template)}
                                                    color="primary"
                                                />
                                            </Tooltip>
                                        </TableCell>

                                        {/* Created Date */}
                                        <TableCell sx={{fontSize: "0.82rem", color: "#64748B"}}>
                                            {template.created_datetime
                                                ? dayjs(template.created_datetime).format("YYYY-MM-DD HH:mm")
                                                : "—"}
                                        </TableCell>

                                        {/* Actions */}
                                        <TableCell align="center">
                                            <Box sx={{display: "flex", justifyContent: "center", gap: 0.5}}>
                                                {/* Edit Button */}
                                                <Tooltip title="Edit Template">
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => onEdit && onEdit(template)}
                                                        sx={{
                                                            width: { xs: 36, sm: 32 },
                                                            height: { xs: 36, sm: 32 },
                                                            backgroundColor: "#F0FDFA",
                                                            color: "#0D9488",
                                                            "&:hover": {
                                                                backgroundColor: "#CCFBF1",
                                                            },
                                                        }}
                                                    >
                                                        <EditIcon fontSize="small"/>
                                                    </IconButton>
                                                </Tooltip>

                                                {/* Delete Button */}
                                                <Tooltip title="Delete Template">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => onDelete && onDelete(template)}
                                                        sx={{
                                                            width: { xs: 36, sm: 32 },
                                                            height: { xs: 36, sm: 32 },
                                                            backgroundColor: "#FEF2F2",
                                                            color: "#EF4444",
                                                            "&:hover": {
                                                                backgroundColor: "#FEE2E2",
                                                            },
                                                        }}
                                                    >
                                                        <DeleteIcon fontSize="small"/>
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

TemplateTable.propTypes = {
    templates: PropTypes.arrayOf(PropTypes.object).isRequired,
    loading: PropTypes.bool.isRequired,
    page: PropTypes.number,
    limit: PropTypes.number,
    onEdit: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    onStatusToggle: PropTypes.func.isRequired,
};
