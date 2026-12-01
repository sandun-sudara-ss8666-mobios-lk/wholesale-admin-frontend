export const getShopCurrency = (product) =>
  product?.shop?.display_currency || 'LKR';

export const getProductCurrency = (product) =>
  product?.price_currency || getShopCurrency(product);

export const formatProductMoney = (amount, currency) => {
  if (amount == null || amount === '' || !Number.isFinite(Number(amount))) {
    return 'N/A';
  }
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
  }).format(Number(amount));
};
