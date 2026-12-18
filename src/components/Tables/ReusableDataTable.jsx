import { Box, Paper, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, useTheme } from "@mui/material";
import PropTypes from "prop-types";

/**
 * Theme-aware table with caller-defined columns and cell renderers.
 * A column may provide render(value, row); otherwise the value is rendered as text.
 */
export default function ReusableDataTable({ columns, rows, getRowId, emptyMessage = "No records found", loading = false, error = "", loadingRows = 3 }) {
    const theme = useTheme();

    return (
        <TableContainer
            component={Paper}
            variant="outlined"
            sx={{
                borderColor: "divider",
                borderRadius: 2.5,
                bgcolor: "background.paper",
                boxShadow: theme.shadows[1],
                overflowX: "auto",
            }}
        >
            <Table sx={{ minWidth: 900 }}>
                <TableHead>
                    <TableRow sx={{ bgcolor: "action.hover" }}>
                        {columns.map((column) => (
                            <TableCell
                                key={column.id}
                                align={column.align || "left"}
                                sx={{
                                    color: "text.primary",
                                    fontWeight: 700,
                                    whiteSpace: "nowrap",
                                    borderBottomColor: "divider",
                                    py: 2,
                                    ...column.headerSx,
                                }}
                            >
                                {column.label}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {loading ? Array.from({ length: loadingRows }, (_, rowIndex) => (
                        <TableRow key={`loading-${rowIndex}`} aria-hidden="true">
                            {columns.map((column) => (
                                <TableCell key={column.id} align={column.align || "left"} sx={{ borderBottomColor: "divider", py: 1.75 }}>
                                    <Skeleton variant="text" width={column.id === "actions" ? 32 : "75%"} />
                                </TableCell>
                            ))}
                        </TableRow>
                    )) : error ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} align="center" role="alert" sx={{ color: "error.main", py: 5 }}>
                                <Box component="span">{error}</Box>
                            </TableCell>
                        </TableRow>
                    ) : rows.length ? rows.map((row, index) => (
                        <TableRow
                            key={getRowId ? getRowId(row) : row.id ?? index}
                            hover
                            sx={{
                                "&:last-child td": { borderBottom: 0 },
                                "& td": { borderBottomColor: "divider", py: 1.75 },
                            }}
                        >
                            {columns.map((column) => {
                                const value = column.field ? column.field.split(".").reduce((item, key) => item?.[key], row) : undefined;
                                return (
                                    <TableCell key={column.id} align={column.align || "left"} sx={{ color: "text.primary", ...column.cellSx }}>
                                        {column.render ? column.render(value, row) : value ?? "—"}
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} align="center" sx={{ color: "text.secondary", py: 5 }}>
                                <Box component="span">{emptyMessage}</Box>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

ReusableDataTable.propTypes = {
    columns: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        label: PropTypes.node,
        field: PropTypes.string,
        align: PropTypes.oneOf(["left", "center", "right", "justify"]),
        render: PropTypes.func,
    })).isRequired,
    rows: PropTypes.arrayOf(PropTypes.object).isRequired,
    getRowId: PropTypes.func,
    emptyMessage: PropTypes.node,
    loading: PropTypes.bool,
    error: PropTypes.node,
    loadingRows: PropTypes.number,
};
