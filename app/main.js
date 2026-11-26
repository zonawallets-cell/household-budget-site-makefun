// HomeLedger router: hash routes, month picker, render loop.
// main.js imports views.js; views.js never imports main.js (no cycle) —
// pages get a ctx object carrying a rerender callback instead.

import { MONTHS, DEFAULT_MONTH } from './data.js';
import { loadState, saveState } from './store.js';
import * as views from './views.js';

const ROUTES = {
  '': { html: views.dashboardHTML, wire: views.wireDashboard, name: 'Dashboard' },
  planner: { html: views.plannerHTML, wire: views.wirePlanner, name: 'Budget Planner' },
  expenses: { html: views.expensesHTML, wire: views.wireExpenses, name: 'Expenses' },
  goals: { html: views.goalsHTML, wire: views.wireGoals, name: 'Savings Goals' },
  bills: { html: views.billsHTML, wire: views.wireBills, name: 'Bills & Calendar' },
  guide: { html: views.guideHTML, wire: views.wireGuide, name: 'Money Guide' },
};

let state = loadState();

function currentRoute() {
  const h = window.location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[h] ? h : '';
}

function render() {
  const route = currentRoute();
  const page = ROUTES[route];
  const app = document.getElementById('app');
  if (!app) return; // shell not ready yet (should not happen after DOM load)
  const ctx = {
    state,
    monthLabel: monthLabel(),
    rerender: () => { state = loadState(); render(); },
  };
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  const title = document.getElementById('page-title');
  if (title) title.textContent = page.name + ' — HomeLedger';
  app.innerHTML = page.html(ctx);
  page.wire(ctx);
  window.scrollTo(0, 0);
}

function monthLabel() {
  const m = MONTHS.find((x) => x.id === state.month);
  return m ? m.label : 'November 2026';
}

function initMonthPicker() {
  const sel = document.getElementById('month-picker');
  if (!sel) return;
  sel.value = state.month || DEFAULT_MONTH;
  sel.addEventListener('change', () => {
    state.month = sel.value;
    saveState(state);
    render();
  });
}

initMonthPicker();
window.addEventListener('hashchange', render);
render();
