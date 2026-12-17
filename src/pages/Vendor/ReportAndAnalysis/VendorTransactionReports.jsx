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
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import RestartAltOutlinedIcon from "@mui/icons-material/RestartAltOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import ReportService from "../../../service/ReportService.js";
import { useVendorId } from "../../../hooks/useUserData.js";
import { showAlterToast } from "../../../utils/swalHelper.js";

const VendorTransactionReports = () => {
    const vendorId = useVendorId();
    const isAuthReady = vendorId !== null && vendorId !== undefined;

    const [products, setProducts] = useState([{ name: "All Products", id: "All" }]);
    const [productSearch, setProductSearch] = useState("");
    const [productInputValue, setProductInputValue] = useState("All Products");
    const [productsLoading, setProductsLoading] = useState(false);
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

    const [product, setProduct] = useState({ name: "All Products", id: "All" });
    const [reports, setReports] = useState([]);
    const [summaryData, setSummaryData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [exporting, setExporting] = useState(false);

    // Pagination states
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [isServerPaginated, setIsServerPaginated] = useState(false);

    const handleReset = () => {
        setStartDate(null);
        setEndDate(null);
        setProduct({ name: "All Products", id: "All" });
        setProductSearch("");
        setProductInputValue("All Products");
        setPage(1);
    };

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
            console.error("Error fetching product list for filter:", e);
        } finally {
            setProductsLoading(false);
        }
    }, [isAuthReady, vendorId]);

    const fetchSummary = useCallback(async () => {
        if (!isAuthReady) return;
        setSummaryLoading(true);
        try {
            const response = await ReportService.getReportSummary({
                type: "STOCK_INVENTORY",
                vendor_id: vendorId,
            });
            setSummaryData(response?.data || null);
        } catch (err) {
            console.error("Error fetching stock report summary:", err);
            setSummaryData(null);
        } finally {
            setSummaryLoading(false);
        }
    }, [isAuthReady, vendorId]);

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

            const selectedProductId = product.id === "All" ? null : product.id;
            const selectedProductName = product.id === "All" ? null : product.name;

            // Fetch inventory reports
            const response = await ReportService.getInventoryReports({
                vendor_id: vendorId,
                startDate: formattedStart,
                endDate: formattedEnd,
                product_id: selectedProductId,
                product_name: selectedProductName,
                page: currentPage,
                limit: currentLimit,
            });

            if (response?.status === 200 || response?.data || Array.isArray(response)) {
                const rawData = response?.data !== undefined ? response.data : response;
                const dataList = Array.isArray(rawData?.data)
                    ? rawData.data
                    : Array.isArray(rawData)
                        ? rawData
                        : [];

                const apiTotalPages = rawData?.totalPages || rawData?.data?.totalPages || response?.totalPages;
                const apiTotalCount = rawData?.total ?? rawData?.data?.total ?? rawData?.count ?? rawData?.data?.count ?? response?.total;

                if (apiTotalPages && apiTotalPages > 1) {
                    setIsServerPaginated(true);
                    setTotalPages(apiTotalPages);
                    setTotalItems(apiTotalCount ?? (apiTotalPages * currentLimit));
                    setReports(dataList);
                } else if (apiTotalCount !== undefined && apiTotalCount !== null && apiTotalCount > dataList.length) {
                    setIsServerPaginated(true);
                    setTotalPages(Math.ceil(apiTotalCount / currentLimit) || 1);
                    setTotalItems(apiTotalCount);
                    setReports(dataList);
                } else {
                    setIsServerPaginated(false);
                    setTotalItems(dataList.length);
                    setTotalPages(Math.ceil(dataList.length / currentLimit) || 1);
                    setReports(dataList);
                }
            } else {
                setReports([]);
                setTotalItems(0);
                setTotalPages(1);
            }
        } catch (err) {
            console.error("Error fetching stock reports:", err);
            setReports([]);
            setTotalItems(0);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [isAuthReady, vendorId, startDate, endDate, product, page, rowsPerPage]);

    const handlePageChange = (event, newPage) => {
        setPage(newPage);
        if (isServerPaginated) {
            fetchReport(newPage, rowsPerPage);
        }
    };

    const handleRowsPerPageChange = (event) => {
        const newLimit = parseInt(event.target.value, 10);
        setRowsPerPage(newLimit);
        setPage(1);
        if (isServerPaginated) {
            fetchReport(1, newLimit);
        }
    };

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

    // Format and calculate normalized metrics for each row
    const normalizedData = useMemo(() => {
        return reports.map((row, idx) => {
            const stockSold = Number(row.stock_sold ?? row.units_sold ?? 0);
            const stockRemaining = Number(row.stock_remaining ?? row.current_stock ?? row.stock ?? 0);
            const totalStock = Number(
                row.total_stock !== undefined && row.total_stock !== null
                    ? row.total_stock
                    : stockRemaining + stockSold
            );

            let status = 'IN_STOCK';
            if (stockRemaining <= 0) {
                status = 'OUT_OF_STOCK';
            } else if (stockRemaining <= 5) {
                status = 'LOW_STOCK';
            }

            return {
                id: row.id || row.product_id || idx,
                product_name: row.product_name || row.name || 'Unnamed Product',
                sku: row.sku || row.product_sku || '-',
                total_stock: totalStock,
                stock_sold: stockSold,
                stock_remaining: stockRemaining,
                units_returned: Number(row.units_returned || 0),
                product_age: row.product_age || '-',
                status,
            };
        });
    }, [reports]);

    // Paginated slice for client-side pagination fallback
    const displayedData = useMemo(() => {
        if (isServerPaginated) {
            return normalizedData;
        }
        const startIndex = (page - 1) * rowsPerPage;
        return normalizedData.slice(startIndex, startIndex + rowsPerPage);
    }, [isServerPaginated, normalizedData, page, rowsPerPage]);

    // KPI values are provided by the dedicated backend summary endpoint.
    const summaryStats = useMemo(() => {
        return {
            totalStock: Number(summaryData?.total_stock ?? 0),
            stockSold: Number(summaryData?.stock_sold ?? 0),
            stockRemaining: Number(summaryData?.stock_remaining ?? 0),
            lowOrOutCount: Number(summaryData?.low_out_of_stock ?? 0),
        };
    }, [summaryData]);

    // Export stock report
    const handleDownloadCSV = async () => {
        if (exporting) return;
        setExporting(true);
        try {
            const formattedStart = startDate && dayjs.isDayjs(startDate) && startDate.isValid()
                ? startDate.format('YYYY-MM-DD')
                : null;
            const formattedEnd = endDate && dayjs.isDayjs(endDate) && endDate.isValid()
                ? endDate.format('YYYY-MM-DD')
                : null;

            const selectedProductId = product?.id === "All" ? null : product?.id;
            const selectedProductName = product?.id === "All" ? null : (product?.name || null);

            const response = await ReportService.generateInventoryReports({
                vendor_id: vendorId,
                startDate: formattedStart,
                endDate: formattedEnd,
                product_id: selectedProductId,
                product_name: selectedProductName,
            });

            const blobData = response?.data || response;
            if (blobData && (blobData instanceof Blob || blobData.size > 0)) {
                const blob = new Blob([blobData], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                });
                const fileName = formattedStart && formattedEnd
                    ? `Stock_Report_${formattedStart}_to_${formattedEnd}.xlsx`
                    : `Stock_Report_${dayjs().format("YYYY-MM-DD")}.xlsx`;
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.setAttribute("href", url);
                link.setAttribute("download", fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);

                showAlterToast({
                    icon: "success",
                    title: "Stock report downloaded successfully",
                });
            } else {
                throw new Error("Invalid report file data received");
            }
        } catch (err) {
            console.error("Error generating inventory report export:", err);
            showAlterToast({
                icon: "error",
                title: "Failed to export stock report",
            });
        } finally {
            setExporting(false);
        }
    };

    const getStatusChip = (status) => {
        switch (status) {
            case 'OUT_OF_STOCK':
                return (
                    <Chip
                        label="Out of Stock"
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
            case 'LOW_STOCK':
                return (
                    <Chip
                        label="Low Stock"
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
            case 'IN_STOCK':
            default:
                return (
                    <Chip
                        label="In Stock"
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
        }
    };

    return (
        <Box sx={{ bgcolor: "#f8fafc", minHeight: "100vh", p: { xs: 2, sm: 3 } }}>
            {/* Header Title */}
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
                        <Inventory2OutlinedIcon sx={{ fontSize: 26 }} />
                    </Box>
                    <Box>
                        <Typography variant="h5" fontWeight={700} sx={{ color: "#0f172a" }}>
                            Stock & Inventory Reports
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#64748b" }}>
                            Real-time tracking of Total Stock, Stock Sold, and Remaining Quantities
                        </Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                    <Tooltip title="Refresh real-time stock data">
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => fetchReport(page, rowsPerPage)}
                            disabled={loading}
                            startIcon={<RefreshOutlinedIcon />}
                            sx={{ textTransform: "none", borderRadius: 2 }}
                        >
                            Sync Real-Time
                        </Button>
                    </Tooltip>
                    <Button
                        variant="contained"
                        size="small"
                        onClick={handleDownloadCSV}
                        disabled={exporting || loading}
                        startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <FileDownloadOutlinedIcon />}
                        sx={{ textTransform: "none", borderRadius: 2 }}
                    >
                        {exporting ? "Exporting..." : "Export Report"}
                    </Button>
                </Stack>
            </Box>

            {/* KPI Summary Overview Cards */}
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                {/* Total Stock */}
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
                            <Inventory2OutlinedIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                    Total Stock
                                </Typography>
                                <Tooltip title="Total Stock = Stock Remaining + Stock Sold across all products" arrow placement="top">
                                    <InfoOutlinedIcon sx={{ fontSize: 14, color: "#94a3b8", cursor: "pointer", "&:hover": { color: "#3b82f6" } }} />
                                </Tooltip>
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e293b", mt: 0.2 }}>
                                {summaryLoading ? <Skeleton width={60} /> : summaryStats.totalStock.toLocaleString()}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                {/* Stock Sold */}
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
                            <ShoppingCartOutlinedIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Stock Sold
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e293b", mt: 0.2 }}>
                                {summaryLoading ? <Skeleton width={60} /> : summaryStats.stockSold.toLocaleString()}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                {/* Stock Remaining */}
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
                                bgcolor: "#ecfdf5",
                                color: "#059669",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <CheckCircleOutlineIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Stock Remaining
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e293b", mt: 0.2 }}>
                                {summaryLoading ? <Skeleton width={60} /> : summaryStats.stockRemaining.toLocaleString()}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>

                {/* Low / Out of Stock Alert */}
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
                                bgcolor: "#fffbeb",
                                color: "#d97706",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <WarningAmberOutlinedIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                Low / Out of Stock
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e293b", mt: 0.2 }}>
                                {summaryLoading ? <Skeleton width={60} /> : summaryStats.lowOrOutCount}
                            </Typography>
                        </Box>
                    </Card>
                </Grid>
            </Grid>

            {/* Filter Toolbar */}
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 2, sm: 3 },
                    mb: 3,
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                }}
            >
                <Grid container spacing={2} alignItems="flex-end">
                    {/* Start Date */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 1, color: "#334155" }}>
                            From Date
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
                                    },
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>

                    {/* End Date */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 1, color: "#334155" }}>
                            To Date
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
                                    },
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>

                    {/* Product Filter */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Typography variant="body2" fontWeight={600} sx={{ mb: 1, color: "#334155" }}>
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

                    {/* Action Buttons */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                            <Button
                                fullWidth
                                variant="outlined"
                                color="inherit"
                                onClick={handleReset}
                                startIcon={<RestartAltOutlinedIcon />}
                                sx={{ textTransform: "none", height: 40, borderRadius: 2 }}
                            >
                                Reset
                            </Button>
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={handleView}
                                disabled={loading}
                                startIcon={<SearchOutlinedIcon />}
                                sx={{ textTransform: "none", height: 40, borderRadius: 2 }}
                            >
                                View
                            </Button>
                        </Stack>
                    </Grid>
                </Grid>
            </Paper>

            {/* Data Table */}
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 3,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                    overflow: "hidden",
                }}
            >
                <TableContainer sx={{ overflowX: "auto" }}>
                    <Table sx={{ minWidth: 820 }}>
                        <TableHead>
                            <TableRow sx={{ bgcolor: "#f8fafc" }}>
                                <TableCell sx={{ fontWeight: 700, color: "#475569", width: 60 }}>SL</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Product Name</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569" }}>
                                    Stock Remaining
                                </TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569" }}>
                                    Stock Sold
                                </TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569" }}>
                                    <Tooltip
                                        title="Total Stock = Stock Remaining + Stock Sold (cumulative units stocked)"
                                        arrow
                                        placement="top"
                                    >
                                        <Box
                                            component="span"
                                            sx={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                gap: 0.5,
                                                cursor: "help",
                                            }}
                                        >
                                            <span>Total Stock</span>
                                            <InfoOutlinedIcon
                                                sx={{
                                                    fontSize: 14,
                                                    color: "#94a3b8",
                                                    transition: "color 0.2s",
                                                    "&:hover": { color: "#3b82f6" },
                                                }}
                                            />
                                        </Box>
                                    </Tooltip>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            display: "block",
                                            fontSize: "0.68rem",
                                            fontWeight: 500,
                                            color: "#94a3b8",
                                            lineHeight: 1,
                                            mt: 0.3,
                                        }}
                                    >
                                        (Remaining + Sold)
                                    </Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569" }}>
                                    Stock Status
                                </TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569" }}>
                                    Product Age
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell><Skeleton width={20} /></TableCell>
                                        <TableCell><Skeleton width={180} /></TableCell>
                                        <TableCell align="center"><Skeleton width={50} sx={{ mx: "auto" }} /></TableCell>
                                        <TableCell align="center"><Skeleton width={50} sx={{ mx: "auto" }} /></TableCell>
                                        <TableCell align="center"><Skeleton width={50} sx={{ mx: "auto" }} /></TableCell>
                                        <TableCell align="center"><Skeleton width={70} sx={{ mx: "auto" }} /></TableCell>
                                        <TableCell align="center"><Skeleton width={50} sx={{ mx: "auto" }} /></TableCell>
                                    </TableRow>
                                ))
                            ) : displayedData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} sx={{ py: 8, textAlign: "center" }}>
                                        <Inventory2OutlinedIcon sx={{ fontSize: 48, color: "#94a3b8", mb: 1, display: "block", mx: "auto" }} />
                                        <Typography variant="body1" fontWeight={600} color="#475569">
                                            No Stock Records Found
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Try adjusting the date range or product filter to view inventory data.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                displayedData.map((row, idx) => (
                                    <TableRow
                                        key={row.id}
                                        hover
                                        sx={{
                                            "&:last-child td, &:last-child th": { border: 0 },
                                            transition: "background-color 0.15s ease",
                                        }}
                                    >
                                        <TableCell sx={{ color: "#64748b", fontWeight: 500 }}>
                                            {((page - 1) * rowsPerPage) + idx + 1}
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={600} sx={{ color: "#1e293b" }}>
                                                {row.product_name}
                                            </Typography>
                                            {row.sku && row.sku !== '-' && (
                                                <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                                                    SKU: {row.sku}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Typography
                                                variant="body2"
                                                fontWeight={700}
                                                sx={{
                                                    color:
                                                        row.stock_remaining <= 0
                                                            ? "#ef4444"
                                                            : row.stock_remaining <= 5
                                                                ? "#f59e0b"
                                                                : "#10b981",
                                                }}
                                            >
                                                {row.stock_remaining.toLocaleString()}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Typography variant="body2" fontWeight={700} sx={{ color: "#8b5cf6" }}>
                                                {row.stock_sold.toLocaleString()}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Tooltip
                                                title={`Total Stock = ${row.stock_remaining.toLocaleString()} remaining + ${row.stock_sold.toLocaleString()} sold`}
                                                arrow
                                                placement="top"
                                            >
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={700}
                                                    sx={{
                                                        color: "#3b82f6",
                                                        display: "inline-block",
                                                        cursor: "pointer",
                                                        borderBottom: "1px dashed #93c5fd",
                                                        "&:hover": {
                                                            color: "#1d4ed8",
                                                            borderBottomColor: "#1d4ed8",
                                                        },
                                                    }}
                                                >
                                                    {row.total_stock.toLocaleString()}
                                                </Typography>
                                            </Tooltip>
                                        </TableCell>
                                        <TableCell align="center">
                                            {getStatusChip(row.status)}
                                        </TableCell>
                                        <TableCell align="center" sx={{ color: "#64748b", fontSize: "0.85rem" }}>
                                            {row.product_age}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Pagination Section */}
                {totalItems > 0 && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: 2,
                            px: { xs: 2, sm: 3 },
                            py: 2,
                            borderTop: "1px solid #e2e8f0",
                            bgcolor: "#ffffff",
                        }}
                    >
                        {/* Left: Showing entries & Rows per page */}
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                                Showing{" "}
                                <Box component="span" sx={{ fontWeight: 600, color: "#1e293b" }}>
                                    {Math.min((page - 1) * rowsPerPage + 1, totalItems)}
                                </Box>{" "}
                                to{" "}
                                <Box component="span" sx={{ fontWeight: 600, color: "#1e293b" }}>
                                    {Math.min(page * rowsPerPage, totalItems)}
                                </Box>{" "}
                                of{" "}
                                <Box component="span" sx={{ fontWeight: 600, color: "#1e293b" }}>
                                    {totalItems}
                                </Box>{" "}
                                entries
                            </Typography>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
                                    Rows per page:
                                </Typography>
                                <FormControl size="small" sx={{ minWidth: 70 }}>
                                    <Select
                                        value={rowsPerPage}
                                        onChange={handleRowsPerPageChange}
                                        sx={{
                                            height: 32,
                                            fontSize: "0.82rem",
                                            borderRadius: 1.5,
                                            "& .MuiSelect-select": { py: 0.5, px: 1 },
                                        }}
                                    >
                                        {[10, 25, 50, 100].map((opt) => (
                                            <MenuItem key={opt} value={opt} sx={{ fontSize: "0.82rem" }}>
                                                {opt}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Box>
                        </Box>

                        {/* Right: MUI Pagination */}
                        <Pagination
                            count={totalPages}
                            page={page}
                            onChange={handlePageChange}
                            color="primary"
                            shape="rounded"
                            size="medium"
                            showFirstButton
                            showLastButton
                            sx={{
                                "& .MuiPagination-ul": {
                                    flexWrap: "wrap",
                                    justifyContent: "center",
                                },
                                "& .MuiPaginationItem-root": {
                                    fontWeight: 600,
                                    borderRadius: 1.5,
                                },
                                "& .Mui-selected": {
                                    bgcolor: "primary.main",
                                    color: "#ffffff",
                                    "&:hover": {
                                        bgcolor: "primary.dark",
                                    },
                                },
                            }}
                        />
                    </Box>
                )}
            </Paper>
        </Box>
    );
};

export default VendorTransactionReports;
