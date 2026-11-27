// Friday Finder: render the board, keep the filters working, and route
// between the list (#/) and one deal (#/deal/<id>). Everything runs from the
// site's own files — no network request is ever made.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with its verdict and source
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./deals.js";
import { filterDeals, sortDeals } from "./verdict.js";
import { board, dealCard, dealDetail, missing, toolbar } from "./views.js";

const app = document.getElementById("app");

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { query: "", category: "all", store: "all", minDiscount: 0, sort: "best" };

function shownDeals() {
  return sortDeals(filterDeals(deals, state), state.sort);
}

function refreshResults() {
  const shown = shownDeals();
  const summary = app.querySelector("#summary");
  if (summary) {
    summary.textContent =
      shown.length === deals.length
        ? `${deals.length} deals, checked 27 Nov 2026`
        : `${shown.length} of ${deals.length} deals match`;
  }
  const grid = app.querySelector(".grid");
  if (grid) {
    grid.innerHTML = shown.length
      ? shown.map(dealCard).join("")
      : '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>';
  }
}

function renderBoard() {
  document.title = "Friday Finder — Black Friday deals, checked";
  app.innerHTML = toolbar(categories, stores, state) + board(shownDeals(), deals.length, state);
  const search = app.querySelector("#search");
  search.addEventListener("input", () => {
    state.query = search.value;
    refreshResults();
    search.focus();
  });
  for (const [id, key, parse] of [
    ["category", "category", (v) => v],
    ["store", "store", (v) => v],
    ["discount", "minDiscount", (v) => Number(v)],
    ["sort", "sort", (v) => v],
  ]) {
    app.querySelector(`#${id}`).addEventListener("change", (event) => {
      state[key] = parse(event.target.value);
      renderBoard();
    });
  }
}

function applyHashFilters() {
  // A filtered board is shareable: #/?q=headphones&category=Audio&store=Amazon
  // &discount=40&sort=discount. Unknown values fall back to the defaults.
  const match = location.hash.match(/^#\/\?(.*)$/);
  if (!match) return;
  const params = new URLSearchParams(match[1]);
  const q = params.get("q");
  if (q !== null) state.query = q;
  const category = params.get("category");
  if (category !== null && (category === "all" || categories.includes(category))) state.category = category;
  const store = params.get("store");
  if (store !== null && (store === "all" || stores.includes(store))) state.store = store;
  const discount = Number(params.get("discount"));
  if ([0, 25, 40, 50].includes(discount)) state.minDiscount = discount;
  const sort = params.get("sort");
  if (["best", "discount", "savings", "price-low", "price-high"].includes(sort)) state.sort = sort;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Friday Finder`;
    app.innerHTML = found ? dealDetail(found) : missing();
  } else {
    applyHashFilters();
    renderBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
