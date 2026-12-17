import { apiPost } from "../api/apiManager.js";

class TemplateService {
    // The remote backend database only seeds templates 1, 2, and 3.
    // Any template_id >= 4 causes the backend to fail foreign key validation with 404 "Template not found.".
    // static getValidBackendTemplateId(template_id) {
    //     const idNum = Number(template_id);
    //     if (idNum === 1 || idNum === 2 || idNum === 3 || idNum === 4 || idNum === 5) {
    //         return idNum;
    //     }
    //     // Map 4, 5, etc. to 1 so the backend DB record exists and succeeds
    //     return 1;
    // }

    static async templateSave({ name, path, vendor_id, preview_image, notes, components, template_id }) {
        const safeTemplateId =
            template_id !== undefined && template_id !== null && template_id !== ""
                ? template_id
                : undefined;

        const requestBody = {
            name: name,
            path: path,
            vendor_id: vendor_id,
            preview_image: preview_image,
            notes: notes,
            components: components,
        };

        if (safeTemplateId !== undefined) {
            requestBody.template_id = safeTemplateId;
        }

        const response = await apiPost({
            path: "template-page/create",
            requestBody,
        });
        return response;
    }

    static async templateView({ vendor_id, path }) {
        const response = await apiPost({
            path: "/template-page/view",
            requestBody: {
                vendor_id: vendor_id,
                path: path,
            }
        })
        return response
    }

    static async templateGet({ page = 1, limit = 10, search = "" }) {
        const response = await apiPost({
            path: "/template/list",
            requestBody: {
                page: page,
                limit: limit,
                search: search,
                isActive: "true"
            }
        })
        return response.data
    }

    static async setTemplate({ vendor_id, template_id }) {
        const response = await apiPost({
            path: "/vendor/set-template",
            requestBody: {
                vendor_id: vendor_id,
                template_id: template_id,
            }
        })
        return response
    }

    static async getBanners({ shop_id, vendor_id }) {
        const response = await apiPost({
            path: '/shop-banner/list',
            requestBody: {
                is_active: true,
                shop_id,
                vendor_id,
                page: 1,
                limit: 10
            },
        });
        return response
    }

    static getBannerImageUrl(name) {
        return `${import.meta.env.VITE_BASE_URL}/media/${encodeURIComponent(name)}?type=banner`;
    }

    // Template CRUD Operations (Admin protected)
    static async createTemplate({ template_code, template_id, name, description, demo_template_url, image }) {
        const formData = new FormData();
        const code = template_code || template_id;
        if (code) {
            formData.append("template_code", code);
        }
        formData.append("name", name);
        if (description) {
            formData.append("description", description);
        }
        if (demo_template_url) {
            formData.append("demo_template_url", demo_template_url);
        }
        if (image) {
            formData.append("image", image);
        }

        const response = await apiPost({
            path: "/template/create",
            requestBody: formData,
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response;
    }

    static async listTemplates({ page = 1, limit = 10, search = "", isActive } = {}) {
        const requestBody = {
            page: Number(page) || 1,
            limit: Number(limit) || 10,
        };
        if (search && search.trim() !== "") {
            requestBody.search = search.trim();
        }
        if (typeof isActive === "boolean") {
            requestBody.isActive = isActive;
        }

        const response = await apiPost({
            path: "/template/list",
            requestBody,
        });
        return response;
    }

    static async viewTemplate({ id, template_code, template_id }) {
        const requestBody = {};
        const code = template_code || template_id;
        if (code) {
            requestBody.template_code = code;
        } else if (id !== undefined && id !== null) {
            requestBody.id = Number(id);
        }

        const response = await apiPost({
            path: "/template/view",
            requestBody,
        });
        return response;
    }

    static async updateTemplate({ id, template_code, template_id, name, description, demo_template_url, isActive, image }) {
        const code = template_code !== undefined && template_code !== null ? template_code : template_id;
        if (image instanceof File) {
            const formData = new FormData();
            formData.append("id", id);
            if (code !== undefined && code !== null && String(code).trim() !== "") {
                formData.append("template_code", String(code).trim());
            }
            if (name !== undefined && name !== null) {
                formData.append("name", name);
            }
            if (description !== undefined && description !== null) {
                formData.append("description", description);
            }
            if (demo_template_url !== undefined && demo_template_url !== null) {
                formData.append("demo_template_url", demo_template_url);
            }
            if (typeof isActive === "boolean") {
                formData.append("isActive", isActive);
            }
            formData.append("image", image);

            const response = await apiPost({
                path: "/template/update",
                requestBody: formData,
                headers: { "Content-Type": "multipart/form-data" },
            });
            return response;
        } else {
            const requestBody = {
                id: Number(id),
            };
            if (code !== undefined && code !== null && String(code).trim() !== "") {
                requestBody.template_code = String(code).trim();
            }
            if (name !== undefined && name !== null) {
                requestBody.name = name;
            }
            if (description !== undefined && description !== null) {
                requestBody.description = description;
            }
            if (demo_template_url !== undefined && demo_template_url !== null) {
                requestBody.demo_template_url = demo_template_url;
            }
            if (typeof isActive === "boolean") {
                requestBody.isActive = isActive;
            }

            const response = await apiPost({
                path: "/template/update",
                requestBody,
            });
            return response;
        }
    }

    static async updateTemplateStatus({ id, isActive }) {
        const response = await apiPost({
            path: "/template/status/update",
            requestBody: {
                id: Number(id),
                isActive: Boolean(isActive),
            },
        });
        return response;
    }

    static async deleteTemplate({ id, template_code, template_id }) {
        const requestBody = {};
        const code = template_code || template_id;
        if (code) {
            requestBody.template_code = code;
        } else if (id !== undefined && id !== null) {
            requestBody.id = Number(id);
        }

        const response = await apiPost({
            path: "/template/delete",
            requestBody,
        });
        return response;
    }

    static getTemplateImageUrl(imageFileName) {
        if (!imageFileName) return "";
        if (imageFileName.startsWith("http://") || imageFileName.startsWith("https://") || imageFileName.startsWith("blob:") || imageFileName.startsWith("data:")) {
            return imageFileName;
        }
        return `${import.meta.env.VITE_BASE_URL}/media/${imageFileName}?type=template`;
    }

}

export default TemplateService
