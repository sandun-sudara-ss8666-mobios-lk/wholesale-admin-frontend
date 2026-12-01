const formatters = new Map();

export function formatProductPrice(product) {
  const price = product?.unit_price;
  if (price == null || price === '' || !Number.isFinite(Number(price))) return 'N/A';
  const currency = product.price_currency || product.shop?.display_currency || 'LKR';
  if (!formatters.has(currency)) {
    formatters.set(currency, new Intl.NumberFormat('en-LK', {
      style: 'currency', currency, currencyDisplay: 'code',
      minimumFractionDigits: 2, maximumFractionDigits: 2,
    }));
  }
  return formatters.get(currency).format(Number(price));
}
