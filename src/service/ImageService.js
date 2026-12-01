import {apiPost} from "../api/apiManager.js";

class ImageService {
    static async uploadImage({file, type}) {
        const formDataLogo = new FormData();
        formDataLogo.append("file", file);
        formDataLogo.append("type", type);

        const responseLogo = await apiPost({
            path: `/media/upload`,
            requestBody: formDataLogo,
            headers: {"Content-Type": "multipart/form-data"},
        });

        if (responseLogo?.data?.status === 201 && responseLogo.data?.data) {
            return responseLogo.data.data;
        } else {
            return null
        }
    }

    static getImage({name, type}) {
        return `${import.meta.env.VITE_BASE_URL}/media/${name}?type=${type}`;
    }
}

export default ImageService;