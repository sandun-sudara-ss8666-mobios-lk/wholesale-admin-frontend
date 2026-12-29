export const formatPurchasePrice = value => {
  const number = value === '' || value == null ? NaN : Number(value);
  return Number.isFinite(number) && number >= 0
    ? new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(number) : 'Unavailable';
};

export function purchaseDetails(item, kind = 'subscription') {
  const bundle = kind === 'bundle';
  const rawPrice = bundle ? item.price : item.monthly_price ?? item.price;
  const price = rawPrice === '' || rawPrice == null ? NaN : Number(rawPrice);
  const days = Number(bundle ? item.bundle_package_days : item.subscription_days);
  const benefits = bundle ? [
    [item.product_count, 'additional products'], [item.banner_count, 'additional banners'],
    [item.feature_product_count, 'featured products'], [item.sms_credit_count, 'SMS credits'],
  ].filter(([value]) => Number(value) > 0).map(([value, label]) => `${Number(value).toLocaleString()} ${label}`)
    : (item.features || []).map(feature => feature.display_text?.trim() ||
      (feature.type === 'boolean' ? (feature.value ? feature.name : null) : `${feature.name}: ${feature.value}`)).filter(Boolean);
  return { ...item, kind, title: item.title || item.bundle_package_name || item.subscription_name,
    price, days, benefits, valid: Number.isSafeInteger(Number(item.id)) && Number(item.id) > 0 &&
      Number.isFinite(price) && price >= 0 && (bundle ? days > 0 : days >= 0),
    priceLabel: formatPurchasePrice(price), durationLabel: days > 0 ? `${days} days` : 'No fixed expiry',
    setupPrice: bundle ? 0 : Number(item.setup_price || 0) };
}

export async function findPurchase(post, kind, id, signal) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error('Choose a package before continuing to checkout.');
  const path = kind === 'bundle' ? '/bundle-package/list' : '/subscription-plan/list';
  for (let page = 1; ; page++) {
    const response = await post({ path, requestBody: { page, limit: 100 }, signal });
    const result = response.data?.data;
    if (!Array.isArray(result?.data)) throw new Error('Unable to load the selected package. Please try again.');
    const item = result.data.find(row => Number(row.id) === id);
    if (item) {
      const details = purchaseDetails(item, kind);
      if (!details.valid || item.is_hidden === 'Y' || item.is_active === false) throw new Error('This package is no longer available. Choose another package.');
      return details;
    }
    if (page >= Number(result.totalPages || 1)) throw new Error('This package is no longer available. Choose another package.');
  }
}
