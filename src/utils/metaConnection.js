import dayjs from 'dayjs';

export const REQUIRED_META_PERMISSIONS = [
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_posts',
];

export const REQUIRED_PAGE_TASK = 'CREATE_CONTENT';
export const FACEBOOK_MARKETPLACE_CREATE_URL =
  'https://www.facebook.com/marketplace/create/item';

const META_ERROR_MESSAGES = {
  missing_state:
    'Missing Facebook authorization state. Please click Connect Facebook to try again.',
  invalid_or_expired_state:
    'Your Facebook authorization session expired or was already used. Please try connecting again.',
  vendor_unavailable:
    'Your vendor account is unavailable or suspended and cannot connect a Facebook Page.',
  oauth_denied:
    'Facebook authorization was denied. Please approve access when prompted to continue.',
  missing_code:
    'Facebook did not return an authorization code. Please try connecting again.',
  meta_not_configured:
    'Facebook integration is not configured on the server yet. Please contact support.',
  oauth_exchange_failed:
    'Could not complete Facebook authorization. Please try connecting again.',
};

export function isMainVendorOwner(userData) {
  return Boolean(
    userData &&
      userData.role === 'vendor' &&
      userData.roleType === 'vendor'
  );
}

export function isSafeExternalAuthUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseMetaCallbackParams(searchParams) {
  if (!searchParams) return null;
  const params =
    typeof searchParams === 'string'
      ? new URLSearchParams(searchParams)
      : searchParams;

  const metaStatus = (params.get('meta_status') || '').trim();
  const metaError = (params.get('meta_error') || '').trim();
  const missingRaw = (params.get('missing') || '').trim();

  if (!metaStatus && !metaError) {
    return null;
  }

  if (metaStatus === 'connected') {
    return {
      status: 'connected',
      severity: 'success',
      title: 'Facebook account connected',
      message:
        'Your Facebook account is linked. Select the Facebook Page you want to connect to your store.',
    };
  }

  if (metaStatus === 'cancelled') {
    return {
      status: 'cancelled',
      severity: 'warning',
      title: 'Facebook connection cancelled',
      message:
        'Authorization was cancelled on Facebook. No changes were made to your connection.',
    };
  }

  if (metaError === 'missing_permissions') {
    const missingList = missingRaw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    return {
      status: 'error',
      code: metaError,
      missingPermissions: missingList,
      severity: 'error',
      title: 'Required Facebook permissions were not granted',
      message:
        missingList.length > 0
          ? `Missing required permissions: ${missingList.join(', ')}. Please reconnect and approve all requested permissions.`
          : 'Facebook did not grant all required Page permissions. Please reconnect and approve all requested permissions.',
    };
  }

  const mappedMessage =
    META_ERROR_MESSAGES[metaError] ||
    (metaError
      ? `Facebook connection failed (${metaError}). Please try again.`
      : 'Facebook connection failed. Please try again.');

  return {
    status: 'error',
    code: metaError || 'unknown_error',
    missingPermissions: [],
    severity: 'error',
    title: 'Facebook connection failed',
    message: mappedMessage,
  };
}

export function extractApiErrorMessage(
  error,
  fallback = 'Something went wrong. Please try again.'
) {
  const responseData = error?.response?.data;
  const rawMessage = responseData?.message;

  if (Array.isArray(rawMessage)) {
    const joined = rawMessage
      .map((item) => String(item || '').trim())
      .filter(Boolean)
      .join(', ');
    if (joined) return joined;
  } else if (typeof rawMessage === 'string' && rawMessage.trim()) {
    return rawMessage.trim();
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }

  return fallback;
}

export function isMetaAuthInvalidError(error) {
  return error?.response?.status === 401;
}

export function isPageSelectable(page) {
  return Boolean(
    page &&
      typeof page.id === 'string' &&
      page.id.trim() &&
      page.canCreateContent &&
      !page.connectedToOtherVendor
  );
}

export function getDefaultSelectedPageId(pages) {
  if (!Array.isArray(pages) || pages.length === 0) return '';
  const current = pages.find((page) => page.isSelected && isPageSelectable(page));
  if (current) return current.id;
  const selectable = pages.filter(isPageSelectable);
  if (selectable.length === 1) return selectable[0].id;
  return '';
}

export function formatMetaTimestamp(value) {
  if (!value) return null;
  const parsed = dayjs(value);
  if (!parsed.isValid()) return null;
  return parsed.format('MMM D, YYYY [at] h:mm A');
}

export function isTokenExpired(tokenExpiresAt, nowMs = Date.now()) {
  if (!tokenExpiresAt) return false;
  const expiresMs = new Date(tokenExpiresAt).getTime();
  if (!Number.isFinite(expiresMs)) return false;
  return expiresMs <= nowMs;
}

export function stripHtmlForSocialText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*(p|div|li|h[1-6]|tr)\s*>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function formatMarketplacePriceInput(price) {
  const num = Number(price);
  if (price === null || price === undefined || price === '' || !Number.isFinite(num)) {
    return '';
  }
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

export function formatDisplayPriceWithCurrency(price, currency = 'LKR') {
  const num = Number(price);
  if (price === null || price === undefined || price === '' || !Number.isFinite(num)) {
    return '—';
  }
  const code = String(currency || 'LKR').trim().toUpperCase() || 'LKR';
  return `${code} ${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function isUsableProductImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed === '/no-image.png' ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return false;
  }
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  );
}

export function buildMarketplaceListingDraft({
  product,
  shopSlug = '',
  buildStorefrontUrl,
}) {
  if (!product) {
    return {
      title: '',
      priceInput: '',
      formattedPrice: '—',
      currency: 'LKR',
      description: '',
      images: [],
      primaryImageUrl: '',
      storefrontUrl: '',
    };
  }

  const title = String(product.title || '').trim();
  const effectivePrice =
    product.sellingPrice !== undefined &&
    product.sellingPrice !== null &&
    product.sellingPrice !== ''
      ? product.sellingPrice
      : product.suggestedRetail;
  const currency = String(
    product.priceCurrency || product.details?.price_currency || 'LKR'
  )
    .trim()
    .toUpperCase();

  const cleanShort = stripHtmlForSocialText(product.shortDescription);
  const cleanLong = stripHtmlForSocialText(product.description);
  const description = cleanLong || cleanShort || '';

  const images = Array.isArray(product.images)
    ? Array.from(new Set(product.images.filter(isUsableProductImageUrl)))
    : [];

  let storefrontUrl = '';
  if (
    product.published &&
    typeof buildStorefrontUrl === 'function' &&
    shopSlug &&
    product.listingId
  ) {
    const path = product.listingSlug
      ? `products/${encodeURIComponent(product.listingSlug)}/${encodeURIComponent(
          product.listingId
        )}`
      : `products/${encodeURIComponent(product.listingId)}`;
    storefrontUrl = buildStorefrontUrl(shopSlug, path) || '';
  }

  return {
    title,
    priceInput: formatMarketplacePriceInput(effectivePrice),
    formattedPrice: formatDisplayPriceWithCurrency(effectivePrice, currency),
    currency,
    description,
    images,
    primaryImageUrl: images[0] || '',
    storefrontUrl,
  };
}

export function indexPostsByProductId(posts) {
  const map = {};
  if (!Array.isArray(posts)) return map;
  for (const post of posts) {
    if (post && typeof post.productId === 'string' && post.productId) {
      map[post.productId] = post;
    }
  }
  return map;
}

export function getImageDownloadFilename(title, imageUrl) {
  const slugBase = String(title || 'product')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  const safeBase = slugBase || 'product';
  const cleanUrl = String(imageUrl || '').split('?')[0].split('#')[0];
  const match = cleanUrl.match(/\.(jpe?g|png|webp|gif)$/i);
  const ext = match ? match[1].toLowerCase().replace('jpeg', 'jpg') : 'jpg';
  return `${safeBase}.${ext}`;
}

