// HomeLedger views: one render function per page plus its event wiring.
// Each render takes ctx = { state, monthLabel, rerender } and returns HTML.
// Wiring runs after the HTML is in the page; mutations call ctx.rerender().
// main.js imports this file; this file never imports main.js (no cycle).

import { CATEGORIES, INCOME, MONTHS, GUIDE_TIPS, money, money0, pct, esc } from './data.js';
import { donutChart, barChart, trendChart } from './charts.js';
import {
  totals, categorySpent, overBudget, weeklySpending,
  addExpense, updateExpense, deleteExpense, setPlanned,
  addToGoal, addGoal, deleteGoal, setBillPaid, resetAll,
} from './store.js';

function statTile(label, value, sub) {
  return '<div class="tile"><div class="tile-label">' + esc(label) + '</div>' +
    '<div class="tile-value">' + esc(value) + '</div>' +
    (sub ? '<div class="tile-sub">' + esc(sub) + '</div>' : '') + '</div>';
}

function monthName(state) {
  const m = MONTHS.find((x) => x.id === state.month);
  return m ? m.label : 'November 2026';
}

// ---------------- Dashboard ----------------
export function dashboardHTML(ctx) {
  const t = totals(ctx.state);
  const over = overBudget(ctx.state);
  const cats = CATEGORIES.map((c) => ({ label: c.name, value: categorySpent(ctx.state, c.id) }))
    .sort((a, b) => b.value - a.value);
  const top5 = cats.slice(0, 5);
  const other = cats.slice(5).reduce((s, x) => s + x.value, 0);
  const segs = top5.concat(other > 0 ? [{ label: 'Other', value: other }] : []);
  const spentPct = t.planned > 0 ? t.spent / t.planned : 0;
  const weeks = weeklySpending(ctx.state);
  const unpaid = ctx.state.bills.filter((b) => !b.paid).sort((a, b) => a.day - b.day).slice(0, 3);
  const notice = over.length
    ? '<div class="notice" id="over-notice"><strong>Over budget this month:</strong> ' +
      over.map((o) => esc(o.name) + ' ' + money(o.over) + ' over').join(', ') +
      ' — <a href="#/planner">adjust the plan</a>.</div>'
    : '<div class="notice ok" id="over-notice">Every category is inside its plan this month. Nice work.</div>';
  const legend = segs.map((s, i) => {
    const colors = ['#1d4d3b', '#e8a13a', '#2e7d6b', '#5b8fa8', '#8a5a7a', '#b9b2a4'];
    return '<li><span class="swatch" style="background:' + colors[i % colors.length] + '"></span>' +
      esc(s.label) + ' — <strong>' + money(s.value) + '</strong></li>';
  }).join('');
  const bills = unpaid.map((b) => '<li><span>' + esc(b.name) + ' — due ' + monthName(ctx.state).split(' ')[0] + ' ' + b.day + '</span><strong>' + money(b.amount) + '</strong></li>').join('');
  return '' +
    '<section class="hero"><h1>Your money, on one page — ' + esc(monthName(ctx.state)) + '</h1>' +
    '<p class="hero-sub">The Alvarez household: Maya (school nurse) &amp; Jon (electrician), two kids (8 and 11). ' +
    'Every figure below is real, and every control on this site works — try one.</p>' +
    '<div class="hero-figures"><div><span>Income</span><strong id="stat-income">' + money(t.income) + '</strong></div>' +
    '<div><span>Spent so far</span><strong id="stat-spent">' + money(t.spent) + '</strong></div>' +
    '<div><span>Left</span><strong id="stat-left">' + money(t.remaining) + '</strong></div></div></section>' +
    notice +
    '<div class="tiles">' +
    statTile('Income', money(t.income), '5 sources') +
    statTile('Planned', money(t.planned), '10 categories') +
    statTile('Spent', money(t.spent), pct(spentPct) + ' of plan') +
    statTile('Unassigned', money(t.unplanned), 'still needs a job') +
    '</div>' +
    '<div class="grid-2">' +
    '<section class="card" id="donut-wrap"><h2>Where the money went</h2>' + donutChart(segs, 220, spentPct) +
    '<ul class="legend">' + legend + '</ul></section>' +
    '<section class="card"><h2>Weekly spending</h2>' + trendChart(weeks) +
    '<p class="muted">Four weeks of November. The first week carries the mortgage; the rest is groceries, bills and life.</p></section>' +
    '</div>' +
    '<section class="card"><h2>Budget vs actual</h2>' +
    barChart(CATEGORIES.map((c) => ({ label: c.name, planned: Number(ctx.state.planned[c.id] || 0), spent: categorySpent(ctx.state, c.id) }))) +
    '</section>' +
    '<div class="grid-2">' +
    '<section class="card"><h2>Savings goals</h2><p><strong>' + money(t.goalsSaved) + '</strong> saved of ' + money(t.goalsTarget) + ' across ' + ctx.state.goals.length + ' goals. <a href="#/goals">See goals</a></p></section>' +
    '<section class="card"><h2>Next bills to pay</h2><ul class="bill-mini">' + (bills || '<li>Nothing due — all bills paid.</li>') + '</ul><p><a href="#/bills">All bills &amp; calendar</a></p></section>' +
    '</div>';
}
export function wireDashboard() { /* dashboard has no forms; links only */ }

// ---------------- Planner ----------------
export function plannerHTML(ctx) {
  const t = totals(ctx.state);
  const needsIds = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
  const wantsIds = ['dining', 'fun', 'clothes'];
  const sumIds = (ids) => ids.reduce((s, id) => s + Number(ctx.state.planned[id] || 0), 0);
  const needs = sumIds(needsIds);
  const wants = sumIds(wantsIds);
  const save = Number(ctx.state.planned.savings || 0);
  const rows = CATEGORIES.map((c) => {
    const spent = categorySpent(ctx.state, c.id);
    return '<tr><td>' + esc(c.name) + '</td>' +
      '<td><input type="number" min="0" step="1" data-cat="' + c.id + '" value="' + Number(ctx.state.planned[c.id] || 0) + '" aria-label="Planned amount for ' + esc(c.name) + '"></td>' +
      '<td>' + money(spent) + '</td>' +
      '<td>' + (spent > Number(ctx.state.planned[c.id] || 0) ? '<span class="over">' + money(spent - Number(ctx.state.planned[c.id] || 0)) + ' over</span>' : money(Number(ctx.state.planned[c.id] || 0) - spent) + ' left') + '</td></tr>';
  }).join('');
  const incomeRows = INCOME.map((x) => '<tr><td>' + esc(x.source) + '</td><td>' + money(x.amount) + '</td></tr>').join('');
  return '' +
    '<h1>Budget planner — ' + esc(monthName(ctx.state)) + '</h1>' +
    '<p class="lede">Give every dollar a job before the month spends it. Change any planned amount — the total updates as you type.</p>' +
    '<div class="tiles">' +
    statTile('Income', money(t.income), '5 sources') +
    statTile('Planned', money(t.planned), '10 categories') +
    statTile('Unassigned', money(t.unplanned), 'give it a job') +
    statTile('Spent so far', money(t.spent), 'of ' + money(t.planned) + ' planned') +
    '</div>' +
    '<section class="card"><h2>50 / 30 / 20 — target vs planned</h2>' +
    '<table class="table"><thead><tr><th>Bucket</th><th>Planned</th><th>Target (50/30/20)</th></tr></thead><tbody>' +
    '<tr><td>Needs</td><td>' + money(needs) + '</td><td>' + money0(t.income * 0.5) + '</td></tr>' +
    '<tr><td>Wants</td><td>' + money(wants) + '</td><td>' + money0(t.income * 0.3) + '</td></tr>' +
    '<tr><td>Savings &amp; debt</td><td>' + money(save) + '</td><td>' + money0(t.income * 0.2) + '</td></tr>' +
    '</tbody></table>' +
    '<p class="muted">Honest note: this plan is needs-heavy (mortgage and groceries) and ' + money(t.unplanned) + ' is still unassigned. That is fine — unassigned is a decision waiting to happen, not a mistake.</p></section>' +
    '<section class="card"><h2>Income</h2><table class="table"><thead><tr><th>Source</th><th>Amount</th></tr></thead><tbody>' + incomeRows +
    '<tr class="total-row"><td>Total income</td><td>' + money(t.income) + '</td></tr></tbody></table></section>' +
    '<section class="card"><h2>Plan by category</h2>' +
    '<table class="table"><thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<p>Total planned: <strong id="plan-total">' + money(t.planned) + '</strong> &nbsp;·&nbsp; Unassigned: <strong id="plan-unassigned">' + money(t.unplanned) + '</strong></p>' +
    '<p><button id="save-plan" class="btn">Save plan</button> <button id="reset-plan" class="btn ghost">Reset to example plan</button> <span id="plan-msg" class="msg" role="status"></span></p></section>' +
    '<section class="card"><h2>Planned vs spent</h2>' +
    barChart(CATEGORIES.map((c) => ({ label: c.name, planned: Number(ctx.state.planned[c.id] || 0), spent: categorySpent(ctx.state, c.id) }))) +
    '</section>';
}
export function wirePlanner(ctx) {
  const inputs = Array.from(document.querySelectorAll('input[data-cat]'));
  const totalEl = document.getElementById('plan-total');
  const unEl = document.getElementById('plan-unassigned');
  const msg = document.getElementById('plan-msg');
  const refresh = () => {
    const planned = inputs.reduce((s, el) => s + (Number(el.value) || 0), 0);
    const income = totals(ctx.state).income;
    if (totalEl) totalEl.textContent = money(planned);
    if (unEl) unEl.textContent = money(income - planned);
  };
  inputs.forEach((el) => el.addEventListener('input', refresh));
  const saveBtn = document.getElementById('save-plan');
  if (saveBtn) saveBtn.addEventListener('click', () => {
    inputs.forEach((el) => setPlanned(ctx.state, el.dataset.cat, el.value));
    ctx.rerender();
    const m = document.getElementById('plan-msg');
    if (m) m.textContent = 'Plan saved.';
  });
  const resetBtn = document.getElementById('reset-plan');
  if (resetBtn) resetBtn.addEventListener('click', () => {
    CATEGORIES.forEach((c) => setPlanned(ctx.state, c.id, c.planned));
    ctx.rerender();
    const m = document.getElementById('plan-msg');
    if (m) m.textContent = 'Example plan restored.';
  });
}

// ---------------- Expenses ----------------
export function expensesHTML(ctx) {
  const t = totals(ctx.state);
  const biggest = ctx.state.expenses.slice().sort((a, b) => b.amount - a.amount)[0];
  const biggestCat = CATEGORIES.map((c) => ({ name: c.name, spent: categorySpent(ctx.state, c.id) })).sort((a, b) => b.spent - a.spent)[0];
  const options = CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('');
  const rows = ctx.state.expenses.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((e) => {
    const cat = CATEGORIES.find((c) => c.id === e.category);
    return '<tr data-row="' + e.id + '" data-cat="' + e.category + '"><td>' + esc(e.date) + '</td><td>' + esc(e.desc) + '</td>' +
      '<td>' + esc(cat ? cat.name : e.category) + '</td><td>' + money(e.amount) + '</td>' +
      '<td>' + esc(e.note || '') + '</td>' +
      '<td><button class="btn small" data-edit="' + e.id + '">Edit</button> <button class="btn small ghost" data-del="' + e.id + '">Delete</button></td></tr>';
  }).join('');
  return '' +
    '<h1>Expenses — ' + esc(monthName(ctx.state)) + '</h1>' +
    '<p class="lede">Every dollar out, with its date and category. Add one, fix one, or filter the list.</p>' +
    '<div class="tiles">' +
    statTile('Spent', money(t.spent), ctx.state.expenses.length + ' expenses') +
    statTile('Biggest category', esc(biggestCat.name), money(biggestCat.spent)) +
    statTile('Biggest single expense', esc(biggest.desc), money(biggest.amount)) +
    '</div>' +
    '<section class="card"><h2>Add an expense</h2>' +
    '<form id="exp-form" class="form-grid">' +
    '<label>Description <input id="f-desc" required maxlength="80" placeholder="e.g. GreenMart weekly shop"></label>' +
    '<label>Amount ($) <input id="f-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>' +
    '<label>Date <input id="f-date" type="date" value="2026-11-26" required></label>' +
    '<label>Category <select id="f-cat">' + options + '</select></label>' +
    '<label>Note <input id="f-note" maxlength="120" placeholder="Optional note"></label>' +
    '<div><button class="btn" type="submit" id="exp-submit">Add expense</button> <button class="btn ghost" type="button" id="exp-cancel" hidden>Cancel edit</button></div>' +
    '<span id="exp-msg" class="msg" role="status"></span></form></section>' +
    '<section class="card"><h2>All expenses (<span id="exp-count">' + ctx.state.expenses.length + '</span>)</h2>' +
    '<p><label class="inline-label">Filter by category: <select id="exp-filter"><option value="">All categories</option>' + options + '</select></label></p>' +
    '<table class="table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Note</th><th></th></tr></thead>' +
    '<tbody id="exp-body">' + rows + '</tbody></table></section>' +
    '<section class="card"><h2>Share of plan by category</h2>' +
    donutChart(CATEGORIES.map((c) => ({ label: c.name, value: categorySpent(ctx.state, c.id) })).filter((x) => x.value > 0), 200, t.planned > 0 ? t.spent / t.planned : 0) +
    '</section>';
}
export function wireExpenses(ctx) {
  let editing = null;
  const form = document.getElementById('exp-form');
  const msg = document.getElementById('exp-msg');
  const cancelBtn = document.getElementById('exp-cancel');
  const submitBtn = document.getElementById('exp-submit');
  const readForm = () => ({
    desc: document.getElementById('f-desc').value.trim(),
    amount: Number(document.getElementById('f-amount').value),
    date: document.getElementById('f-date').value,
    category: document.getElementById('f-cat').value,
    note: document.getElementById('f-note').value.trim(),
  });
  if (form) form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const v = readForm();
    if (!v.desc || !(v.amount > 0) || !v.date) { if (msg) msg.textContent = 'Description, amount and date are required.'; return; }
    const wasEditing = editing;
    if (editing) { updateExpense(ctx.state, editing, v); }
    else { addExpense(ctx.state, v); }
    editing = null;
    if (submitBtn) submitBtn.textContent = 'Add expense';
    if (cancelBtn) cancelBtn.hidden = true;
    ctx.rerender();
    const m = document.getElementById('exp-msg');
    if (m) m.textContent = wasEditing ? 'Expense updated.' : 'Expense added.';
  });
  if (cancelBtn) cancelBtn.addEventListener('click', () => {
    editing = null;
    form.reset();
    submitBtn.textContent = 'Add expense';
    cancelBtn.hidden = true;
  });
  document.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    const e = ctx.state.expenses.find((x) => x.id === btn.dataset.edit);
    if (!e) return;
    editing = e.id;
    document.getElementById('f-desc').value = e.desc;
    document.getElementById('f-amount').value = e.amount;
    document.getElementById('f-date').value = e.date;
    document.getElementById('f-cat').value = e.category;
    document.getElementById('f-note').value = e.note || '';
    submitBtn.textContent = 'Save changes';
    cancelBtn.hidden = false;
    document.getElementById('f-desc').focus();
  }));
  document.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    if (window.confirm('Delete this expense?')) { deleteExpense(ctx.state, btn.dataset.del); ctx.rerender(); }
  }));
  const filter = document.getElementById('exp-filter');
  if (filter) filter.addEventListener('change', () => {
    const cat = filter.value;
    let shown = 0;
    document.querySelectorAll('#exp-body tr').forEach((tr) => {
      const show = !cat || tr.dataset.cat === cat;
      tr.style.display = show ? '' : 'none';
      if (show) shown += 1;
    });
    const count = document.getElementById('exp-count');
    if (count) count.textContent = String(shown);
  });
}

// ---------------- Goals ----------------
function monthsUntil(due, fromMonth) {
  const [y, m] = fromMonth.split('-').map(Number);
  const [dy, dm] = due.split('-').map(Number);
  return Math.max(1, (dy - y) * 12 + (dm - m));
}
export function goalsHTML(ctx) {
  const t = totals(ctx.state);
  const emergency = ctx.state.goals[0];
  const monthsToEmergency = emergency ? Math.ceil((emergency.target - emergency.saved) / Math.max(1, emergency.monthly || 1)) : 0;
  const cards = ctx.state.goals.map((g) => {
    const funded = g.target > 0 ? g.saved / g.target : 0;
    const need = Math.max(0, g.target - g.saved);
    const perMonth = need / monthsUntil(g.due, ctx.state.month);
    return '<article class="goal-card"><h3>' + esc(g.name) + '</h3>' +
      '<p class="goal-figures"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' · ' + pct(funded) + ' funded</p>' +
      '<div class="progress"><div class="progress-fill" style="width:' + Math.min(100, Math.round(funded * 100)) + '%"></div></div>' +
      '<p class="muted">Due ' + esc(g.due) + ' · ' + money(perMonth) + '/month to reach it' + (g.note ? ' · ' + esc(g.note) : '') + '</p>' +
      '<p><label class="inline-label">Add $ <input type="number" min="1" step="1" data-goal="' + g.id + '" placeholder="50" aria-label="Add dollars to ' + esc(g.name) + '"></label> ' +
      '<button class="btn small" data-add-goal="' + g.id + '">Add</button> ' +
      '<button class="btn small ghost" data-del-goal="' + g.id + '">Remove</button></p></article>';
  }).join('');
  return '' +
    '<h1>Savings goals — ' + esc(monthName(ctx.state)) + '</h1>' +
    '<p class="lede">Four goals, one household. Add money as it arrives — the bars move straight away.</p>' +
    '<div class="tiles">' +
    statTile('Total saved', money(t.goalsSaved), 'of ' + money(t.goalsTarget)) +
    statTile('Still to save', money(t.goalsLeft), ctx.state.goals.length + ' goals') +
    statTile('Emergency fund', monthsToEmergency + ' mo to full', 'at ' + money(emergency ? emergency.monthly : 0) + '/month') +
    '</div>' +
    '<div class="goal-grid">' + cards + '</div>' +
    '<section class="card"><h2>Start a new goal</h2>' +
    '<form id="new-goal-form" class="form-grid">' +
    '<label>Goal name <input id="g-name" required maxlength="60" placeholder="e.g. New sofa"></label>' +
    '<label>Target ($) <input id="g-target" type="number" min="1" step="1" required placeholder="500"></label>' +
    '<label>Due date <input id="g-due" type="date" value="2027-06-30" required></label>' +
    '<label>Monthly amount ($) <input id="g-monthly" type="number" min="0" step="1" placeholder="50"></label>' +
    '<label>Note <input id="g-note" maxlength="120" placeholder="Optional note"></label>' +
    '<div><button class="btn" type="submit">Create goal</button></div>' +
    '<span id="goal-msg" class="msg" role="status"></span></form></section>';
}
export function wireGoals(ctx) {
  document.querySelectorAll('[data-add-goal]').forEach((btn) => btn.addEventListener('click', () => {
    const input = document.querySelector('input[data-goal="' + btn.dataset.addGoal + '"]');
    const amount = Number(input ? input.value : 0);
    if (amount > 0) { addToGoal(ctx.state, btn.dataset.addGoal, amount); ctx.rerender(); }
  }));
  document.querySelectorAll('[data-del-goal]').forEach((btn) => btn.addEventListener('click', () => {
    if (window.confirm('Remove this goal?')) { deleteGoal(ctx.state, btn.dataset.delGoal); ctx.rerender(); }
  }));
  const form = document.getElementById('new-goal-form');
  if (form) form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = document.getElementById('g-name').value.trim();
    const target = Number(document.getElementById('g-target').value);
    const due = document.getElementById('g-due').value;
    if (!name || !(target > 0) || !due) return;
    addGoal(ctx.state, {
      name,
      target,
      due,
      monthly: Number(document.getElementById('g-monthly').value) || 0,
      note: document.getElementById('g-note').value.trim(),
    });
    ctx.rerender();
    const m = document.getElementById('goal-msg');
    if (m) m.textContent = 'Goal created.';
  });
}

// ---------------- Bills ----------------
export function billsHTML(ctx) {
  const t = totals(ctx.state);
  const sorted = ctx.state.bills.slice().sort((a, b) => a.day - b.day);
  const unpaid = sorted.filter((b) => !b.paid);
  const paid = sorted.filter((b) => b.paid);
  const row = (b) => '<li class="bill-row"><span><strong>' + esc(b.name) + '</strong> — due ' + monthName(ctx.state).split(' ')[0] + ' ' + b.day + '</span>' +
    '<span><strong>' + money(b.amount) + '</strong> ' +
    (b.paid
      ? '<button class="btn small ghost" data-bill="' + b.id + '" data-paid="false">Undo</button>'
      : '<button class="btn small" data-bill="' + b.id + '" data-paid="true">Mark paid</button>') + '</span></li>';
  return '' +
    '<h1>Bills &amp; calendar — ' + esc(monthName(ctx.state)) + '</h1>' +
    '<p class="lede">Nine bills this month, in due-date order. Mark each paid as it clears.</p>' +
    '<div class="tiles">' +
    statTile('Month total', money(t.billsTotal), ctx.state.bills.length + ' bills') +
    statTile('Paid', money(t.billsPaid), paid.length + ' of ' + ctx.state.bills.length + ' paid') +
    statTile('Still due', money(t.billsDue), unpaid.length + ' unpaid') +
    '</div>' +
    '<section class="card"><h2>Still to pay (' + unpaid.length + ')</h2>' +
    '<ul class="bill-list">' + (unpaid.map(row).join('') || '<li>Nothing due — all bills paid.</li>') + '</ul></section>' +
    '<section class="card"><h2>Paid (' + paid.length + ')</h2>' +
    '<ul class="bill-list">' + (paid.map(row).join('') || '<li>No bills paid yet.</li>') + '</ul></section>';
}
export function wireBills(ctx) {
  document.querySelectorAll('[data-bill]').forEach((btn) => btn.addEventListener('click', () => {
    setBillPaid(ctx.state, btn.dataset.bill, btn.dataset.paid === 'true');
    ctx.rerender();
  }));
}

// ---------------- Guide ----------------
export function guideHTML(ctx) {
  const tips = GUIDE_TIPS.map((tip, i) => '<li><strong>' + (i + 1) + '. ' + esc(tip.title) + '</strong> — ' + esc(tip.body) + '</li>').join('');
  const t = totals(ctx.state);
  return '' +
    '<h1>Money guide — ' + esc(monthName(ctx.state)) + '</h1>' +
    '<p class="lede">Eight habits that keep a household budget working, and the 50/30/20 rule applied to this household.</p>' +
    '<section class="card"><h2>8 tips that actually work</h2><ol class="tips" id="guide-tips">' + tips + '</ol></section>' +
    '<section class="card"><h2>50 / 30 / 20, applied here</h2>' +
    '<table class="table"><thead><tr><th>Bucket</th><th>This household plans</th><th>50/30/20 target</th></tr></thead><tbody>' +
    '<tr><td>Needs</td><td>$3,755</td><td>' + money0(t.income * 0.5) + '</td></tr>' +
    '<tr><td>Wants</td><td>$570</td><td>' + money0(t.income * 0.3) + '</td></tr>' +
    '<tr><td>Savings</td><td>$900</td><td>' + money0(t.income * 0.2) + '</td></tr>' +
    '</tbody></table>' +
    '<p class="muted">Needs run high here because the mortgage and groceries are fixed costs. Wants are low — the family cooks most nights. The gap is the $3,826 still unassigned: send it to savings before lifestyle absorbs it.</p></section>' +
    '<section class="card"><h2>Start here, in 4 steps</h2><ol class="steps">' +
    '<li>List your income — <a href="#/planner">see the planner</a>.</li>' +
    '<li>Give every dollar a job — <a href="#/planner">set the plan</a>.</li>' +
    '<li>Record spending as it happens — <a href="#/expenses">add an expense</a>.</li>' +
    '<li>Review every Sunday — <a href="#/">check the dashboard</a>.</li></ol></section>' +
    '<section class="card"><h2>Start over</h2><p>Restore the Alvarez example household exactly as it was handed to you.</p>' +
    '<p><button id="reset-all" class="btn">Reset all example data</button> <span id="reset-msg" class="msg" role="status"></span></p></section>';
}
export function wireGuide(ctx) {
  const btn = document.getElementById('reset-all');
  if (btn) btn.addEventListener('click', () => {
    if (window.confirm('Reset all data to the example household? Your changes will be lost.')) {
      resetAll();
      ctx.state = loadFresh();
      ctx.rerender();
      const m = document.getElementById('reset-msg');
      if (m) m.textContent = 'Example data restored.';
    }
  });
  function loadFresh() {
    // Re-read the stored state after resetAll() rewrote it.
    try {
      const raw = localStorage.getItem('homeledger-v1');
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return ctx.state;
  }
}
