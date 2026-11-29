export function compact(n) {
  if (n == null || Number.isNaN(n)) return "–";
  const a = Math.abs(n);
  // French conventions: decimal comma, k / M / Md suffixes.
  const fr = (s) => s.replace(".", ",");
  if (a >= 1e9) return fr((n / 1e9).toFixed(a >= 1e11 ? 0 : 1).replace(/\.0$/, "")) + "\u00a0Md";
  if (a >= 1e6) return fr((n / 1e6).toFixed(a >= 1e8 ? 0 : 1)) + "\u00a0M";
  if (a >= 1e3) return fr((n / 1e3).toFixed(a >= 1e5 ? 0 : 1).replace(/\.0$/, "")) + "\u00a0k";
  return String(Math.round(n));
}

// "usd" is the data contract's currency format id; the amounts here are euros.
export const money = (n) => (n == null ? "–" : compact(n) + "\u00a0€");
export const dollars = (n) => (n == null ? "–" : Math.round(n).toLocaleString("fr-FR") + "\u00a0€");
export const int = (n) => (n == null ? "–" : Math.round(n).toLocaleString("fr-FR"));
export const pct = (x, d = 1) => (x == null ? "–" : (x * 100).toFixed(d).replace(".", ",") + "\u00a0%");

export function yieldValue(y, v) {
  return y.unit === "usd" || y.unit === "eur" ? money(v) : compact(v);
}

export function popShort(n) {
  if (n >= 1e7) return Math.round(n / 1e6) + "M";
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(".", ",") + "M";
  return Math.round(n / 1e3) + "k";
}

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
