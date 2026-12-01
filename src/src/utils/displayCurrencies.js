// Use the runtime's maintained currency catalogue rather than a hand-written list.
const names = new Intl.DisplayNames(['en'], { type: 'currency' });
export const displayCurrencies = Intl.supportedValuesOf('currency').map((code) => ({
  code,
  label: `${code} — ${names.of(code)}`,
}));
