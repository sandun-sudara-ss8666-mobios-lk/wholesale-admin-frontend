import {apiPost} from "../api/apiManager.js";

class ReportService {
    static async getReportSummary({
        type,
        vendor_id,
        date_from,
        date_to,
        order_status,
        customer_name,
        product_id,
        product_name,
    }) {
        const requestBody = { type };

        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        if (date_from) requestBody.date_from = date_from;
        if (date_to) requestBody.date_to = date_to;
        if (order_status) requestBody.order_status = order_status;
        if (customer_name) requestBody.customer_name = customer_name;
        if (product_id && product_id !== "All") requestBody.product_id = product_id;
        if (product_name && product_name !== "All" && product_name !== "All Products") {
            requestBody.product_name = product_name;
        }

        const response = await apiPost({
            path: 'vendor-report/summary',
            requestBody,
        });
        return response.data;
    }

    static async getCustomers({page = 1, searchTerm = null, vendor_id, limit = 20}) {
        const requestBody = {
            name: searchTerm,
            page,
            limit,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        const response = await apiPost({
            path: 'user/list',
            requestBody,
        })
        return response.data;
    }

    static async getOrderReports({status, startDate, endDate, vendor_id, customer_name, page = 1}) {
        const requestBody = {
            type: 'ORDER_DETAILS',
            order_status: status,
            customer_name: customer_name,
            page: page,
            limit: 10,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        if (startDate) {
            requestBody.date_from = startDate;
        }
        if (endDate) {
            requestBody.date_to = endDate.includes('T') ? endDate : `${endDate}T23:59:59Z`;
        }
        const response = await apiPost({
            path: 'vendor-report/preview',
            requestBody,
        });
        return response.data;
    }

    static async generateOrderReports({status, startDate, endDate, vendor_id, customer_name}) {
        const requestBody = {
            type: 'ORDER_DETAILS',
            order_status: status,
            customer_name: customer_name,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        if (startDate) {
            requestBody.date_from = startDate;
        }
        if (endDate) {
            requestBody.date_to = endDate.includes('T') ? endDate : `${endDate}T23:59:59Z`;
        }
        return await apiPost({
            path: 'vendor-report/generate',
            requestBody,
            responseType: 'blob',
        });
    }

    static async getProductReports({startDate, endDate, vendor_id, product_name, page = 1 ,limit=10}) {
        const requestBody = {
            type: "PRODUCT_SALES",
            product_name: product_name,
            page: page,
            limit: limit,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        if (startDate) {
            requestBody.date_from = startDate;
        }
        if (endDate) {
            requestBody.date_to = endDate.includes('T') ? endDate : `${endDate}T23:59:59Z`;
        }
        const response = await apiPost({
            path: 'vendor-report/preview',
            requestBody,
        });
        return response.data;
    }

    static async generateProductReports({startDate, endDate, vendor_id, product_name}) {
        const requestBody = {
            type: "PRODUCT_SALES",
            product_name: product_name,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        if (startDate) {
            requestBody.date_from = startDate;
        }
        if (endDate) {
            requestBody.date_to = endDate.includes('T') ? endDate : `${endDate}T23:59:59Z`;
        }
        return await apiPost({
            path: 'vendor-report/generate',
            requestBody,
            responseType: 'blob',
        });
    }

    static async getInventoryReports({startDate, endDate, vendor_id, product_id, product_name, page = 1 ,limit=10}) {
        const requestBody = {
            type: "STOCK_INVENTORY",
            page: page,
            limit: limit,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        if (product_id && product_id !== "All") {
            requestBody.product_id = product_id;
        }
        if (product_name && product_name !== "All" && product_name !== "All Products") {
            requestBody.product_name = product_name;
        }
        if (startDate) {
            requestBody.date_from = startDate;
        }
        if (endDate) {
            requestBody.date_to = endDate.includes('T') ? endDate : `${endDate}T23:59:59Z`;
        }
        const response = await apiPost({
            path: 'vendor-report/preview',
            requestBody,
        });
        return response.data;
    }

    static async generateInventoryReports({startDate, endDate, vendor_id, product_id, product_name}) {
        const requestBody = {
            type: "STOCK_INVENTORY",
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        if (product_id && product_id !== "All") {
            requestBody.product_id = product_id;
        }
        if (product_name && product_name !== "All" && product_name !== "All Products") {
            requestBody.product_name = product_name;
        }
        if (startDate) {
            requestBody.date_from = startDate;
        }
        if (endDate) {
            requestBody.date_to = endDate.includes('T') ? endDate : `${endDate}T23:59:59Z`;
        }
        return await apiPost({
            path: 'vendor-report/generate',
            requestBody,
            responseType: 'blob',
        });
    }

    static async getProducts({searchTerm, vendor_id, page = 1, limit = 10, sortBy, status}) {
        const requestBody = {
            name: searchTerm,
            page,
            limit,
            sort_by: sortBy,
            status,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = vendor_id;
        }
        const response = await apiPost({
            path: 'products/list',
            requestBody,
        })
        return response.data;
    }

    static async getSalesReportPreview({
        date_from,
        date_to,
        vendor_id,
        product_id,
        product_name,
        order_status,
        page = 1,
        limit = 10,
    }) {
        const formattedDateTo = date_to ? (date_to.includes('T') ? date_to : `${date_to}T23:59:59Z`) : date_to;
        const requestBody = {
            type: "SALES",
            date_from,
            date_to: formattedDateTo,
            page,
            limit,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = Number(vendor_id) || vendor_id;
        }
        if (product_id && product_id !== "All") {
            requestBody.product_id = product_id;
        }
        if (product_name && product_name !== "All") {
            requestBody.product_name = product_name;
        }
        if (order_status && order_status !== "ALL") {
            requestBody.order_status = order_status;
        }

        const response = await apiPost({
            path: 'vendor-report/preview',
            requestBody,
        });
        return response.data;
    }

    static async generateSalesReport({
        date_from,
        date_to,
        vendor_id,
        product_id,
        product_name,
        order_status,
    }) {
        const formattedDateTo = date_to ? (date_to.includes('T') ? date_to : `${date_to}T23:59:59Z`) : date_to;
        const requestBody = {
            type: "SALES",
            date_from,
            date_to: formattedDateTo,
        };
        if (vendor_id !== undefined && vendor_id !== null && vendor_id !== "") {
            requestBody.vendor_id = Number(vendor_id) || vendor_id;
        }
        if (product_id && product_id !== "All") {
            requestBody.product_id = product_id;
        }
        if (product_name && product_name !== "All") {
            requestBody.product_name = product_name;
        }
        if (order_status && order_status !== "ALL") {
            requestBody.order_status = order_status;
        }

        return await apiPost({
            path: 'vendor-report/generate',
            requestBody,
            responseType: 'blob',
        });
    }

}

export default ReportService;
