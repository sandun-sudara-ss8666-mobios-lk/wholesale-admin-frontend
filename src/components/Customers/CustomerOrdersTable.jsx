import OrderStatusChip from '../Orders/OrderStatusChip';
import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import {Box, Typography, Grid, Button, useTheme,  CircularProgress, Pagination} from '@mui/material';
import {Download as DownloadIcon} from '@mui/icons-material';
import {useParams} from 'react-router-dom';
import axios from 'axios';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';
import {apiPost} from '../../api/apiManager';

function CustomerOrdersTable({
                                 userId,
                                 orders: propOrders,
                                 currentPage: propCurrentPage,
                                 totalPages: propTotalPages,
                                 onPageChange: propOnPageChange,
                                 onSearchChange: propOnSearchChange,
                                 loading: propLoading,
                             }) {
    const {sl} = useParams();
    const effectiveUserId = userId || sl;
    const theme = useTheme();

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [orders, setOrders] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [, setError] = useState(null);

    const abortControllerRef = useRef(null);
    const isFirstRender = useRef(true);

    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    // Debounce searchTerm changes and reset to page 1
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        setLoading(true);

        const timer = setTimeout(() => {
            const trimmedTerm = searchTerm.trim();
            setDebouncedSearchTerm(trimmedTerm);
            setCurrentPage(1);
            if (propOnSearchChange) {
                propOnSearchChange(trimmedTerm);
            }
        }, 500);

        return () => {
            clearTimeout(timer);
        };
    }, [searchTerm, propOnSearchChange]);

    // Fetch orders from API "/order/list"
    useEffect(() => {
        if (!effectiveUserId) {
            return;
        }

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;

        const fetchOrders = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await apiPost({
                    path: '/order/list',
                    requestBody: {
                        user_id: effectiveUserId,
                        page: currentPage,
                        limit: 10,
                        name: debouncedSearchTerm || '',
                        search: debouncedSearchTerm || '',
                    },
                    signal: controller.signal,
                });

                const isSuccess =
                    response?.status === 200 ||
                    response?.status === 201 ||
                    response?.data?.status === 200 ||
                    response?.data?.status === 201;

                if (isSuccess && response?.data?.data) {
                    let rawList = [];
                    if (Array.isArray(response.data.data.data)) {
                        rawList = response.data.data.data;
                    } else if (Array.isArray(response.data.data.orders)) {
                        rawList = response.data.data.orders;
                    } else if (Array.isArray(response.data.data)) {
                        rawList = response.data.data;
                    }

                    const formattedOrders = rawList.map((item) => ({
                        id: item.id,
                        order_id: item.order_id || item.orderId || 'N/A',
                        total: item.total ?? item.totalAmount ?? 0,
                        status: item.status || item.orderStatus || '',
                    }));

                    setOrders(formattedOrders);
                    setTotalPages(
                        response.data.data.totalPages ||
                        (response.data.data.totalOrders ? Math.ceil(response.data.data.totalOrders / 10) : 1)
                    );
                } else {
                    console.error(response?.data?.message || 'Failed to fetch orders.');
                    setError(response?.data?.message || 'Failed to fetch orders.');
                }
            } catch (err) {
                if (axios.isCancel(err) || err.name === 'AbortError' || err.name === 'CanceledError') {
                    return;
                }
                console.error('API Fetch Error:', err);
                setError(err.message || 'An error occurred while fetching orders.');
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchOrders();

        return () => {
            controller.abort();
        };
    }, [effectiveUserId, currentPage, debouncedSearchTerm]);

    const handlePageChange = (event, value) => {
        setCurrentPage(value);
        if (propOnPageChange) {
            propOnPageChange(event, value);
        }
    };

    const handleExport = async () => {
        if (!effectiveUserId) {
            return;
        }

        setIsExporting(true);
        try {
            const response = await apiPost({
                path: '/order/export',
                requestBody: {
                    user_id: effectiveUserId,
                    page: currentPage,
                    limit: 10,
                    name: debouncedSearchTerm || '',
                    search: debouncedSearchTerm || '',
                },
                responseType: 'blob',
            });

            const blob = new Blob([response.data], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'customer_orders.xlsx';
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('API Export Error:', err);
        } finally {
            setIsExporting(false);
        }
    };

    const displayOrders = effectiveUserId ? orders : (propOrders || []);
    const displayCurrentPage = effectiveUserId ? currentPage : (propCurrentPage || 1);
    const displayTotalPages = effectiveUserId ? totalPages : (propTotalPages || 1);
    const isTableLoading = effectiveUserId ? loading : (propLoading || false);

    const formatPrice = (price) => {
        const numPrice = Number(price);
        if (isNaN(numPrice)) return 'N/A';
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(numPrice);
    };

    return (
        <Box sx={{backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2}}>
            <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{marginBottom: 2}}>
                <Grid item xs={12} sm="auto">
                    <Typography variant="h6" color="textPrimary">
                        Customer Orders
                    </Typography>
                </Grid>
                <Grid
                    item
                    xs={12}
                    sm="auto"
                    sx={{
                        display: 'flex',
                        flexDirection: {xs: 'column', sm: 'row'},
                        alignItems: {xs: 'stretch', sm: 'center'},
                        gap: {xs: 1.5, sm: 2},
                    }}
                >
                    <MSearchField
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="Search"
                        fullWidth
                    />
                    <Button
                        variant="outlined"
                        onClick={handleExport}
                        disabled={isExporting || !effectiveUserId}
                        sx={{
                            paddingRight: 2,
                            display: 'flex',
                            height: '36px',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: {xs: '100%', sm: '130px'},
                            flexShrink: 0,
                            fontWeight: theme.typography.button.fontWeight,
                            fontSize: theme.typography.button.fontSize,
                            '&:focus': {outline: 'none'},
                        }}
                    >
                        {isExporting ? (
                            <CircularProgress size={16} sx={{marginRight: 0.5}}/>
                        ) : (
                            <DownloadIcon
                                sx={{
                                    fontSize: '16px',
                                    marginRight: 0.5,
                                    color: 'inherit',
                                    '&:focus': {outline: 'none'},
                                }}
                            />
                        )}
                        {isExporting ? 'Exporting...' : 'Export'}
                    </Button>
                </Grid>
            </Grid>
            <Box sx={{marginTop: 2}}>
                <Box sx={{overflowX: 'auto', borderRadius: 1}}>
                    <table style={{width: '100%', minWidth: '500px', borderCollapse: 'collapse'}}>
                        <thead style={{backgroundColor: '#f4f4f4'}}>
                        <tr>
                            <th
                                style={{
                                    padding: '10px',
                                    paddingLeft: '15px',
                                    fontWeight: 'bold',
                                    textAlign: 'left',
                                    fontSize: theme.typography.body2.fontSize,
                                    width: '15%',
                                }}
                            >
                                SL
                            </th>
                            <th
                                style={{
                                    padding: '10px',
                                    fontWeight: 'bold',
                                    textAlign: 'left',
                                    fontSize: theme.typography.body2.fontSize,
                                    width: '25%',
                                }}
                            >
                                Order ID
                            </th>
                            <th
                                style={{
                                    padding: '10px',
                                    fontWeight: 'bold',
                                    textAlign: 'left',
                                    fontSize: theme.typography.body2.fontSize,
                                    width: '25%',
                                }}
                            >
                                Total
                            </th>
                            <th
                                style={{
                                    padding: '10px',
                                    fontWeight: 'bold',
                                    textAlign: 'left',
                                    fontSize: theme.typography.body2.fontSize,
                                }}
                            >
                                Order Status
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {isTableLoading ? (
                            <tr>
                                <td colSpan="4" style={{textAlign: 'center', padding: '40px'}}>
                                    <CircularProgress/>
                                </td>
                            </tr>
                        ) : displayOrders.length === 0 ? (
                            <tr>
                                <td colSpan="4" style={{textAlign: 'center', padding: '20px'}}>
                                    <Box sx={{textAlign: 'center'}}>
                                        <img
                                            src={NoData}
                                            alt="No Data"
                                            style={{width: '135px', marginBottom: '5px', marginTop: '5px'}}
                                        />
                                        <Typography variant="body2" color="textSecondary">
                                            No Data Found
                                        </Typography>
                                    </Box>
                                </td>
                            </tr>
                        ) : (
                            displayOrders.map((order, index) => (
                                <tr key={order.id || index} style={{'&:hover': {backgroundColor: '#f5f5f5'}}}>
                                    <td
                                        style={{
                                            padding: '20px',
                                            borderBottom: '1px solid #f0f0f0',
                                            fontSize: theme.typography.body2.fontSize,
                                            textAlign: 'left',
                                        }}
                                    >
                                        {(displayCurrentPage - 1) * 10 + index + 1}
                                    </td>
                                    <td
                                        style={{
                                            padding: '12px',
                                            borderBottom: '1px solid #f0f0f0',
                                            fontSize: theme.typography.body2.fontSize,
                                            textAlign: 'left',
                                        }}
                                    >
                                        {order.order_id}
                                    </td>
                                    <td
                                        style={{
                                            padding: '12px',
                                            borderBottom: '1px solid #f0f0f0',
                                            fontSize: theme.typography.body2.fontSize,
                                            textAlign: 'left',
                                        }}
                                    >
                                        {formatPrice(order.total)}
                                    </td>
                                    <td
                                        style={{
                                            padding: '12px',
                                            borderBottom: '1px solid #f0f0f0',
                                            fontSize: theme.typography.body2.fontSize,
                                            textAlign: 'left',
                                        }}
                                    >
                                        <OrderStatusChip status={order.status} />
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                    {!isTableLoading && displayOrders.length > 0 && (
                        <Box sx={{display: 'flex', justifyContent: 'center', mt: 2}}>
                            <Pagination
                                count={displayTotalPages}
                                page={displayCurrentPage}
                                onChange={handlePageChange}
                                color="primary"
                                showFirstButton
                                showLastButton
                                sx={{'& .MuiPagination-ul': {flexWrap: 'wrap', justifyContent: 'center'}}}
                            />
                        </Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

CustomerOrdersTable.propTypes = {
    userId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    orders: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
            order_id: PropTypes.string,
            total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
            status: PropTypes.string,
        })
    ),
    currentPage: PropTypes.number,
    totalPages: PropTypes.number,
    onPageChange: PropTypes.func,
    onSearchChange: PropTypes.func,
    loading: PropTypes.bool,
};

export default CustomerOrdersTable;
