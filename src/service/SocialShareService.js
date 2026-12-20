/**
 * SocialShareService.js
 *
 * Official Meta JavaScript SDK / Graph API v21.0 integration for Facebook Page &
 * Instagram Professional account publishing, plus WhatsApp Web share helpers.
 *
 * Note: Meta App credentials (APP_SECRET) are never stored or used on the frontend.
 * Only a public Meta App ID (`VITE_META_APP_ID` or `VITE_FACEBOOK_APP_ID`) is read
 * from Vite environment variables when configured.
 */

const GRAPH_API_VERSION = "v21.0";
const GRAPH_API_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;
const FB_SDK_SCRIPT_ID = "facebook-jssdk";

const FACEBOOK_SCOPES = ["pages_show_list", "pages_read_engagement", "pages_manage_posts"];
const INSTAGRAM_SCOPES = [
  ...FACEBOOK_SCOPES,
  "instagram_basic",
  "instagram_content_publish",
];

let sdkInitPromise = null;
let initializedAppId = null;

export function getMetaAppId() {
  return String(
    import.meta.env.VITE_META_APP_ID || import.meta.env.VITE_FACEBOOK_APP_ID || ""
  ).trim();
}

export function stripHtmlToPlainText(raw) {
  if (!raw || typeof raw !== "string") return "";
  if (typeof window !== "undefined" && typeof DOMParser !== "undefined") {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  }
  return raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function truncateText(text, maxLength = 500) {
  if (!text || text.length <= maxLength) return text || "";
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  const boundary = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${boundary.trim()}...`;
}

export function isPublicHttpUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host !== "localhost" && host !== "127.0.0.1" && host !== "0.0.0.0";
  } catch {
    return false;
  }
}

export function isValidProductImageUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed === "/no-image.png" ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return false;
  }
  return trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/");
}

/**
 * Builds the seller's public storefront product URL using the app's existing
 * `VITE_CUSTOMER_URL` + shop slug convention when slug metadata is available.
 */
export function buildProductShareUrl({ product, shopSlug }) {
  if (!product) return "";
  const directUrl = product.productUrl || product.publicUrl || product.url || "";
  if (isPublicHttpUrl(directUrl)) {
    return directUrl.trim();
  }

  const effectiveShopSlug = String(product.shop?.slug || shopSlug || "").trim();
  const productSlug = String(product.slug || product.details?.slug || "").trim();
  const productId = product.id;

  if (!effectiveShopSlug) return "";

  const customerUrl = import.meta.env.VITE_CUSTOMER_URL || "https://shopbuddy.lk/";
  let protocol = "https:";
  let host = "shopbuddy.lk";
  try {
    const parsed = new URL(customerUrl);
    protocol = parsed.protocol || "https:";
    host = parsed.host || "shopbuddy.lk";
  } catch {
    // Keep safe defaults if VITE_CUSTOMER_URL is malformed
  }

  if (productSlug && productId) {
    return `${protocol}//${effectiveShopSlug}.${host}/products/${encodeURIComponent(productSlug)}/${encodeURIComponent(productId)}`;
  }
  if (productId) {
    return `${protocol}//${effectiveShopSlug}.${host}/products/${encodeURIComponent(productId)}`;
  }
  return `${protocol}//${effectiveShopSlug}.${host}`;
}

export function buildShareContent({
  title,
  shortDescription,
  description,
  formattedPrice,
  imageUrl,
  productUrl,
}) {
  const safeTitle = String(title || "Product").trim();
  const cleanShort = stripHtmlToPlainText(shortDescription);
  const cleanLong = stripHtmlToPlainText(description);
  const rawDescription = cleanShort || cleanLong || "";

  const whatsappDescription = truncateText(rawDescription, 450);
  const socialDescription = truncateText(rawDescription, 900);

  const safeImageUrl = isValidProductImageUrl(imageUrl) ? imageUrl.trim() : "";

  const whatsappLines = [
    `Product Name: ${safeTitle}`,
    formattedPrice ? `Price: ${formattedPrice}` : null,
    whatsappDescription ? `Description: ${whatsappDescription}` : null,
    productUrl ? `Product Link: ${productUrl}` : null,
    !productUrl && isPublicHttpUrl(safeImageUrl) ? `Product Image: ${safeImageUrl}` : null,
  ].filter(Boolean);

  const socialLines = [
    safeTitle,
    formattedPrice ? `Price: ${formattedPrice}` : null,
    socialDescription || null,
    productUrl ? `Shop now: ${productUrl}` : null,
  ].filter(Boolean);

  return {
    title: safeTitle,
    price: formattedPrice || "",
    description: socialDescription,
    imageUrl: safeImageUrl,
    productUrl: productUrl || "",
    whatsappMessage: whatsappLines.join("\n\n"),
    facebookMessage: socialLines.join("\n\n"),
    instagramCaption: truncateText(socialLines.join("\n\n"), 2150),
  };
}

export function buildWhatsAppWebUrl(message) {
  const encodedMessage = encodeURIComponent(message || "");
  if (
    typeof navigator !== "undefined" &&
    /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent || "")
  ) {
    return `https://api.whatsapp.com/send?text=${encodedMessage}`;
  }
  return `https://web.whatsapp.com/send?text=${encodedMessage}`;
}

export function buildFacebookWebSharerUrl(productUrl) {
  if (!productUrl) return "";
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`;
}

/**
 * Lazily loads and initializes the official Meta Facebook JavaScript SDK.
 */
export function loadFacebookSdk(appId = getMetaAppId()) {
  if (!appId) {
    return Promise.reject(
      new Error("Meta App ID (VITE_META_APP_ID) is not configured.")
    );
  }
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.reject(new Error("Facebook SDK requires a browser environment."));
  }

  if (window.FB && initializedAppId === appId) {
    return Promise.resolve(window.FB);
  }

  if (sdkInitPromise && initializedAppId === appId) {
    return sdkInitPromise;
  }

  initializedAppId = appId;
  sdkInitPromise = new Promise((resolve, reject) => {
    const finishInit = () => {
      try {
        window.FB.init({
          appId,
          cookie: true,
          xfbml: false,
          version: GRAPH_API_VERSION,
        });
        resolve(window.FB);
      } catch (err) {
        sdkInitPromise = null;
        reject(err);
      }
    };

    if (window.FB) {
      finishInit();
      return;
    }

    window.fbAsyncInit = finishInit;

    const existing = document.getElementById(FB_SDK_SCRIPT_ID);
    if (existing) return;

    const script = document.createElement("script");
    script.id = FB_SDK_SCRIPT_ID;
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      sdkInitPromise = null;
      reject(
        new Error(
          "Could not load Facebook SDK. Please check your network or disable script blockers."
        )
      );
    };
    document.head.appendChild(script);
  });

  return sdkInitPromise;
}

export async function getFacebookLoginStatus(appId = getMetaAppId()) {
  const FB = await loadFacebookSdk(appId);
  return new Promise((resolve) => {
    FB.getLoginStatus((response) => {
      if (response?.status === "connected" && response.authResponse?.accessToken) {
        resolve({
          connected: true,
          authResponse: response.authResponse,
        });
      } else {
        resolve({ connected: false, authResponse: null });
      }
    });
  });
}

export async function loginWithFacebook({ includeInstagram = false, appId = getMetaAppId() } = {}) {
  const FB = await loadFacebookSdk(appId);
  const requestedScopes = includeInstagram ? INSTAGRAM_SCOPES : FACEBOOK_SCOPES;

  return new Promise((resolve, reject) => {
    FB.login(
      (response) => {
        if (!response?.authResponse?.accessToken) {
          reject(new Error("Facebook authentication was cancelled or did not complete."));
          return;
        }
        resolve(response.authResponse);
      },
      {
        scope: requestedScopes.join(","),
        return_scopes: true,
      }
    );
  });
}

export async function logoutFromFacebook(appId = getMetaAppId()) {
  if (!appId || typeof window === "undefined" || !window.FB) return;
  const FB = await loadFacebookSdk(appId);
  return new Promise((resolve) => {
    FB.getLoginStatus((statusRes) => {
      if (statusRes?.status === "connected") {
        FB.logout(() => resolve());
      } else {
        resolve();
      }
    });
  });
}

function formatMetaGraphError(graphErr, fallbackMessage) {
  if (!graphErr) return new Error(fallbackMessage);
  const code = graphErr.code;
  const subcode = graphErr.error_subcode;
  const userMessage = graphErr.error_user_msg || graphErr.message;

  const err = new Error(
    code === 190
      ? "Your Meta access token has expired or is invalid. Please reconnect your Facebook account."
      : code === 10 || code === 200
      ? `Missing Meta API permissions${userMessage ? `: ${userMessage}` : ". Please reconnect and approve the required Page/Instagram permissions."}`
      : userMessage || fallbackMessage
  );
  err.metaCode = code;
  err.metaSubcode = subcode;
  err.isTokenExpired = code === 190;
  return err;
}

async function callGraphApi(url, options = {}) {
  const response = await fetch(url, options);
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || data?.error) {
    throw formatMetaGraphError(
      data?.error,
      `Meta Graph API request failed (${response.status}).`
    );
  }
  return data;
}

/**
 * Fetches the authenticated Meta user, their managed Facebook Pages (with Page tokens),
 * and any linked Instagram Professional (Business / Creator) accounts.
 */
export async function fetchConnectedMetaAssets(userAccessToken) {
  if (!userAccessToken) {
    throw new Error("Missing Meta user access token.");
  }

  const [meRes, accountsRes] = await Promise.all([
    callGraphApi(
      `${GRAPH_API_BASE}/me?fields=id,name&access_token=${encodeURIComponent(userAccessToken)}`
    ),
    callGraphApi(
      `${GRAPH_API_BASE}/me/accounts?fields=${encodeURIComponent(
        "id,name,access_token,picture{url},instagram_business_account{id,username,name,profile_picture_url}"
      )}&access_token=${encodeURIComponent(userAccessToken)}`
    ),
  ]);

  const pages = Array.isArray(accountsRes?.data)
    ? accountsRes.data.map((page) => ({
        id: page.id,
        name: page.name,
        accessToken: page.access_token,
        pictureUrl: page.picture?.data?.url || "",
        instagramAccount: page.instagram_business_account
          ? {
              id: page.instagram_business_account.id,
              username: page.instagram_business_account.username,
              name: page.instagram_business_account.name || page.instagram_business_account.username,
              profilePictureUrl: page.instagram_business_account.profile_picture_url || "",
              pageId: page.id,
              pageName: page.name,
              pageAccessToken: page.access_token,
            }
          : null,
      }))
    : [];

  const instagramAccounts = pages
    .map((p) => p.instagramAccount)
    .filter(Boolean);

  return {
    user: meRes,
    pages,
    instagramAccounts,
  };
}

function getImageExtensionFromMime(mimeType = "") {
  const normalized = String(mimeType).toLowerCase();
  if (normalized.includes("png")) return "png";
  if (normalized.includes("webp")) return "webp";
  if (normalized.includes("gif")) return "gif";
  return "jpg";
}

export async function fetchImageAsFile(imageUrl) {
  const response = await fetch(imageUrl, { mode: "cors" });
  if (!response.ok) {
    throw new Error(`Failed to fetch product image (${response.status}).`);
  }
  const blob = await response.blob();
  if (!blob || blob.size === 0) {
    throw new Error("Product image is empty.");
  }
  const mimeType =
    blob.type && blob.type.startsWith("image/") ? blob.type : "image/jpeg";
  const ext = getImageExtensionFromMime(mimeType);
  return new File([blob], `product-image.${ext}`, { type: mimeType });
}

/**
 * Publishes a product post to a Facebook Page via the official Meta Graph API.
 * When a product image is present, uploads the image binary directly (`source` via
 * `multipart/form-data` to `/{pageId}/photos`) along with the product caption,
 * falling back to `url` on `/{pageId}/photos` if browser CORS blocks fetching the
 * image bytes. Only uses `/{pageId}/feed` when the product has no image.
 */
export async function publishToFacebookPage({
  pageId,
  pageAccessToken,
  message,
  imageUrl,
  link,
}) {
  if (!pageId || !pageAccessToken) {
    throw new Error("Please select a connected Facebook Page before posting.");
  }
  if (!String(message || "").trim()) {
    throw new Error("Post message cannot be empty.");
  }

  const hasImage = isValidProductImageUrl(imageUrl);
  const hasPublicImage = isPublicHttpUrl(imageUrl);

  if (hasImage) {
    let imageFile = null;
    try {
      imageFile = await fetchImageAsFile(imageUrl);
    } catch {
      imageFile = null;
    }

    if (imageFile) {
      const formData = new FormData();
      formData.append("source", imageFile);
      formData.append("caption", message);
      formData.append("access_token", pageAccessToken);

      const res = await callGraphApi(
        `${GRAPH_API_BASE}/${encodeURIComponent(pageId)}/photos`,
        {
          method: "POST",
          body: formData,
        }
      );
      const postId = res.post_id || res.id;
      return {
        id: postId,
        postUrl: postId ? `https://www.facebook.com/${postId}` : "",
        hasMedia: true,
      };
    }

    if (hasPublicImage) {
      const body = new URLSearchParams({
        url: imageUrl,
        caption: message,
        access_token: pageAccessToken,
      });
      const res = await callGraphApi(
        `${GRAPH_API_BASE}/${encodeURIComponent(pageId)}/photos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
        }
      );
      const postId = res.post_id || res.id;
      return {
        id: postId,
        postUrl: postId ? `https://www.facebook.com/${postId}` : "",
        hasMedia: true,
      };
    }

    throw new Error(
      "Could not read the product image for Facebook upload. Ensure the image is publicly accessible or allows CORS."
    );
  }

  const body = new URLSearchParams({
    message,
    access_token: pageAccessToken,
  });
  if (isPublicHttpUrl(link)) {
    body.set("link", link);
  }

  const res = await callGraphApi(
    `${GRAPH_API_BASE}/${encodeURIComponent(pageId)}/feed`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    }
  );
  const postId = res.id;
  return {
    id: postId,
    postUrl: postId ? `https://www.facebook.com/${postId}` : "",
    hasMedia: false,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Publishes a product image & caption to an Instagram Professional (Business/Creator)
 * account using the official 2-step Instagram Graph API container publishing flow.
 */
export async function publishToInstagramAccount({
  igUserId,
  pageAccessToken,
  imageUrl,
  caption,
}) {
  if (!igUserId || !pageAccessToken) {
    throw new Error("Please connect an eligible Instagram Professional account.");
  }
  if (!isPublicHttpUrl(imageUrl)) {
    throw new Error(
      "Instagram publishing requires a publicly accessible product image URL (HTTP/HTTPS)."
    );
  }

  // Step 1: Create media container
  const createBody = new URLSearchParams({
    image_url: imageUrl,
    caption: String(caption || "").trim(),
    access_token: pageAccessToken,
  });

  const containerRes = await callGraphApi(
    `${GRAPH_API_BASE}/${encodeURIComponent(igUserId)}/media`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: createBody.toString(),
    }
  );

  const creationId = containerRes?.id;
  if (!creationId) {
    throw new Error("Instagram did not return a media container ID.");
  }

  // Step 2: Ensure container is ready before publishing
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const statusRes = await callGraphApi(
      `${GRAPH_API_BASE}/${encodeURIComponent(creationId)}?fields=status_code,status&access_token=${encodeURIComponent(
        pageAccessToken
      )}`
    );
    const code = statusRes?.status_code;
    if (!code || code === "FINISHED" || code === "PUBLISHED") {
      break;
    }
    if (code === "ERROR" || code === "EXPIRED") {
      throw new Error(
        statusRes?.status || "Instagram failed to process the product image."
      );
    }
    await sleep(1000);
  }

  // Step 3: Publish media container
  const publishBody = new URLSearchParams({
    creation_id: creationId,
    access_token: pageAccessToken,
  });
  const publishRes = await callGraphApi(
    `${GRAPH_API_BASE}/${encodeURIComponent(igUserId)}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: publishBody.toString(),
    }
  );

  return {
    id: publishRes?.id || creationId,
  };
}
