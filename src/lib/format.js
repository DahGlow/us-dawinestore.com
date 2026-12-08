// Display currency conversion. Prices are stored in the store currency (USD);
// the shopper's chosen currency is applied for display only.
const RATES = { USD: 1, EUR: 0.92, GBP: 0.79, CAD: 1.36, BRL: 5.05 };
let displayCurrency = "USD";

export function setDisplayCurrency(code) {
  displayCurrency = RATES[code] ? code : "USD";
}

export function money(amount, currency = "USD") {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "";
  const target = RATES[displayCurrency] ? displayCurrency : currency;
  const converted = target === "USD" ? value : value * RATES[target];
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: target }).format(converted);
  } catch {
    return `${target} ${converted.toFixed(2)}`;
  }
}

export function discountPercent(price, compareAt) {
  const p = Number(price);
  const c = Number(compareAt);
  if (!Number.isFinite(p) || !Number.isFinite(c) || c <= p) return null;
  return Math.round(((c - p) / c) * 100);
}