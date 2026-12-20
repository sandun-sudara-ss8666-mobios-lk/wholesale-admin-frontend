import {
    Autocomplete,
    Box,
    Button,
    CircularProgress,
    Grid,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from '@mui/material';
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import { useCallback, useEffect, useRef, useState } from "react";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import ReportService from "../../../service/ReportService.js";
import dayjs from "dayjs";
import { useVendorId } from "../../../hooks/useUserData.js";
import { showAlterToast } from "../../../utils/swalHelper.js";
import Skeleton from "@mui/material/Skeleton";

const ProductReportPage = () => {
    const vendorId = useVendorId();
    const isAuthReady = vendorId !== null && vendorId !== undefined;

    const [products, setProducts] = useState([{ name: "All", id: "All" }]);
    const [productSearch, setProductSearch] = useState("");
    const [productInputValue, setProductInputValue] = useState("All");
    const [productsLoading, setProductsLoading] = useState(false);
    const today = dayjs();
    const [startDate, setStartDate] = useState(dayjs().subtract(30, 'day'));
    const [endDate, setEndDate] = useState(today);
    const [product, setProduct] = useState({ name: "All", id: "All" });
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);

    const handleReset = () => {
        setStartDate(dayjs().subtract(30, 'day'));
        setEndDate(dayjs());
        setProduct({ name: "All", id: "All" });
        setProductSearch("");
        setProductInputValue("All");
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
            setProducts([{ name: "All", id: "All" }, ...productList]);
        } catch (e) {
            console.error("Error fetching products:", e);
        } finally {
            setProductsLoading(false);
        }
    }, [isAuthReady, vendorId]);

    const fetchReport = useCallback(async () => {
        if (!isAuthReady) return;
        setLoading(true);
        try {
            const formattedStart = startDate && dayjs.isDayjs(startDate) && startDate.isValid()
                ? startDate.format('YYYY-MM-DD')
                : dayjs().subtract(30, 'day').format('YYYY-MM-DD');
            const formattedEnd = endDate && dayjs.isDayjs(endDate) && endDate.isValid()
                ? endDate.format('YYYY-MM-DD')
                : dayjs().format('YYYY-MM-DD');

            const response = await ReportService.getProductReports({
                vendor_id: vendorId,
                startDate: formattedStart,
                endDate: formattedEnd,
                product_name: product.name === "All" ? "" : product.name,
            });
            if (response.status === 200 && Array.isArray(response?.data?.data)) {
                setReports(response.data.data);
            } else {
                setReports([]);
            }
        } catch (err) {
            console.error("Error fetching product reports:", err);
            setReports([]);
        } finally {
            setLoading(false);
        }
    }, [isAuthReady, vendorId, startDate, endDate, product]);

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

    const initialReportRequestKey = useRef(null);
    useEffect(() => {
        if (!isAuthReady) return;
        const requestKey = String(vendorId || "ADMIN");
        if (initialReportRequestKey.current === requestKey) return;
        initialReportRequestKey.current = requestKey;
        fetchReport();
    }, [isAuthReady, vendorId, fetchReport]);

    const handleDownload = async () => {
        if (exporting) return;
        setExporting(true);
        try {
            const formattedStart = startDate && dayjs.isDayjs(startDate) && startDate.isValid()
                ? startDate.format('YYYY-MM-DD')
                : dayjs().subtract(30, 'day').format('YYYY-MM-DD');
            const formattedEnd = endDate && dayjs.isDayjs(endDate) && endDate.isValid()
                ? endDate.format('YYYY-MM-DD')
                : dayjs().format('YYYY-MM-DD');

            const response = await ReportService.generateProductReports({
                vendor_id: vendorId,
                startDate: formattedStart,
                endDate: formattedEnd,
                product_name: product.name === "All" ? "" : product.name,
            });

            const blobData = response?.data || response;
            if (blobData && (blobData instanceof Blob || blobData.size > 0)) {
                const blob = new Blob([blobData], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                });
                const fileName = `Product_Sales_Report_${formattedStart}_to_${formattedEnd}.xlsx`;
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
                    title: "Product report downloaded successfully",
                });
            } else {
                throw new Error("Invalid report file data received");
            }
        } catch (err) {
            console.error("Error generating product report export:", err);
            showAlterToast({
                icon: "error",
                title: "Failed to export product report",
            });
        } finally {
            setExporting(false);
        }
    };

    return (
        <Box sx={{ bgcolor: "#f4f4f4", minHeight: "100vh", p: 0 }}>
            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    p: 2,
                    bgcolor: "#f4f4f4",
                }}
            >
                <ShoppingBagOutlinedIcon sx={{ fontSize: { xs: 28, sm: 40 }, mr: 1 }} />
                <Typography variant="h4" fontWeight={700}>
                    Product Sales Report
                </Typography>
            </Box>

            {/* Filters */}
            <Paper
                elevation={0}
                sx={{
                    m: { xs: 1.5, sm: 2 },
                    p: { xs: 2, sm: 4 },
                    borderRadius: 3,
                    bgcolor: "#fff",
                }}
            >
                <Grid
                    container
                    spacing={2}
                    alignItems="stretch"
                    direction="row"
                    wrap="wrap"
                >
                    {/* Start Date */}
                    <Grid item xs={12} sm={6} md={2}>
                        <Typography fontWeight={500} mb={1}>
                            Start Date <span style={{ color: "#d32f2f" }}>*</span>
                        </Typography>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                value={startDate}
                                onChange={setStartDate}
                                slotProps={{
                                    textField: {
                                        InputProps: { sx: { height: 40 } },
                                        fullWidth: true,
                                    }
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    {/* End Date */}
                    <Grid item xs={12} sm={6} md={2}>
                        <Typography fontWeight={500} mb={1}>
                            End Date <span style={{ color: "#d32f2f" }}>*</span>
                        </Typography>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                value={endDate}
                                onChange={setEndDate}
                                slotProps={{
                                    textField: {
                                        InputProps: { sx: { height: 40 } },
                                        fullWidth: true,
                                    }
                                }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    {/* Product */}
                    <Grid item xs={12} sm={6} md={2}>
                        <Typography fontWeight={500} mb={1}>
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
                                const nextProduct = selectedProduct || { name: "All", id: "All" };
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
                    {/* Reset button */}
                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex', alignItems: 'flex-end' }}>
                        <Button
                            fullWidth
                            variant="outlined"
                            sx={{
                                height: 40,
                            }}
                            onClick={handleReset}
                        >
                            Reset
                        </Button>
                    </Grid>
                    {/* View button */}
                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex', alignItems: 'flex-end' }}>
                        <Button
                            fullWidth
                            variant="contained"
                            onClick={fetchReport}
                            disabled={loading}
                            sx={{
                                height: 40,
                            }}
                        >
                            View
                        </Button>
                    </Grid>
                    {/* Download button */}
                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex', alignItems: 'flex-end' }}>
                        <Button
                            fullWidth
                            variant="contained"
                            onClick={handleDownload}
                            disabled={exporting || loading}
                            startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : null}
                            sx={{
                                height: 40,
                            }}
                        >
                            {exporting ? "Exporting..." : "Download"}
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* Table */}
            <Paper
                elevation={0}
                sx={{
                    m: { xs: 1.5, sm: 2 },
                    p: { xs: 1, sm: 2 },
                    borderRadius: 3,
                    bgcolor: "#fff",
                }}
            >
                <TableContainer sx={{ overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead>
                            <TableRow sx={{ bgcolor: "#f4f4f4" }}>
                                <TableCell sx={{ fontWeight: 700 }}>SL</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>
                                    Product Name
                                </TableCell>
                                <TableCell align={'center'} sx={{ fontWeight: 700 }}>
                                    Total Stock
                                </TableCell>
                                <TableCell align={'center'} sx={{ fontWeight: 700 }}>
                                    Stock Sold
                                </TableCell>
                                <TableCell align={'center'} sx={{ fontWeight: 700 }}>
                                    Units Returned
                                </TableCell>
                                <TableCell align={'center'} sx={{ fontWeight: 700 }}>
                                    Stock Remaining
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 3 }).map((_, idx) => (
                                    <TableRow key={idx}>
                                        {[...Array(6)].map((_, cellIdx) => (
                                            <TableCell key={cellIdx}>
                                                <Skeleton variant="text" width="100%" height={32} />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : reports.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6}>
                                        <Typography
                                            align="center"
                                            color="text.secondary"
                                            fontSize={20}
                                            sx={{ py: 5 }}
                                        >
                                            No Data Found
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                reports.map((row, idx) => {
                                    const stockSold = Number(row.stock_sold ?? row.units_sold ?? 0);
                                    const stockRemaining = Number(row.stock_remaining ?? row.current_stock ?? 0);
                                    const totalStock = Number(
                                        row.total_stock !== undefined && row.total_stock !== null
                                            ? row.total_stock
                                            : stockRemaining + stockSold
                                    );

                                    return (
                                        <TableRow key={row.id || idx}>
                                            <TableCell>{idx + 1}</TableCell>
                                            <TableCell sx={{ fontWeight: 500 }}>{row.product_name}</TableCell>
                                            <TableCell align={'center'} sx={{ fontWeight: 600, color: '#2563eb' }}>
                                                {totalStock.toLocaleString()}
                                            </TableCell>
                                            <TableCell align={'center'} sx={{ fontWeight: 600, color: '#7c3aed' }}>
                                                {stockSold.toLocaleString()}
                                            </TableCell>
                                            <TableCell align={'center'}>{row.units_returned || 0}</TableCell>
                                            <TableCell
                                                align={'center'}
                                                sx={{
                                                    fontWeight: 600,
                                                    color: stockRemaining <= 0 ? '#ef4444' : stockRemaining <= 5 ? '#ea580c' : '#059669',
                                                }}
                                            >
                                                {stockRemaining.toLocaleString()}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default ProductReportPage;
