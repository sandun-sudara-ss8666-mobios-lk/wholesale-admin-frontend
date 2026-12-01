import {
    alpha,
    Autocomplete,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Collapse,
    Divider,
    FormControl,
    Grid,
    IconButton,
    InputAdornment,
    MenuItem,
    Pagination,
    Paper,
    Popover,
    Select,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import HourglassEmptyOutlinedIcon from "@mui/icons-material/HourglassEmptyOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import ReportService from "../../../service/ReportService.js";
import { useVendorId } from "../../../hooks/useUserData.js";
import { showAlterToast } from "../../../utils/swalHelper.js";
import dayjs from 'dayjs';

const STATUS_OPTIONS = [
    { id: "0", label: "All Statuses", type: "ALL" },
    { id: "1", label: "Pending", type: "PENDING" },
    { id: "2", label: "Confirmed", type: "CONFIRMED" },
    { id: "3", label: "Packaging", type: "PACKAGING" },
    { id: "4", label: "Out Of Delivery", type: "OUT_OF_DELIVERY" },
    { id: "5", label: "Delivered", type: "DELIVERED" },
    { id: "6", label: "Completed", type: "COMPLETED" },
    { id: "7", label: "Cancelled", type: "CANCELED" },
    { id: "8", label: "Failed To Deliver", type: "FAILED_TO_DELIVER" },
    { id: "9", label: "Returned", type: "RETURNED" },
];

/**
 * Normalizes order products array to handle both modern array payloads and legacy flat properties.
 */
const getNormalizedProducts = (order) => {
    if (Array.isArray(order?.products) && order.products.length > 0) {
        return order.products;
    }
    if (order?.product_name) {
        return [{
            product_name: order.product_name,
            variant: order.variant || 'Default',
            quantity: order.quantity || order.total_quantity || 1,
            delivery_date: order.delivery_date || order.expected_delivery || 'N/A'
        }];
    }
    return [];
};

/**
 * Returns formatted status chip with cohesive design system colors.
 */
const getStatusChip = (status) => {
    const norm = (status || "").toUpperCase();
    switch (norm) {
        case 'DELIVERED':
        case 'COMPLETED':
            return (
                <Chip
                    label={norm.replace(/_/g, ' ')}
                    size="small"
                    sx={{
                        bgcolor: '#ecfdf5',
                        color: '#059669',
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        border: '1px solid #a7f3d0',
                    }}
                />
            );
        case 'CONFIRMED':
        case 'PACKAGING':
        case 'OUT_OF_DELIVERY':
            return (
                <Chip
                    label={norm.replace(/_/g, ' ')}
                    size="small"
                    sx={{
                        bgcolor: '#eff6ff',
                        color: '#2563eb',
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        border: '1px solid #bfdbfe',
                    }}
                />
            );
        case 'PENDING':
            return (
                <Chip
                    label="Pending"
                    size="small"
                    sx={{
                        bgcolor: '#fff7ed',
                        color: '#ea580c',
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        border: '1px solid #fed7aa',
                    }}
                />
            );
        case 'CANCELED':
        case 'FAILED_TO_DELIVER':
            return (
                <Chip
                    label={norm.replace(/_/g, ' ')}
                    size="small"
                    sx={{
                        bgcolor: '#fef2f2',
                        color: '#dc2626',
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        border: '1px solid #fecaca',
                    }}
                />
            );
        case 'RETURNED':
            return (
                <Chip
                    label="Returned"
                    size="small"
                    sx={{
                        bgcolor: '#faf5ff',
                        color: '#7c3aed',
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        border: '1px solid #e9d5ff',
                    }}
                />
            );
        default:
            return (
                <Chip
                    label={status ? status.replace(/_/g, ' ') : 'N/A'}
                    size="small"
                    sx={{
                        bgcolor: '#f1f5f9',
                        color: '#475569',
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        border: '1px solid #cbd5e1',
                    }}
                />
            );
    }
};

/**
 * Component for rendering the Products column cell with clean title and dropdown popover.
 * Redundant quantities are removed since 'Total Qty' has its own dedicated column.
 */
const ProductCellDropdown = ({ products, onExpandRow, isRowExpanded }) => {
    const [anchorEl, setAnchorEl] = useState(null);

    const handleOpenPopover = (e) => {
        e.stopPropagation();
        setAnchorEl(e.currentTarget);
    };

    const handleClosePopover = (e) => {
        e?.stopPropagation?.();
        setAnchorEl(null);
    };

    const isOpen = Boolean(anchorEl);

    if (!products || products.length === 0) {
        return <Typography variant="body2" color="text.secondary">-</Typography>;
    }

    const firstProduct = products[0];
    const hasMultiple = products.length > 1;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, maxWidth: 280 }}>
            {/* Primary Product Name */}
            <Tooltip title={firstProduct.product_name || 'Product'} arrow placement="top">
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: 600,
                        color: '#1e293b',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: hasMultiple ? 160 : 220,
                        fontSize: '0.84rem',
                    }}
                >
                    {firstProduct.product_name}
                </Typography>
            </Tooltip>

            {firstProduct.variant && firstProduct.variant !== 'Default' && (
                <Chip
                    label={firstProduct.variant}
                    size="small"
                    sx={{
                        height: 18,
                        fontSize: '0.66rem',
                        bgcolor: '#f1f5f9',
                        color: '#475569',
                        fontWeight: 500,
                    }}
                />
            )}

            {/* Multiple Products Dropdown Trigger */}
            {hasMultiple && (
                <>
                    <Chip
                        onClick={handleOpenPopover}
                        label={`+${products.length - 1} more ▾`}
                        size="small"
                        clickable
                        sx={{
                            height: 20,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            bgcolor: '#eff6ff',
                            color: '#2563eb',
                            border: '1px solid #bfdbfe',
                            cursor: 'pointer',
                            '&:hover': {
                                bgcolor: '#dbeafe',
                            },
                        }}
                    />

                    {/* Popover Dropdown displaying item-by-item breakdown */}
                    <Popover
                        open={isOpen}
                        anchorEl={anchorEl}
                        onClose={handleClosePopover}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'left',
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'left',
                        }}
                        PaperProps={{
                            sx: {
                                p: 2,
                                width: 340,
                                maxHeight: 380,
                                borderRadius: 2.5,
                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                                border: '1px solid #e2e8f0',
                            },
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1, mb: 1.5, borderBottom: '1px solid #f1f5f9' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                <Inventory2OutlinedIcon sx={{ fontSize: 18, color: '#2563eb' }} />
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1e293b' }}>
                                    Order Items ({products.length})
                                </Typography>
                            </Box>
                        </Box>

                        <Stack spacing={1} sx={{ my: 0.5, maxHeight: 230, overflowY: 'auto', pr: 0.5 }}>
                            {products.map((p, idx) => (
                                <Box
                                    key={idx}
                                    sx={{
                                        p: 1.2,
                                        borderRadius: 1.5,
                                        bgcolor: '#f8fafc',
                                        border: '1px solid #e2e8f0',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 0.5,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b', fontSize: '0.82rem' }}>
                                            {p.product_name}
                                        </Typography>
                                        <Chip
                                            label={`Qty: ${p.quantity}`}
                                            size="small"
                                            sx={{
                                                height: 20,
                                                fontSize: '0.7rem',
                                                fontWeight: 700,
                                                bgcolor: '#ecfdf5',
                                                color: '#059669',
                                                border: '1px solid #a7f3d0',
                                            }}
                                        />
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.2 }}>
                                        <Typography variant="caption" sx={{ color: '#64748b' }}>
                                            Variant: <span style={{ color: '#334155', fontWeight: 500 }}>{p.variant || 'Default'}</span>
                                        </Typography>
                                        {p.delivery_date && (
                                            <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.68rem' }}>
                                                Est: {p.delivery_date}
                                            </Typography>
                                        )}
                                    </Box>
                                </Box>
                            ))}
                        </Stack>

                        <Divider sx={{ my: 1 }} />
                        <Button
                            size="small"
                            fullWidth
                            variant="text"
                            onClick={(e) => {
                                handleClosePopover(e);
                                if (!isRowExpanded && onExpandRow) {
                                    onExpandRow();
                                }
                            }}
                            sx={{
                                fontSize: '0.75rem',
                                textTransform: 'none',
                                fontWeight: 600,
                                color: '#2563eb',
                                py: 0.5,
                            }}
                        >
                            {isRowExpanded ? 'Breakdown already expanded' : 'Expand full details in table ▾'}
                        </Button>
                    </Popover>
                </>
            )}
        </Box>
    );
};

/**
 * Collapsible Master-Detail Order Row Component.
 */
const OrderRow = ({ row, idx, page, rowsPerPage }) => {
    const [open, setOpen] = useState(false);
    const products = getNormalizedProducts(row);
    const totalQty = row.total_quantity ?? products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);

    const handleCopyOrderCode = (e) => {
        e.stopPropagation();
        if (row.order_code) {
            navigator.clipboard.writeText(row.order_code);
            showAlterToast({ icon: 'success', title: 'Order ID copied!' });
        }
    };

    return (
        <>
            <TableRow
                hover
                sx={{
                    '& > *': { borderBottom: open ? 'none' : undefined },
                    bgcolor: open ? '#f8fafc' : 'inherit',
                    transition: 'background-color 0.2s',
                }}
            >
                {/* Expand / Collapse Icon */}
                <TableCell sx={{ width: 44, pr: 0 }}>
                    <Tooltip title={open ? "Collapse details" : "Expand products & details"} arrow placement="top">
                        <IconButton
                            aria-label="expand row"
                            size="small"
                            onClick={() => setOpen(!open)}
                            sx={{
                                color: open ? '#2563eb' : '#64748b',
                                bgcolor: open ? '#eff6ff' : 'transparent',
                                '&:hover': { bgcolor: open ? '#dbeafe' : '#f1f5f9' },
                                p: 0.5,
                            }}
                        >
                            {open ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                        </IconButton>
                    </Tooltip>
                </TableCell>

                {/* SL */}
                <TableCell sx={{ color: '#64748b', fontWeight: 500, fontSize: '0.85rem' }}>
                    {row.index ?? (page - 1) * rowsPerPage + idx + 1}
                </TableCell>

                {/* Order ID */}
                <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: 700,
                                color: '#1e40af',
                                fontFamily: 'monospace',
                                fontSize: '0.82rem',
                                letterSpacing: 0.2,
                            }}
                        >
                            {row.order_code || 'N/A'}
                        </Typography>
                        {row.order_code && (
                            <Tooltip title="Copy Order ID" arrow placement="top">
                                <IconButton
                                    size="small"
                                    onClick={handleCopyOrderCode}
                                    sx={{ p: 0.3, color: '#94a3b8', '&:hover': { color: '#2563eb' } }}
                                >
                                    <ContentCopyOutlinedIcon sx={{ fontSize: 13 }} />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Box>
                </TableCell>

                {/* Products Summary & Dropdown */}
                <TableCell>
                    <ProductCellDropdown
                        products={products}
                        onExpandRow={() => setOpen(true)}
                        isRowExpanded={open}
                    />
                </TableCell>

                {/* Total Quantity */}
                <TableCell align="center">
                    <Chip
                        label={totalQty}
                        size="small"
                        sx={{
                            fontWeight: 700,
                            fontSize: '0.78rem',
                            bgcolor: totalQty > 1 ? '#e0f2fe' : '#f1f5f9',
                            color: totalQty > 1 ? '#0369a1' : '#475569',
                            minWidth: 32,
                        }}
                    />
                </TableCell>

                {/* Status */}
                <TableCell align="center">
                    {getStatusChip(row.status)}
                </TableCell>

                {/* Create Date */}
                <TableCell sx={{ color: '#475569', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                    {row.created_date || '-'}
                </TableCell>

                {/* Expected Delivery */}
                <TableCell sx={{ color: '#475569', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                    {row.delivery_date || '-'}
                </TableCell>

                {/* Buyer Information */}
                <TableCell sx={{ minWidth: 150 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b', fontSize: '0.84rem' }}>
                            {row.buyer_name && row.buyer_name !== 'N/A' ? row.buyer_name : 'Guest Customer'}
                        </Typography>
                        {(row.buyer_phone && row.buyer_phone !== 'N/A') || (row.buyer_email && row.buyer_email !== 'N/A') ? (
                            <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.72rem' }}>
                                {row.buyer_phone !== 'N/A' ? row.buyer_phone : ''}
                                {row.buyer_phone !== 'N/A' && row.buyer_email !== 'N/A' ? ' • ' : ''}
                                {row.buyer_email !== 'N/A' ? row.buyer_email : ''}
                            </Typography>
                        ) : null}
                    </Box>
                </TableCell>

                {/* Shipping Address */}
                <TableCell sx={{ maxWidth: 160, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <Tooltip title={row.shipping_address || 'N/A'} arrow placement="top">
                        <Typography variant="body2" sx={{ fontSize: '0.82rem', color: '#475569' }}>
                            {row.shipping_address || 'N/A'}
                        </Typography>
                    </Tooltip>
                </TableCell>

                {/* Billing Address */}
                <TableCell sx={{ maxWidth: 160, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <Tooltip title={row.billing_address || 'N/A'} arrow placement="top">
                        <Typography variant="body2" sx={{ fontSize: '0.82rem', color: '#475569' }}>
                            {row.billing_address || 'N/A'}
                        </Typography>
                    </Tooltip>
                </TableCell>
            </TableRow>

            {/* Collapsible Sub-Row for Nested Breakdown */}
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={11}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ py: 2, px: 3, my: 1.5, bgcolor: '#ffffff', borderRadius: 2.5, border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.03)' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, pb: 1, borderBottom: '1px solid #f1f5f9' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Inventory2OutlinedIcon sx={{ color: '#2563eb', fontSize: 20 }} />
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1e293b' }}>
                                        Order Breakdown & Products ({products.length} {products.length === 1 ? 'item' : 'distinct items'}, {totalQty} total units)
                                    </Typography>
                                </Box>
                                <Chip
                                    label={`Order ID: ${row.order_code}`}
                                    size="small"
                                    sx={{ bgcolor: '#eff6ff', color: '#2563eb', fontWeight: 600, fontSize: '0.72rem' }}
                                />
                            </Box>

                            {/* Products Nested Sub-Table */}
                            <Table size="small" sx={{ mb: 1.5 }}>
                                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, color: '#475569', width: 40 }}>#</TableCell>
                                        <TableCell sx={{ fontWeight: 700, color: '#475569' }}>Product Name</TableCell>
                                        <TableCell sx={{ fontWeight: 700, color: '#475569' }}>Variant</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, color: '#475569' }}>Quantity</TableCell>
                                        <TableCell sx={{ fontWeight: 700, color: '#475569' }}>Estimated Delivery Date</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {products.map((item, pIdx) => (
                                        <TableRow key={pIdx} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                            <TableCell sx={{ color: '#64748b' }}>{pIdx + 1}</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#1e293b' }}>
                                                {item.product_name}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={item.variant || 'Default'}
                                                    size="small"
                                                    sx={{
                                                        height: 20,
                                                        fontSize: '0.7rem',
                                                        bgcolor: '#f1f5f9',
                                                        color: '#475569',
                                                        fontWeight: 500,
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={item.quantity}
                                                    size="small"
                                                    sx={{
                                                        height: 20,
                                                        fontWeight: 700,
                                                        fontSize: '0.72rem',
                                                        bgcolor: '#ecfdf5',
                                                        color: '#059669',
                                                        border: '1px solid #a7f3d0',
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ color: '#475569', fontSize: '0.8rem' }}>
                                                {item.delivery_date || row.delivery_date || 'N/A'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* Customer & Delivery Context Banner */}
                            <Grid container spacing={2} sx={{ mt: 0.5, pt: 1, borderTop: '1px dashed #e2e8f0' }}>
                                <Grid item xs={12} sm={4}>
                                    <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                                        Customer
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b', mt: 0.2 }}>
                                        {row.buyer_name || 'N/A'}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
                                        Phone: {row.buyer_phone || 'N/A'} | Email: {row.buyer_email || 'N/A'}
                                    </Typography>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                                        Shipping Address
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: '#334155', mt: 0.2 }}>
                                        {row.shipping_address || 'N/A'}
                                    </Typography>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                                        Billing Address
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: '#334155', mt: 0.2 }}>
                                        {row.billing_address || 'N/A'}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
};

const OrderReports = () => {
    const vendorId = useVendorId();
    const isAuthReady = vendorId !== null && vendorId !== undefined;
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [customerSearch, setCustomerSearch] = useState("");
    const [customerInputValue, setCustomerInputValue] = useState("All");
    const [customersLoading, setCustomersLoading] = useState(false);

    const handleStartDateChange = (newDate) => {
        setStartDate(newDate);
        if (newDate && endDate && newDate.isAfter(endDate, 'day')) {
            setEndDate(newDate);
        }
    };

    const handleEndDateChange = (newDate) => {
        setEndDate(newDate);
        if (newDate && startDate && newDate.isBefore(startDate, 'day')) {
            setStartDate(newDate);
        }
    };

    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState(STATUS_OPTIONS[0]);

    const [isFetching, setIsFetching] = useState(false);
    const [isSummaryFetching, setIsSummaryFetching] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const [orders, setOrders] = useState([]);
    const [summaryData, setSummaryData] = useState(null);

    // Client-side search and pagination
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const fetchCustomers = useCallback(async (searchTerm = "") => {
        if (!isAuthReady) return;
        setCustomersLoading(true);
        try {
            const response = await ReportService.getCustomers({
                vendor_id: vendorId,
                searchTerm: searchTerm.trim() || null,
                page: 1,
                limit: 20,
            });
            if (response && (response.status === 200 || response.status === 201)) {
                const allCustomer = { id: "All", name: "All" };
                const fetchedList = Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : [];
                const newCustomers = [allCustomer, ...fetchedList];
                setCustomers(newCustomers);
                setSelectedCustomer((current) => current || allCustomer);
            }
        } catch (e) {
            console.error("Failed to fetch customers:", e);
        } finally {
            setCustomersLoading(false);
        }
    }, [isAuthReady, vendorId]);

    const fetchReports = useCallback(async () => {
        if (!isAuthReady) return;
        try {
            setIsFetching(true);
            const response = await ReportService.getOrderReports({
                status: selectedStatus.type === "ALL" ? "" : selectedStatus.type,
                startDate: startDate && dayjs.isDayjs(startDate) && startDate.isValid()
                    ? startDate.format('YYYY-MM-DD')
                    : null,
                endDate: endDate && dayjs.isDayjs(endDate) && endDate.isValid()
                    ? endDate.format('YYYY-MM-DD')
                    : null,
                vendor_id: vendorId,
                customer_name: selectedCustomer && selectedCustomer.name !== "All" ? selectedCustomer.name : "",
            });

            if (response && (response.status === 200 || response.status === 201)) {
                const rawList = Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : [];
                setOrders(rawList);
            } else {
                setOrders([]);
            }
            setPage(1);
        } catch (e) {
            console.error("Failed to fetch order reports:", e);
            setOrders([]);
        } finally {
            setIsFetching(false);
        }
    }, [isAuthReady, selectedStatus, startDate, endDate, vendorId, selectedCustomer]);

    const fetchSummary = useCallback(async () => {
        if (!isAuthReady) return;
        setIsSummaryFetching(true);
        try {
            const response = await ReportService.getReportSummary({
                type: "ORDER_DETAILS",
                vendor_id: vendorId,
            });
            setSummaryData(response?.data || null);
        } catch (e) {
            console.error("Failed to fetch order report summary:", e);
            setSummaryData(null);
        } finally {
            setIsSummaryFetching(false);
        }
    }, [isAuthReady, vendorId]);

    const handleReset = () => {
        setStartDate(null);
        setEndDate(null);
        setSelectedStatus(STATUS_OPTIONS[0]);
        const allCustomer = customers.find(c => c.name === "All") || { id: "All", name: "All" };
        setSelectedCustomer(allCustomer);
        setCustomerSearch("");
        setCustomerInputValue("All");
        setSearchTerm("");
        setPage(1);
    };

    const handleStatusChange = (e) => {
        setSelectedStatus(e.target.value);
    };

    // Export report handler
    const handleExportCSV = async () => {
        if (isExporting) return;
        setIsExporting(true);
        try {
            const formattedStart = startDate && dayjs.isDayjs(startDate) && startDate.isValid()
                ? startDate.format('YYYY-MM-DD')
                : null;
            const formattedEnd = endDate && dayjs.isDayjs(endDate) && endDate.isValid()
                ? endDate.format('YYYY-MM-DD')
                : null;

            const response = await ReportService.generateOrderReports({
                status: selectedStatus.type === "ALL" ? "" : selectedStatus.type,
                startDate: formattedStart,
                endDate: formattedEnd,
                vendor_id: vendorId,
                customer_name: selectedCustomer && selectedCustomer.name !== "All" ? selectedCustomer.name : "",
            });

            const blobData = response?.data || response;
            if (blobData && (blobData instanceof Blob || blobData.size > 0)) {
                const blob = new Blob([blobData], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                });
                const fileName = formattedStart && formattedEnd
                    ? `Order_Details_Report_${formattedStart}_to_${formattedEnd}.xlsx`
                    : `Order_Details_Report_${dayjs().format('YYYY-MM-DD')}.xlsx`;
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.setAttribute("href", url);
                link.setAttribute("download", fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                showAlterToast({ icon: 'success', title: 'Order report downloaded successfully!' });
            } else {
                throw new Error("Invalid report file data received");
            }
        } catch (err) {
            console.error("Error generating order report export:", err);
            showAlterToast({ icon: 'error', title: 'Failed to export order report' });
        } finally {
            setIsExporting(false);
        }
    };

    // KPI values are provided by the dedicated backend summary endpoint.
    const stats = useMemo(() => {
        return {
            totalOrders: Number(summaryData?.total_orders ?? 0),
            totalUnits: Number(summaryData?.total_units ?? 0),
            pendingCount: Number(summaryData?.pending_orders ?? 0),
            deliveredCount: Number(summaryData?.delivered_completed_orders ?? 0),
        };
    }, [summaryData]);

    // Client-side Filter by Search
    const filteredOrders = useMemo(() => {
        if (!searchTerm.trim()) return orders;
        const term = searchTerm.toLowerCase();
        return orders.filter((o) => {
            const codeMatch = o.order_code?.toLowerCase().includes(term);
            const buyerMatch = o.buyer_name?.toLowerCase().includes(term);
            const prods = getNormalizedProducts(o);
            const prodMatch = prods.some((p) => p.product_name?.toLowerCase().includes(term));
            return codeMatch || buyerMatch || prodMatch;
        });
    }, [orders, searchTerm]);

    // Paginated subset
    const paginatedOrders = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredOrders.slice(start, start + rowsPerPage);
    }, [filteredOrders, page, rowsPerPage]);

    const customerSearchRequestKey = useRef(null);
    useEffect(() => {
        if (!isAuthReady) return undefined;
        const requestKey = `${vendorId || "ADMIN"}:${customerSearch.trim()}`;
        if (customerSearchRequestKey.current === requestKey) return undefined;

        const timeoutId = setTimeout(() => {
            customerSearchRequestKey.current = requestKey;
            fetchCustomers(customerSearch);
        }, customerSearch ? 400 : 0);

        return () => clearTimeout(timeoutId);
    }, [isAuthReady, vendorId, customerSearch, fetchCustomers]);

    const initialDataRequestKey = useRef(null);
    useEffect(() => {
        if (!isAuthReady) return;
        const requestKey = String(vendorId || "ADMIN");
        if (initialDataRequestKey.current === requestKey) return;
        initialDataRequestKey.current = requestKey;
        fetchSummary();
        fetchReports();
    }, [isAuthReady, vendorId, fetchSummary, fetchReports]);

    return (
        <Box sx={{ bgcolor: "#f8fafc", minHeight: "100vh", p: { xs: 2, sm: 3 } }}>
            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 2,
                    mb: 3,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            borderRadius: "12px",
                            bgcolor: (t) => alpha(t.palette.primary.main, 0.1),
                            color: "primary.main",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <ShoppingBagOutlinedIcon sx={{ fontSize: 26 }} />
                    </Box>
                    <Box>
                        <Typography variant="h5" fontWeight={700} sx={{ color: "#1e293b", lineHeight: 1.2 }}>
                            Order Details Report
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#64748b" }}>
                            Track, filter, and inspect detailed multi-item orders without duplicate records
                        </Typography>
                    </Box>
                </Box>

                <Button
                    variant="outlined"
                    startIcon={isExporting ? <CircularProgress size={16} color="inherit" /> : <FileDownloadOutlinedIcon />}
                    onClick={handleExportCSV}
                    disabled={isFetching || isExporting}
                    sx={{
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 600,
                        height: 40,
                        borderColor: "#cbd5e1",
                        color: "#334155",
                        "&:hover": { borderColor: "#94a3b8", bgcolor: "#f1f5f9" },
                    }}
                >
                    {isExporting ? "Exporting..." : "Export Report"}
                </Button>
            </Box>

            {/* Metric KPI Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <Card
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 44,
                                height: 44,
                                borderRadius: "10px",
                                bgcolor: "#eff6ff",
                                color: "#2563eb",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <ShoppingBagOutlinedIcon sx={{ fontSize: 24 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Total Orders
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b" }}>
                                {isSummaryFetching ? <Skeleton width={50} /> : stats.totalOrders}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 44,
                                height: 44,
                                borderRadius: "10px",
                                bgcolor: "#f5f3ff",
                                color: "#7c3aed",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Inventory2OutlinedIcon sx={{ fontSize: 24 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Total Units / Products
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b" }}>
                                {isSummaryFetching ? <Skeleton width={50} /> : stats.totalUnits}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 44,
                                height: 44,
                                borderRadius: "10px",
                                bgcolor: "#fff7ed",
                                color: "#ea580c",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <HourglassEmptyOutlinedIcon sx={{ fontSize: 24 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Pending Orders
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#ea580c" }}>
                                {isSummaryFetching ? <Skeleton width={50} /> : stats.pendingCount}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 2.5,
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 44,
                                height: 44,
                                borderRadius: "10px",
                                bgcolor: "#ecfdf5",
                                color: "#059669",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <CheckCircleOutlineIcon sx={{ fontSize: 24 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Delivered / Completed
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#059669" }}>
                                {isSummaryFetching ? <Skeleton width={50} /> : stats.deliveredCount}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>
            </Grid>

            {/* Filter Section */}
            <Paper
                elevation={0}
                sx={{
                    p: 2.5,
                    mb: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                }}
            >
                <Grid container spacing={2} alignItems="center">
                    {/* Start Date */}
                    <Grid item xs={12} sm={6} md={3} lg={2.5}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.8, color: "#334155" }}>
                            Start Date
                        </Typography>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                value={startDate}
                                onChange={handleStartDateChange}
                                slotProps={{
                                    field: { clearable: true },
                                    textField: {
                                        size: "small",
                                        fullWidth: true,
                                        placeholder: "All Time",
                                        InputProps: { sx: { height: 40, borderRadius: 1.5 } },
                                    },
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>

                    {/* End Date */}
                    <Grid item xs={12} sm={6} md={3} lg={2.5}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.8, color: "#334155" }}>
                            End Date
                        </Typography>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                value={endDate}
                                onChange={handleEndDateChange}
                                minDate={startDate || undefined}
                                slotProps={{
                                    field: { clearable: true },
                                    textField: {
                                        size: "small",
                                        fullWidth: true,
                                        placeholder: "All Time",
                                        InputProps: { sx: { height: 40, borderRadius: 1.5 } },
                                    },
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>

                    {/* Order Status */}
                    <Grid item xs={12} sm={6} md={3} lg={2.5}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.8, color: "#334155" }}>
                            Order Status
                        </Typography>
                        <FormControl fullWidth size="small">
                            <Select
                                value={selectedStatus}
                                onChange={handleStatusChange}
                                sx={{
                                    borderRadius: 1.5,
                                    height: 40,
                                    '.MuiSelect-select': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        py: 0,
                                    },
                                }}
                            >
                                {STATUS_OPTIONS.map((item) => (
                                    <MenuItem key={item.id} value={item} sx={{ height: 40, minHeight: 40 }}>
                                        {item.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Customer Name */}
                    <Grid item xs={12} sm={6} md={3} lg={2.5}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.8, color: "#334155" }}>
                            Customer Name
                        </Typography>
                        <Autocomplete
                            value={selectedCustomer || { id: "All", name: "All" }}
                            inputValue={customerInputValue}
                            options={customers}
                            loading={customersLoading}
                            filterOptions={(options) => options}
                            getOptionLabel={(option) => option?.name || ""}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            onChange={(_, customer) => {
                                const nextCustomer = customer || { id: "All", name: "All" };
                                setSelectedCustomer(nextCustomer);
                                setCustomerInputValue(customer?.name || "");
                            }}
                            onInputChange={(_, value, reason) => {
                                if (reason === "input" || reason === "clear") {
                                    setCustomerInputValue(value);
                                    setCustomerSearch(value);
                                }
                            }}
                            renderInput={(params) => (
                                <TextField {...params} size="small" placeholder="Search customers..." />
                            )}
                        />
                    </Grid>

                    {/* Action Buttons */}
                    <Grid item xs={12} lg={2} sx={{ mt: { xs: 1, lg: 3 } }}>
                        <Stack direction="row" spacing={1}>
                            <Button
                                fullWidth
                                variant="outlined"
                                onClick={handleReset}
                                sx={{
                                    height: 40,
                                    borderRadius: 1.5,
                                    textTransform: "none",
                                    color: "#64748b",
                                    borderColor: "#cbd5e1",
                                    "&:hover": { borderColor: "#94a3b8", bgcolor: "#f8fafc" },
                                }}
                            >
                                Reset
                            </Button>
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={fetchReports}
                                disabled={isFetching}
                                sx={{
                                    height: 40,
                                    borderRadius: 1.5,
                                    textTransform: "none",
                                    fontWeight: 600,
                                }}
                            >
                                Filter
                            </Button>
                        </Stack>
                    </Grid>
                </Grid>
            </Paper>

            {/* Orders Table Container */}
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                    overflow: "hidden",
                }}
            >
                {/* Search Bar & Table Header controls */}
                <Box
                    sx={{
                        p: 2,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 2,
                        borderBottom: "1px solid #f1f5f9",
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography variant="subtitle1" fontWeight={700} sx={{ color: "#1e293b" }}>
                            Order Details
                        </Typography>
                        <Chip
                            label={`${filteredOrders.length} records`}
                            size="small"
                            sx={{ height: 22, fontWeight: 600, fontSize: "0.72rem", bgcolor: "#eff6ff", color: "#2563eb" }}
                        />
                    </Box>

                    <TextField
                        size="small"
                        placeholder="Search Order ID, Customer, or Product..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setPage(1);
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchOutlinedIcon sx={{ color: "#94a3b8", fontSize: 20 }} />
                                </InputAdornment>
                            ),
                            sx: { height: 38, borderRadius: 2, width: { xs: "100%", sm: 300 } },
                        }}
                    />
                </Box>

                <TableContainer sx={{ overflowX: "auto" }}>
                    <Table sx={{ minWidth: 950 }}>
                        <TableHead sx={{ bgcolor: "#f8fafc" }}>
                            <TableRow>
                                <TableCell sx={{ width: 44, pr: 0 }} />
                                <TableCell sx={{ fontWeight: 700, color: "#475569", width: 50 }}>SL</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Order ID</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "#475569", minWidth: 220 }}>Products</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569", width: 90 }}>Total Qty</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569", width: 120 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "#475569", whiteSpace: "nowrap" }}>Created Date</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "#475569", whiteSpace: "nowrap" }}>Expected Delivery</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Buyer Info</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Shipping Address</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Billing Address</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isFetching ? (
                                Array.from({ length: 5 }).map((_, rIdx) => (
                                    <TableRow key={rIdx}>
                                        <TableCell sx={{ width: 44, pr: 0 }}>
                                            <Skeleton variant="circular" width={24} height={24} />
                                        </TableCell>
                                        <TableCell><Skeleton width={20} /></TableCell>
                                        <TableCell><Skeleton width={110} /></TableCell>
                                        <TableCell><Skeleton width={180} /></TableCell>
                                        <TableCell align="center"><Skeleton width={30} sx={{ mx: "auto" }} /></TableCell>
                                        <TableCell align="center"><Skeleton width={80} sx={{ mx: "auto" }} /></TableCell>
                                        <TableCell><Skeleton width={100} /></TableCell>
                                        <TableCell><Skeleton width={100} /></TableCell>
                                        <TableCell><Skeleton width={120} /></TableCell>
                                        <TableCell><Skeleton width={120} /></TableCell>
                                        <TableCell><Skeleton width={120} /></TableCell>
                                    </TableRow>
                                ))
                            ) : filteredOrders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={11} sx={{ py: 8, textAlign: "center" }}>
                                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                                            <ShoppingBagOutlinedIcon sx={{ fontSize: 48, color: "#cbd5e1" }} />
                                            <Typography variant="h6" fontWeight={600} color="text.secondary">
                                                No Orders Found
                                            </Typography>
                                            <Typography variant="body2" color="text.disabled">
                                                Try adjusting your date range, status, or search query
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedOrders.map((row, idx) => (
                                    <OrderRow
                                        key={row.order_code || idx}
                                        row={row}
                                        idx={idx}
                                        page={page}
                                        rowsPerPage={rowsPerPage}
                                    />
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Table Footer & Pagination */}
                <Box
                    sx={{
                        p: 2,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 2,
                        borderTop: "1px solid #f1f5f9",
                    }}
                >
                    <Typography variant="body2" color="text.secondary">
                        Showing {filteredOrders.length === 0 ? 0 : (page - 1) * rowsPerPage + 1} to{" "}
                        {Math.min(page * rowsPerPage, filteredOrders.length)} of {filteredOrders.length} orders
                    </Typography>

                    <Stack direction="row" spacing={2} alignItems="center">
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                                Rows per page:
                            </Typography>
                            <Select
                                size="small"
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                sx={{ height: 32, fontSize: "0.85rem", borderRadius: 1.5 }}
                            >
                                <MenuItem value={5}>5</MenuItem>
                                <MenuItem value={10}>10</MenuItem>
                                <MenuItem value={25}>25</MenuItem>
                                <MenuItem value={50}>50</MenuItem>
                            </Select>
                        </Box>

                        <Pagination
                            count={Math.ceil(filteredOrders.length / rowsPerPage) || 1}
                            page={page}
                            onChange={(e, p) => setPage(p)}
                            color="primary"
                            shape="rounded"
                            size="small"
                        />
                    </Stack>
                </Box>
            </Paper>
        </Box>
    );
};

export default OrderReports;
