import {apiPost} from "../api/apiManager.js";

class VendorService {

    // static async register({r})
    static async view({vendor_id,}) {
        const response = await apiPost({
            path: 'vendor/view',
            requestBody: {
                id: vendor_id,
            }
        })
        return response.data;
    }


    static async slugValidation({shop_name}) {
        const response = await apiPost({
            path: '/shop/validate-slug',
            requestBody: {
                slug: shop_name,
            }
        })
        return response.data;
    }
}

export default VendorService;