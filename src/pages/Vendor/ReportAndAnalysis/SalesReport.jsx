import {
    alpha,
    Autocomplete,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    FormControl,
    Grid,
    InputAdornment,
    MenuItem,
    Pagination,
    Paper,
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
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import MonetizationOnOutlinedIcon from "@mui/icons-material/MonetizationOnOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import ReportService from "../../../service/ReportService.js";
import { useVendorId } from "../../../hooks/useUserData.js";
import { showAlterToast } from "../../../utils/swalHelper.js";

const ORDER_STATUS_OPTIONS = [
    { id: "ALL", label: "All Statuses", value: "ALL" },
    { id: "COMPLETED", label: "Completed", value: "COMPLETED" },
    { id: "CONFIRMED", label: "Confirmed", value: "CONFIRMED" },
    { id: "PACKAGING", label: "Packaging", value: "PACKAGING" },
    { id: "OUT_OF_DELIVERY", label: "Out of Delivery", value: "OUT_OF_DELIVERY" },
    { id: "DELIVERED", label: "Delivered", value: "DELIVERED" },
    { id: "RETURNED", label: "Returned", value: "RETURNED" },
    { id: "FAILED_TO_DELIVER", label: "Failed to Deliver", value: "FAILED_TO_DELIVER" },
    { id: "CANCELED", label: "Cancelled", value: "CANCELED" },
    { id: "PENDING", label: "Pending", value: "PENDING" },
];

/**
 * Format currency with 2 decimal places and non-breaking space
 */
const formatReportCurrency = (val, currency) => {
    const num = Number(val || 0);
    return `${currency} ${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const SalesReport = () => {
    const [reportCurrency, setReportCurrency] = useState('LKR');
    const formatCurrency = (value) => formatReportCurrency(value, reportCurrency);
    const vendorId = useVendorId();
    const isAuthReady = vendorId !== null && vendorId !== undefined;

    // Filter states
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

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

    const [products, setProducts] = useState([{ name: "All Products", id: "All" }]);
    const [productSearch, setProductSearch] = useState("");
    const [productInputValue, setProductInputValue] = useState("All Products");
    const [productsLoading, setProductsLoading] = useState(false);
    const [product, setProduct] = useState({ name: "All Products", id: "All" });
    const [selectedStatus, setSelectedStatus] = useState(ORDER_STATUS_OPTIONS[0]);
    const [searchTerm, setSearchTerm] = useState("");

    // Data and Loading states
    const [reports, setReports] = useState([]);
    const [summaryData, setSummaryData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [exporting, setExporting] = useState(false);

    // Pagination states
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [isServerPaginated, setIsServerPaginated] = useState(false);

    // Reset filters
    const handleReset = () => {
        setStartDate(null);
        setEndDate(null);
        setProduct({ name: "All Products", id: "All" });
        setProductSearch("");
        setProductInputValue("All Products");
        setSelectedStatus(ORDER_STATUS_OPTIONS[0]);
        setSearchTerm("");
        setPage(1);
    };

    // Fetch product list for dropdown filter
    const fetchProducts = useCallback(async (searchTerm = "") => {
        if (!isAuthReady) return;
        setProductsLoading(true);
        try {
            const response = await ReportService.getProducts({
                vendor_id: vendorId,
                searchTerm: searchTerm.trim() || null,
                sortBy: "LATEST",
                status: "ALL",
                limit: 20,
            });
            const productList = response?.data?.data || [];
            setProducts([{ name: "All Products", id: "All" }, ...productList]);
        } catch (e) {
            console.error("Error fetching products for sales report:", e);
        } finally {
            setProductsLoading(false);
        }
    }, [isAuthReady, vendorId]);

    const fetchSummary = useCallback(async () => {
        if (!isAuthReady) return;
        setSummaryLoading(true);
        try {
            const response = await ReportService.getReportSummary({
                type: "SALES",
                vendor_id: vendorId,
            });
            setSummaryData(response?.data || null);
            if (response?.data?.currency) setReportCurrency(response.data.currency);
        } catch (err) {
            console.error("Error fetching sales report summary:", err);
            setSummaryData(null);
        } finally {
            setSummaryLoading(false);
        }
    }, [isAuthReady, vendorId]);

    // Fetch Sales Report Preview
    const fetchReport = useCallback(async (pageOverride, limitOverride) => {
        if (!isAuthReady) return;
        setLoading(true);
        try {
            const currentPage = typeof pageOverride === 'number' ? pageOverride : page;
            const currentLimit = typeof limitOverride === 'number' ? limitOverride : rowsPerPage;

            const formattedStart = startDate && dayjs.isDayjs(startDate) && startDate.isValid()
                ? startDate.format('YYYY-MM-DD')
                : null;
            const formattedEnd = endDate && dayjs.isDayjs(endDate) && endDate.isValid()
                ? endDate.format('YYYY-MM-DD')
                : null;

            const productIdParam = product.id === "All" ? null : product.id;
            const productNameParam = product.name === "All Products" || product.name === "All" ? null : product.name;
            const statusParam = selectedStatus.value === "ALL" ? null : selectedStatus.value;

            const response = await ReportService.getSalesReportPreview({
                date_from: formattedStart,
                date_to: formattedEnd,
                vendor_id: vendorId,
                product_id: productIdParam,
                product_name: productNameParam,
                order_status: statusParam,
                page: currentPage,
                limit: currentLimit,
            });

            if (response?.status === 200 || response?.data !== undefined || Array.isArray(response)) {
                const rawData = response?.data !== undefined ? response.data : response;
                if (rawData?.currency) setReportCurrency(rawData.currency);

                // Extract data list
                const dataList = Array.isArray(rawData?.data)
                    ? rawData.data
                    : Array.isArray(rawData?.rows)
                        ? rawData.rows
                        : Array.isArray(rawData)
                            ? rawData
                            : [];

                // Pagination resolution
                const apiTotalPages = rawData?.totalPages || rawData?.total_pages || rawData?.data?.totalPages || response?.totalPages;
                const apiTotalCount = rawData?.total ?? rawData?.count ?? rawData?.data?.total ?? rawData?.total_items ?? response?.total;

                if (apiTotalPages && apiTotalPages > 1) {
                    setIsServerPaginated(true);
                    setTotalPages(apiTotalPages);
                    setReports(dataList);
                } else if (apiTotalCount !== undefined && apiTotalCount !== null && apiTotalCount > dataList.length) {
                    setIsServerPaginated(true);
                    setTotalPages(Math.ceil(apiTotalCount / currentLimit) || 1);
                    setReports(dataList);
                } else {
                    setIsServerPaginated(false);
                    setTotalPages(Math.ceil(dataList.length / currentLimit) || 1);
                    setReports(dataList);
                }
            } else {
                setReports([]);
                setTotalPages(1);
            }
        } catch (err) {
            console.error("Error fetching sales reports:", err);
            setReports([]);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [isAuthReady, vendorId, startDate, endDate, product, selectedStatus, page, rowsPerPage]);

    // Handle Page change
    const handlePageChange = (event, newPage) => {
        setPage(newPage);
        if (isServerPaginated) {
            fetchReport(newPage, rowsPerPage);
        }
    };

    // Handle Limit change
    const handleRowsPerPageChange = (event) => {
        const newLimit = parseInt(event.target.value, 10);
        setRowsPerPage(newLimit);
        setPage(1);
        if (isServerPaginated) {
            fetchReport(1, newLimit);
        }
    };

    // Handle View button click
    const handleView = () => {
        setPage(1);
        fetchReport(1, rowsPerPage);
    };

    const productSearchRequestKey = useRef(null);
    useEffect(() => {
        if (!isAuthReady) return undefined;
        const requestKey = `${vendorId || "ADMIN"}:${productSearch.trim()}`;
        if (productSearchRequestKey.current === requestKey) return undefined;

        const timeoutId = setTimeout(() => {
            productSearchRequestKey.current = requestKey;
            fetchProducts(productSearch);
        }, productSearch ? 400 : 0);

        return () => clearTimeout(timeoutId);
    }, [isAuthReady, vendorId, productSearch, fetchProducts]);

    const initialDataRequestKey = useRef(null);
    useEffect(() => {
        if (!isAuthReady) return;
        const requestKey = String(vendorId || "ADMIN");
        if (initialDataRequestKey.current === requestKey) return;
        initialDataRequestKey.current = requestKey;
        fetchSummary();
        fetchReport(1, rowsPerPage);
    }, [isAuthReady, vendorId, fetchSummary, fetchReport, rowsPerPage]);

    // Normalize sales row fields to match the product sales performance structure
    const normalizedData = useMemo(() => {
        return reports.map((row, idx) => {
            const productTitle = row.product || row.product_name || row.name || 'N/A';
            const sku = row.sku || '';
            const variant = row.variant || 'Default';
            const salesOrderCount = Number(row.sales_order_count ?? row.order_count ?? row.orders_count ?? 1);
            const unitsSold = Number(row.units_sold ?? row.quantity ?? row.qty ?? 0);
            const unitsReturned = Number(row.units_returned ?? row.returned_units ?? 0);
            const grossProductSales = Number(row.gross_product_sales ?? row.gross_sales ?? (unitsSold * (row.unit_price ?? 0)));
            const discounts = Number(row.discounts ?? row.discount ?? 0);
            const productRefunds = Number(row.product_refunds ?? row.refunds ?? 0);
            const netProductSales = Number(row.net_product_sales ?? (grossProductSales - discounts - productRefunds));
            const netTax = Number(row.net_tax ?? row.tax ?? 0);
            const netShipping = Number(row.net_shipping ?? row.shipping ?? 0);
            const totalSales = Number(row.total_sales ?? row.total_amount ?? (netProductSales + netTax + netShipping));

            return {
                id: row.id || `${productTitle}-${variant}-${idx}`,
                index: row.index ?? idx + 1,
                product: productTitle,
                sku,
                variant,
                sales_order_count: salesOrderCount,
                units_sold: unitsSold,
                units_returned: unitsReturned,
                gross_product_sales: grossProductSales,
                discounts,
                product_refunds: productRefunds,
                net_product_sales: netProductSales,
                net_tax: netTax,
                net_shipping: netShipping,
                total_sales: totalSales,
            };
        });
    }, [reports]);

    // Client-side search filtering
    const filteredData = useMemo(() => {
        if (!searchTerm.trim()) return normalizedData;
        const term = searchTerm.toLowerCase();
        return normalizedData.filter((row) => {
            const nameMatch = row.product?.toLowerCase().includes(term);
            const skuMatch = row.sku?.toLowerCase().includes(term);
            const variantMatch = row.variant?.toLowerCase().includes(term);
            return nameMatch || skuMatch || variantMatch;
        });
    }, [normalizedData, searchTerm]);

    // Slice for client-side pagination fallback
    const displayedData = useMemo(() => {
        if (isServerPaginated) {
            return filteredData;
        }
        const startIndex = (page - 1) * rowsPerPage;
        return filteredData.slice(startIndex, startIndex + rowsPerPage);
    }, [isServerPaginated, filteredData, page, rowsPerPage]);

    // KPI values are provided by the dedicated backend summary endpoint.
    const summaryStats = useMemo(() => {
        return {
            totalRevenue: Number(summaryData?.total_sales ?? 0),
            totalOrders: Number(summaryData?.total_orders ?? 0),
            totalUnitsSold: Number(summaryData?.units_sold ?? 0),
            totalNetSales: Number(summaryData?.net_product_sales ?? 0),
        };
    }, [summaryData]);

    // Download Excel (.xlsx) handler
    const handleDownloadExcel = async () => {
        if (exporting) return;
        setExporting(true);
        try {
            const formattedStart = startDate && dayjs.isDayjs(startDate) && startDate.isValid()
                ? startDate.format('YYYY-MM-DD')
                : null;
            const formattedEnd = endDate && dayjs.isDayjs(endDate) && endDate.isValid()
                ? endDate.format('YYYY-MM-DD')
                : null;

            const productIdParam = product.id === "All" ? null : product.id;
            const productNameParam = product.name === "All Products" || product.name === "All" ? null : product.name;
            const statusParam = selectedStatus.value === "ALL" ? null : selectedStatus.value;

            const response = await ReportService.generateSalesReport({
                date_from: formattedStart,
                date_to: formattedEnd,
                vendor_id: vendorId,
                product_id: productIdParam,
                product_name: productNameParam,
                order_status: statusParam,
            });

            const blobData = response?.data || response;
            if (blobData && (blobData instanceof Blob || blobData.size > 0)) {
                const blob = new Blob([blobData], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                });
                const fileName = formattedStart && formattedEnd
                    ? `Sales_Report_${formattedStart}_to_${formattedEnd}.xlsx`
                    : `Sales_Report_All_Time_${dayjs().format('YYYY-MM-DD')}.xlsx`;
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                showAlterToast({
                    icon: "success",
                    title: "Sales report downloaded successfully",
                });
            } else {
                throw new Error("Invalid report file data received");
            }
        } catch (err) {
            console.error("Error generating sales report export:", err);
            showAlterToast({
                icon: "error",
                title: "Failed to export sales report",
            });
        } finally {
            setExporting(false);
        }
    };

    return (
        <Box sx={{ bgcolor: "#f8fafc", minHeight: "100vh", p: { xs: 2, sm: 3 } }}>
            {/* Header Title & Actions */}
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
                        <MonetizationOnOutlinedIcon sx={{ fontSize: 26 }} />
                    </Box>
                    <Box>
                        <Typography variant="h5" fontWeight={700} sx={{ color: "#1e293b", lineHeight: 1.2 }}>
                            Sales Report
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#64748b" }}>
                            Product performance, units sold, revenue breakdown, and financial totals
                        </Typography>
                    </Box>
                </Box>

                <Button
                    variant="outlined"
                    startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <FileDownloadOutlinedIcon />}
                    onClick={handleDownloadExcel}
                    disabled={exporting || loading}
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
                    {exporting ? "Exporting..." : "Export Report"}
                </Button>
            </Box>

            {/* KPI Overview Cards */}
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                {/* Total Sales Revenue */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 3,
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 48,
                                height: 48,
                                borderRadius: "10px",
                                bgcolor: "#eff6ff",
                                color: "#2563eb",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <MonetizationOnOutlinedIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                    Total Sales
                                </Typography>
                                <Tooltip title="Total revenue generated including shipping & tax" arrow placement="top">
                                    <InfoOutlinedIcon sx={{ fontSize: 14, color: "#94a3b8", cursor: "pointer" }} />
                                </Tooltip>
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b", mt: 0.2 }}>
                                {summaryLoading ? (
                                    <Skeleton width={80} />
                                ) : (
                                    formatCurrency(summaryStats.totalRevenue)
                                )}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                {/* Total Orders */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 3,
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 48,
                                height: 48,
                                borderRadius: "10px",
                                bgcolor: "#f5f3ff",
                                color: "#7c3aed",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <ReceiptLongOutlinedIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Total Orders
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b", mt: 0.2 }}>
                                {summaryLoading ? <Skeleton width={60} /> : summaryStats.totalOrders.toLocaleString()}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                {/* Total Units Sold */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 3,
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 48,
                                height: 48,
                                borderRadius: "10px",
                                bgcolor: "#f0fdf4",
                                color: "#059669",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <ShoppingBagOutlinedIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Units Sold
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b", mt: 0.2 }}>
                                {summaryLoading ? <Skeleton width={60} /> : summaryStats.totalUnitsSold.toLocaleString()}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                {/* Net Product Sales */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card
                        elevation={0}
                        sx={{
                            p: 2,
                            borderRadius: 3,
                            border: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                width: 48,
                                height: 48,
                                borderRadius: "10px",
                                bgcolor: "#fff7ed",
                                color: "#ea580c",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <TrendingUpOutlinedIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Net Product Sales
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b", mt: 0.2 }}>
                                {summaryLoading ? (
                                    <Skeleton width={80} />
                                ) : (
                                    formatCurrency(summaryStats.totalNetSales)
                                )}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>
            </Grid>

            {/* Filter Section */}
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 2, sm: 2.5 },
                    mb: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                }}
            >
                <Grid container spacing={2} alignItems="flex-end">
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

                    {/* Product Filter */}
                    <Grid item xs={12} sm={6} md={3} lg={2.5}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.8, color: "#334155" }}>
                            Product
                        </Typography>
                        <Autocomplete
                            value={product}
                            inputValue={productInputValue}
                            options={products}
                            loading={productsLoading}
                            filterOptions={(options) => options}
                            getOptionLabel={(option) => option?.name || ""}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            onChange={(_, selectedProduct) => {
                                const nextProduct = selectedProduct || { name: "All Products", id: "All" };
                                setProduct(nextProduct);
                                setProductInputValue(selectedProduct?.name || "");
                            }}
                            onInputChange={(_, value, reason) => {
                                if (reason === "input" || reason === "clear") {
                                    setProductInputValue(value);
                                    setProductSearch(value);
                                }
                            }}
                            renderInput={(params) => (
                                <TextField {...params} size="small" placeholder="Search products..." />
                            )}
                        />
                    </Grid>

                    {/* Order Status Filter */}
                    <Grid item xs={12} sm={6} md={3} lg={2}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.8, color: "#334155" }}>
                            Order Status
                        </Typography>
                        <FormControl fullWidth size="small">
                            <Select
                                value={selectedStatus.value}
                                onChange={(e) => {
                                    const selectedVal = e.target.value;
                                    const found = ORDER_STATUS_OPTIONS.find((s) => s.value === selectedVal);
                                    setSelectedStatus(found || ORDER_STATUS_OPTIONS[0]);
                                }}
                                sx={{
                                    height: 40,
                                    borderRadius: 1.5,
                                    '.MuiSelect-select': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        py: 0,
                                    },
                                }}
                            >
                                {ORDER_STATUS_OPTIONS.map((item) => (
                                    <MenuItem key={item.id} value={item.value}>
                                        {item.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Action Buttons */}
                    <Grid item xs={12} md={12} lg={2.5}>
                        <Stack direction="row" spacing={1} sx={{ width: "100%" }}>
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
                                onClick={handleView}
                                disabled={loading}
                                sx={{
                                    height: 40,
                                    borderRadius: 1.5,
                                    textTransform: "none",
                                    fontWeight: 600,
                                }}
                            >
                                View
                            </Button>
                        </Stack>
                    </Grid>
                </Grid>
            </Paper>

            {/* Sales Data Table */}
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                    overflow: "hidden",
                }}
            >
                {/* Search Bar & Records Count */}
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
                            Product Sales Details
                        </Typography>
                        <Chip
                            label={`${filteredData.length} products`}
                            size="small"
                            sx={{ height: 22, fontWeight: 600, fontSize: "0.72rem", bgcolor: "#eff6ff", color: "#2563eb" }}
                        />
                    </Box>

                    <TextField
                        size="small"
                        placeholder="Search by product name, SKU, or variant..."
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
                    <Table sx={{ minWidth: 1350 }}>
                        <TableHead sx={{ bgcolor: "#f8fafc" }}>
                            <TableRow
                                sx={{
                                    '& th': {
                                        fontWeight: 700,
                                        color: "#475569",
                                        fontSize: "0.82rem",
                                        letterSpacing: "0.02em",
                                        whiteSpace: "nowrap",
                                        verticalAlign: "middle",
                                        borderBottom: "2px solid #e2e8f0",
                                        py: 1.8,
                                        px: 2,
                                    },
                                }}
                            >
                                <TableCell align="center" sx={{ width: 60 }}>SL</TableCell>
                                <TableCell align="left" sx={{ minWidth: 240 }}>Product & Variant</TableCell>
                                <TableCell align="center" sx={{ width: 100 }}>Orders</TableCell>
                                <TableCell align="center" sx={{ width: 110 }}>Units Sold</TableCell>
                                <TableCell align="center" sx={{ width: 100 }}>Returns</TableCell>
                                <TableCell align="right" sx={{ minWidth: 140 }}>Gross Sales</TableCell>
                                <TableCell align="right" sx={{ minWidth: 120 }}>Discounts</TableCell>
                                <TableCell align="right" sx={{ minWidth: 120 }}>Refunds</TableCell>
                                <TableCell align="right" sx={{ minWidth: 140 }}>Net Sales</TableCell>
                                <TableCell align="right" sx={{ minWidth: 110 }}>Tax</TableCell>
                                <TableCell align="right" sx={{ minWidth: 120 }}>Shipping</TableCell>
                                <TableCell align="right" sx={{ minWidth: 150 }}>Total Sales</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: rowsPerPage > 10 ? 10 : rowsPerPage }).map((_, rIdx) => (
                                    <TableRow
                                        key={rIdx}
                                        sx={{
                                            '& td': {
                                                py: 1.6,
                                                px: 2,
                                                verticalAlign: "middle",
                                                whiteSpace: "nowrap",
                                            },
                                        }}
                                    >
                                        {Array.from({ length: 12 }).map((_, cIdx) => (
                                            <TableCell key={cIdx}>
                                                <Skeleton variant="text" width="100%" height={26} />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : displayedData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={12} sx={{ py: 8, textAlign: "center" }}>
                                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                                            <ReceiptLongOutlinedIcon sx={{ fontSize: 48, color: "#cbd5e1" }} />
                                            <Typography variant="h6" fontWeight={600} color="text.secondary">
                                                No Sales Data Found
                                            </Typography>
                                            <Typography variant="body2" color="text.disabled">
                                                Try adjusting your date range or filter criteria
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                displayedData.map((row, idx) => {
                                    const serialNumber = row.index ?? ((page - 1) * rowsPerPage + idx + 1);

                                    return (
                                        <TableRow
                                            key={row.id || idx}
                                            hover
                                            sx={{
                                                "&:hover": { bgcolor: "#f8fafc" },
                                                transition: "background-color 0.2s",
                                                '& td': {
                                                    py: 1.6,
                                                    px: 2,
                                                    verticalAlign: "middle",
                                                    whiteSpace: "nowrap",
                                                    fontSize: "0.84rem",
                                                },
                                            }}
                                        >
                                            <TableCell align="center" sx={{ color: "#64748b", fontWeight: 500 }}>
                                                {serialNumber}
                                            </TableCell>
                                            <TableCell align="left" sx={{ whiteSpace: "normal" }}>
                                                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3, maxWidth: 260 }}>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            fontWeight: 600,
                                                            color: "#1e293b",
                                                            fontSize: "0.85rem",
                                                            lineHeight: 1.3,
                                                        }}
                                                    >
                                                        {row.product}
                                                    </Typography>
                                                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, flexWrap: "wrap", mt: 0.2 }}>
                                                        {row.variant && (
                                                            <Chip
                                                                label={row.variant}
                                                                size="small"
                                                                sx={{
                                                                    height: 18,
                                                                    fontSize: "0.68rem",
                                                                    bgcolor: "#f1f5f9",
                                                                    color: "#475569",
                                                                    fontWeight: 500,
                                                                }}
                                                            />
                                                        )}
                                                        {row.sku && (
                                                            <Typography variant="caption" sx={{ color: "#94a3b8", fontFamily: "monospace", fontSize: "0.72rem" }}>
                                                                SKU: {row.sku}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </Box>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={row.sales_order_count}
                                                    size="small"
                                                    sx={{ height: 22, fontWeight: 600, fontSize: "0.75rem", bgcolor: "#eff6ff", color: "#2563eb", minWidth: 28 }}
                                                />
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 700, color: "#0f172a" }}>
                                                {row.units_sold}
                                            </TableCell>
                                            <TableCell align="center">
                                                {row.units_returned > 0 ? (
                                                    <Chip
                                                        label={row.units_returned}
                                                        size="small"
                                                        sx={{ height: 20, fontWeight: 700, fontSize: "0.72rem", bgcolor: "#fef2f2", color: "#dc2626" }}
                                                    />
                                                ) : (
                                                    <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.84rem" }}>0</Typography>
                                                )}
                                            </TableCell>
                                            <TableCell align="right" sx={{ color: "#334155", fontWeight: 500 }}>
                                                {formatCurrency(row.gross_product_sales)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ color: row.discounts > 0 ? "#ea580c" : "#64748b" }}>
                                                {row.discounts > 0 ? `-${formatCurrency(row.discounts)}` : formatCurrency(0)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ color: row.product_refunds > 0 ? "#dc2626" : "#64748b" }}>
                                                {row.product_refunds > 0 ? `-${formatCurrency(row.product_refunds)}` : formatCurrency(0)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600, color: "#1e293b" }}>
                                                {formatCurrency(row.net_product_sales)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ color: "#64748b" }}>
                                                {formatCurrency(row.net_tax)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ color: "#64748b" }}>
                                                {formatCurrency(row.net_shipping)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 700, color: "#059669" }}>
                                                {formatCurrency(row.total_sales)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Table Footer / Pagination */}
                <Box
                    sx={{
                        p: 2,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 2,
                        borderTop: "1px solid #e2e8f0",
                        bgcolor: "#fafbfc",
                    }}
                >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                            Rows per page:
                        </Typography>
                        <Select
                            value={rowsPerPage}
                            onChange={handleRowsPerPageChange}
                            size="small"
                            sx={{
                                height: 32,
                                borderRadius: 1.5,
                                fontSize: "0.85rem",
                                '.MuiSelect-select': { py: 0.5 },
                            }}
                        >
                            {[10, 25, 50, 100].map((pageSize) => (
                                <MenuItem key={pageSize} value={pageSize}>
                                    {pageSize}
                                </MenuItem>
                            ))}
                        </Select>
                        <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                            {filteredData.length > 0
                                ? `Showing ${Math.min((page - 1) * rowsPerPage + 1, filteredData.length)} - ${Math.min(page * rowsPerPage, filteredData.length)} of ${filteredData.length} records`
                                : "0 records"}
                        </Typography>
                    </Stack>

                    <Pagination
                        count={totalPages}
                        page={page}
                        onChange={handlePageChange}
                        color="primary"
                        shape="rounded"
                        size="small"
                    />
                </Box>
            </Paper>
        </Box>
    );
};

export default SalesReport;
