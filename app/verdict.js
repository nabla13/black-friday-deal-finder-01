// Verdicts and money formatting for the deal board. A verdict is honest, not
// marketing: it rests on the discount and on what the sources actually said.

export const VERDICT_LABELS = {
  "new-low": "New low",
  strong: "Strong price",
  routine: "Routine sale",
};

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function dollars(amount) {
  return `$${Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function checkedLabel(iso) {
  return (
    new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  );
}

export function sortDeals(list, mode) {
  const copy = [...list];
  if (mode === "discount") return copy.sort((a, b) => percentOff(b) - percentOff(a) || a.price - b.price);
  if (mode === "price-low") return copy.sort((a, b) => a.price - b.price);
  if (mode === "price-high") return copy.sort((a, b) => b.price - a.price);
  if (mode === "savings") return copy.sort((a, b) => b.was - b.price - (a.was - a.price));
  // "best" puts new lows first, then the biggest discounts.
  const rank = { "new-low": 0, strong: 1, routine: 2 };
  return copy.sort((a, b) => rank[a.verdict] - rank[b.verdict] || percentOff(b) - percentOff(a));
}

export function filterDeals(list, { query, category, store, minDiscount }) {
  const q = query.trim().toLowerCase();
  return list.filter((d) => {
    if (category !== "all" && d.category !== category) return false;
    if (store !== "all" && d.store !== store) return false;
    if (minDiscount > 0 && percentOff(d) < minDiscount) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
}
