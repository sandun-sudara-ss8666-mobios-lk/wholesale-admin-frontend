import { apiPost } from "../api/apiManager.js";
import { compressImage } from "../utils/compressImage.js";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
const BLOCKED_EXTENSIONS = ["jfif", "pjp", "pjpec"];
const MAX_DIRECT_UPLOAD_BYTES = 1.8 * 1024 * 1024;
const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024;

function getCleanBaseUrl() {
  const rawBaseUrl = import.meta.env.VITE_BASE_URL || "";
  return rawBaseUrl.trim().replace(/\s+\//g, "/").replace(/\/+$/, "");
}

class ImageService {
  /**
   * Legacy helper preserved for existing callers: returns filename on success or null on failure.
   */
  static async uploadImage({ file, type, vendorId = null }) {
    const formDataLogo = new FormData();
    formDataLogo.append("file", file);
    formDataLogo.append("type", type);

    const uploadPath = vendorId
      ? `/media/upload?vendor_id=${encodeURIComponent(vendorId)}`
      : "/media/upload";

    const responseLogo = await apiPost({
      path: uploadPath,
      requestBody: formDataLogo,
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (
      (responseLogo?.data?.status === 201 || responseLogo?.status === 201) &&
      responseLogo.data?.data
    ) {
      return responseLogo.data.data;
    }
    return null;
  }

  /**
   * Validate, optionally compress, and upload a product image file.
   * Matches backend POST /api/v1/media/upload?vendor_id=... with multipart fields (file, type).
   * Returns both the stored filename and resolved display URL.
   */
  static async uploadProductImage({ file, type = "brand", vendorId = null }) {
    if (!file) {
      throw new Error("No image file selected.");
    }

    const extension = file.name?.split(".").pop()?.toLowerCase() || "";
    if (BLOCKED_EXTENSIONS.includes(extension)) {
      throw new Error("Invalid file type. JFIF, PJP, and PJPEC files are not allowed.");
    }

    const hasValidMime = file.type ? ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase()) : false;
    const hasValidExt = ALLOWED_EXTENSIONS.includes(extension);
    if (!hasValidMime && !(file.type === "" && hasValidExt)) {
      throw new Error("Invalid file type. Only JPG, JPEG, PNG, and WEBP are allowed.");
    }

    if (file.size > MAX_RAW_FILE_BYTES) {
      throw new Error("File is too large. Please upload an image under 10MB.");
    }

    let fileToUpload = file;
    if (file.size > MAX_DIRECT_UPLOAD_BYTES) {
      try {
        fileToUpload = await compressImage(file);
      } catch {
        // Fall back to original file if compression fails and it is within the raw size limit
        fileToUpload = file;
      }
    }

    const formData = new FormData();
    formData.append("file", fileToUpload);
    formData.append("type", type);

    const uploadPath = vendorId
      ? `/media/upload?vendor_id=${encodeURIComponent(vendorId)}`
      : "/media/upload";

    let response;
    try {
      response = await apiPost({
        path: uploadPath,
        requestBody: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });
    } catch (err) {
      const apiMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Image upload failed.";
      throw new Error(apiMsg);
    }

    const isSuccess =
      response?.status === 201 ||
      response?.status === 200 ||
      response?.data?.status === 201 ||
      response?.data?.status === 200;

    const uploadedRef =
      response?.data?.data || response?.data?.url || response?.data?.filename;

    if (isSuccess && uploadedRef) {
      return {
        name: uploadedRef,
        url: ImageService.getImage({ name: uploadedRef, type }),
      };
    }

    throw new Error(response?.data?.message || "Image upload failed.");
  }

  /**
   * Extract the stored filename from a resolved /media/:imgpath URL so the backend
   * receives the bare filename (<= 255 chars) rather than an environment-specific URL.
   * External non-media URLs and bare filenames are returned as-is; blob/data URLs return "".
   */
  static extractImageName(value) {
    if (!value || typeof value !== "string") return "";
    const trimmed = value.trim();
    if (!trimmed || trimmed.startsWith("blob:") || trimmed.startsWith("data:")) {
      return "";
    }

    const mediaMarker = "/media/";
    const markerIndex = trimmed.indexOf(mediaMarker);
    if (markerIndex !== -1) {
      const afterMarker = trimmed.slice(markerIndex + mediaMarker.length);
      const rawFile = afterMarker.split("?")[0].split("#")[0];
      if (rawFile) {
        try {
          return decodeURIComponent(rawFile);
        } catch {
          return rawFile;
        }
      }
    }

    return trimmed;
  }

  /**
   * Resolve a stored filename or existing URL into a displayable media URL.
   */
  static getImage({ name, type = "brand" }) {
    if (!name || typeof name !== "string") return "";
    const trimmed = name.trim();
    if (!trimmed) return "";

    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("data:") ||
      trimmed.startsWith("blob:") ||
      trimmed.startsWith("/default-products/") ||
      trimmed === "/no-image.png"
    ) {
      return trimmed;
    }

    const baseUrl = getCleanBaseUrl();
    if (trimmed.startsWith("/media/")) {
      return `${baseUrl}${trimmed}`;
    }

    return `${baseUrl}/media/${encodeURIComponent(trimmed)}?type=${encodeURIComponent(type)}`;
  }
}

export default ImageService;
