import {apiPost} from "../api/apiManager.js";

class OrderService {
    static async exportOrderDetails({searchTerm, user_id, vendor_id, shop_id, sub_admin_id, order_type, status, date_from, date_to}) {
        return await apiPost({
            path: "/order/export",
            requestBody: {
                name: searchTerm || "",
                user_id,
                vendor_id,
                shop_id,
                sub_admin_id,
                order_type,
                status: status,
                date_from,
                date_to,
            },
            responseType: 'blob',
        })
    }
}

export default OrderService
