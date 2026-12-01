// Common global/trading currencies, plus LKR and currencies used in this market.
// Server acceptance is authoritative; browser ICU catalogues can include obsolete codes.
const majorCurrencyCodes = [
  "LKR",
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "CHF",
  "CAD",
  "AUD",
  "NZD",
  "CNY",
  "HKD",
  "SGD",
  "INR",
  "AED",
  "SAR",
];
const names = new Intl.DisplayNames(["en"], { type: "currency" });
export function rateCurrencyOptions(supported = []) {
  const accepted = new Set(supported);
  return majorCurrencyCodes
    .filter((code) => accepted.has(code))
    .map((code) => ({
      code,
      label: `${code} — ${names.of(code)}`,
    }));
}
export function rateDraftErrors(draft, supported = []) {
  const accepted = new Set(supported);
  const errors = {};
  for (const [code, value] of Object.entries(draft)) {
    if (!accepted.has(code)) {
      errors[code] =
        "Unsupported currency. Remove this unsaved row and select a supported currency.";
    } else if (
      typeof value !== "string" ||
      value.length > 40 ||
      !/^\d+(\.\d{1,18})?$/.test(value) ||
      Number(value) <= 0 ||
      Number(value) > 1e12
    ) {
      errors[code] = "Enter a positive rate, using up to 18 decimal places.";
    } else if (code === "LKR" && Number(value) !== 1) {
      errors[code] = "The LKR reference rate must remain 1.";
    }
  }
  return errors;
}

export function savedCurrencyOptions(rates = {}) {
  return Object.entries(rates)
    .filter(
      ([code, rate]) =>
        /^[A-Z]{3}$/.test(code) &&
        Number.isFinite(Number(rate)) &&
        Number(rate) > 0,
    )
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([code]) => ({ value: code, label: `${code} — ${names.of(code)}` }));
}
