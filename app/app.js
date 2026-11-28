// DealHawk's finder logic: render the deals, run the search box, the
// category / store / discount filters and the sort. No network, no framework —
// the deals come from deals.js, which this module imports.

import { CHECKED_ON, CHECKED_NOTE, DEALS } from './deals.js';

const VERDICT_LABEL = {
  NEWLOW: 'NEW LOW',
  STRONG: 'STRONG',
  GOOD: 'GOOD',
};

const VERDICT_CLASS = {
  NEWLOW: 'badge-newlow',
  STRONG: 'badge-strong',
  GOOD: 'badge-good',
};

const dealsEl = document.getElementById('deals');
const emptyEl = document.getElementById('empty');
const countEl = document.getElementById('result-count');
const searchEl = document.getElementById('search');
const categoryEl = document.getElementById('filter-category');
const storeEl = document.getElementById('filter-store');
const discountEl = document.getElementById('filter-discount');
const sortEl = document.getElementById('sort');

function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

function saving(deal) {
  return deal.usual - deal.sale;
}

function fillSelect(el, values, allLabel) {
  el.innerHTML = '';
  const all = document.createElement('option');
  all.value = '';
  all.textContent = allLabel;
  el.appendChild(all);
  for (const value of values) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    el.appendChild(option);
  }
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const card = document.createElement('article');
  card.className = 'deal';
  card.dataset.id = deal.id;

  const top = document.createElement('div');
  top.className = 'deal-top';
  const store = document.createElement('span');
  store.className = 'store-chip';
  store.textContent = deal.store;
  const badge = document.createElement('span');
  badge.className = 'badge ' + VERDICT_CLASS[deal.verdict];
  badge.textContent = VERDICT_LABEL[deal.verdict];
  top.append(store, badge);

  const title = document.createElement('h2');
  title.textContent = deal.product;

  const prices = document.createElement('div');
  prices.className = 'price-row';
  const sale = document.createElement('span');
  sale.className = 'sale';
  sale.textContent = money(deal.sale);
  const usual = document.createElement('span');
  usual.className = 'usual';
  usual.textContent = money(deal.usual);
  const save = document.createElement('span');
  save.className = 'save';
  save.textContent = 'Save ' + money(saving(deal)) + ' (' + pct + '% off)';
  prices.append(sale, usual, save);

  const note = document.createElement('p');
  note.className = 'deal-note';
  note.textContent = deal.note;

  card.append(top, title, prices, note);

  if (deal.alsoAt.length > 0) {
    const also = document.createElement('p');
    also.className = 'also-at';
    also.textContent = 'Also at: ' + deal.alsoAt.map((a) => a.store + ' ' + money(a.price)).join(' · ');
    card.appendChild(also);
  }

  const meta = document.createElement('p');
  meta.className = 'deal-meta';
  meta.textContent = 'Checked ' + CHECKED_ON + ' · Source: ' + deal.source;
  card.appendChild(meta);

  const link = document.createElement('a');
  link.className = 'store-link';
  link.href = deal.link;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'View at ' + deal.store + ' →';
  card.appendChild(link);

  return card;
}

function currentFilters() {
  return {
    query: searchEl.value.trim().toLowerCase(),
    category: categoryEl.value,
    store: storeEl.value,
    minDiscount: Number(discountEl.value),
    sort: sortEl.value,
  };
}

function matches(deal, f) {
  if (f.category && deal.category !== f.category) return false;
  if (f.store && deal.store !== f.store) return false;
  if (discountPct(deal) < f.minDiscount) return false;
  if (f.query) {
    const haystack = (deal.product + ' ' + deal.store + ' ' + deal.category + ' ' + deal.note).toLowerCase();
    if (!haystack.includes(f.query)) return false;
  }
  return true;
}

function sortDeals(list, mode) {
  const copy = list.slice();
  if (mode === 'discount') copy.sort((a, b) => discountPct(b) - discountPct(a));
  else if (mode === 'saving') copy.sort((a, b) => saving(b) - saving(a));
  else if (mode === 'price') copy.sort((a, b) => a.sale - b.sale);
  else if (mode === 'newlow') {
    copy.sort((a, b) => {
      const rank = (d) => (d.verdict === 'NEWLOW' ? 0 : d.verdict === 'STRONG' ? 1 : 2);
      return rank(a) - rank(b) || discountPct(b) - discountPct(a);
    });
  }
  return copy;
}

function render() {
  const f = currentFilters();
  const shown = sortDeals(DEALS.filter((d) => matches(d, f)), f.sort);
  dealsEl.innerHTML = '';
  for (const deal of shown) dealsEl.appendChild(dealCard(deal));
  emptyEl.hidden = shown.length > 0;
  countEl.textContent =
    shown.length === DEALS.length
      ? 'Showing all ' + DEALS.length + ' deals — checked ' + CHECKED_ON
      : 'Showing ' + shown.length + ' of ' + DEALS.length + ' deals';
}

function renderSummary() {
  const totalSaving = DEALS.reduce((sum, d) => sum + saving(d), 0);
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const newLows = DEALS.filter((d) => d.verdict === 'NEWLOW').length;
  document.getElementById('stat-deals').textContent = String(DEALS.length);
  document.getElementById('stat-stores').textContent = String(stores);
  document.getElementById('stat-savings').textContent = money(totalSaving);
  document.getElementById('stat-newlows').textContent = String(newLows);
}

function init() {
  fillSelect(categoryEl, [...new Set(DEALS.map((d) => d.category))].sort(), 'All categories');
  fillSelect(storeEl, [...new Set(DEALS.map((d) => d.store))].sort(), 'All stores');
  for (const el of [searchEl, categoryEl, storeEl, discountEl, sortEl]) {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  }
  renderSummary();
  render();
  // Keep the check note in the DOM for shoppers who want the fine print.
  document.querySelector('.method-note').textContent = CHECKED_NOTE + ' DealHawk is an independent finder and is not affiliated with Amazon, Best Buy, Target or Walmart.';
}

init();
