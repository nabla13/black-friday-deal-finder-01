// HTML for the deal board. Every value from the data is escaped before it
// reaches the page, so a deal title can never break the markup.

import { VERDICT_LABELS, checkedLabel, dollars, percentOff } from "./verdict.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function dealCard(d) {
  const off = percentOff(d);
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escape(d.store)}</span>
    <span class="verdict verdict-${escape(d.verdict)}">${escape(VERDICT_LABELS[d.verdict])}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="category">${escape(d.category)}</p>
  <p class="price"><strong>${dollars(d.price)}</strong> <s>${dollars(d.was)}</s>
    <span class="off">−${off}%</span></p>
  <p class="save">You save ${dollars(d.was - d.price)}</p>
  <p class="checked">Checked ${checkedLabel(d.checked)}</p>
  <p class="actions">
    <a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
    <a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a>
  </p>
</article>`;
}

export function toolbar(categories, stores, state) {
  const categoryOptions = ["all", ...categories]
    .map((c) => `<option value="${escape(c)}"${c === state.category ? " selected" : ""}>${c === "all" ? "All categories" : escape(c)}</option>`)
    .join("");
  const storeOptions = ["all", ...stores]
    .map((s) => `<option value="${escape(s)}"${s === state.store ? " selected" : ""}>${s === "all" ? "All stores" : escape(s)}</option>`)
    .join("");
  const discountOptions = [0, 25, 40, 50]
    .map(
      (n) =>
        `<option value="${n}"${n === state.minDiscount ? " selected" : ""}>${n === 0 ? "Any discount" : `At least ${n}% off`}</option>`,
    )
    .join("");
  const sortOptions = [
    ["best", "Best verdict first"],
    ["discount", "Biggest % off"],
    ["savings", "Biggest $ saved"],
    ["price-low", "Lowest price"],
    ["price-high", "Highest price"],
  ]
    .map(([v, label]) => `<option value="${v}"${v === state.sort ? " selected" : ""}>${label}</option>`)
    .join("");
  return `<section class="toolbar" aria-label="Find a deal">
  <label class="search">Search
    <input id="search" type="search" placeholder="Try “headphones” or “TV”…" value="${escape(state.query)}">
  </label>
  <label>Category <select id="category">${categoryOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="discount">${discountOptions}</select></label>
  <label>Sort <select id="sort">${sortOptions}</select></label>
</section>`;
}

export function board(list, total, state) {
  const cards = list.map(dealCard).join("");
  const summary =
    list.length === total
      ? `${total} deals, checked 27 Nov 2026`
      : `${list.length} of ${total} deals match`;
  return `<p class="summary" id="summary">${summary}</p>
<div class="grid">${cards || '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>'}</div>`;
}

export function dealDetail(d) {
  const off = percentOff(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store">${escape(d.store)}</span>
    <span class="verdict verdict-${escape(d.verdict)}">${escape(VERDICT_LABELS[d.verdict])}</span>
  </div>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${dollars(d.price)}</strong> <s>${dollars(d.was)}</s>
    <span class="off">−${off}%</span></p>
  <p class="save">You save ${dollars(d.was - d.price)} off the usual price.</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <h2>Is it really a deal?</h2>
  <p class="verdict-note">${escape(d.verdictNote)}</p>
  <p class="actions">
    <a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
  </p>
  <p class="fineprint">Prices move fast on Black Friday — check the store page before you pay. The link opens the store; this site takes nothing from it.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at that address. <a href="#/">See all deals</a>.</p>`;
}
