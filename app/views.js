// BudgetNest views (views.js) — one render function per hash route.
// Each view returns HTML for #app; main.js wires up the controls after render.

import { CATEGORIES, actualByCategory, categoryColor, categoryName, money, totalSpent, totalTarget } from './data.js';
import { drawDonut, drawPlanBars } from './charts.js';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function renderDashboard(state) {
  const actual = actualByCategory(state);
  const spent = totalSpent(state);
  const planned = totalTarget(state);
  const left = state.income - spent;
  const saveRate = state.income > 0 ? Math.round(((state.income - spent) / state.income) * 100) : 0;
  const nestTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const nestTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const nestPct = nestTarget > 0 ? Math.round((nestTotal / nestTarget) * 100) : 0;
  const recent = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const slices = CATEGORIES.filter((c) => actual[c.id] > 0).map((c) => ({ label: c.name, value: actual[c.id], color: c.color }));
  const over = CATEGORIES.filter((c) => actual[c.id] > state.targets[c.id]);

  return `
  <h1>Good morning, ${esc(state.household)} 🪺</h1>
  <p class="lede">Here is ${esc(state.month)} at a glance: what came in, what went out, and how the nest egg is growing. Everything below is editable — add an expense or change a target and the numbers move.</p>
  <section class="cards" aria-label="Month summary">
    <div class="card"><div class="label">Income</div><div class="big">${money(state.income)}</div><div class="sub">${esc(state.incomeNote)}</div></div>
    <div class="card"><div class="label">Spent so far</div><div class="big">${money(spent)}</div><div class="sub">of ${money(planned)} planned</div></div>
    <div class="card"><div class="label">Left to spend</div><div class="big">${money(left)}</div><div class="sub ${left >= 0 ? 'good' : 'warn'}">${left >= 0 ? 'On track — ' + saveRate + '% of income unspent' : 'Over income this month'}</div></div>
    <div class="card"><div class="label">Nest egg</div><div class="big">${money(nestTotal)}</div><div class="sub ${nestPct >= 50 ? 'good' : ''}">${nestPct}% of ${money(nestTarget)} in goals</div></div>
  </section>
  ${over.length ? `<p class="notice" style="margin-top:16px">⚠️ Over budget in ${over.map((c) => esc(c.name)).join(', ')} — see the <a href="#/planner">Planner</a> to rebalance.</p>` : `<p class="notice" style="margin-top:16px">✅ Every category is within its plan this month. Nice nesting!</p>`}
  <div class="grid-2">
    <section class="panel"><h2>Where the money went</h2>
      <canvas class="chart" id="donut" role="img" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${slices.map((s) => `<li><span><span class="dot" style="background:${s.color}"></span>${esc(s.label)}</span><strong>${money(s.value)}</strong></li>`).join('')}</ul>
    </section>
    <section class="panel"><h2>Recent expenses</h2>
      <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>
      ${recent.map((e) => `<tr><td>${esc(e.date)}</td><td>${esc(e.note)}</td><td>${esc(categoryName(e.category))}</td><td class="num">${money(e.amount)}</td></tr>`).join('')}
      </tbody></table>
      <p style="margin-top:12px"><a href="#/expenses">See all ${state.expenses.length} expenses →</a></p>
    </section>
    <section class="panel wide"><h2>The nest egg — ${nestPct}% feathered</h2>
      <div class="nest" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<span class="egg ${i < Math.round(nestPct / 10) ? 'lit' : ''}">🥚</span>`).join('')}</div>
      <p class="lede">${money(nestTotal)} saved toward ${money(nestTarget)} across ${state.goals.length} goals. Each egg is 10% of the way there.</p>
      <p><a href="#/goals">Open savings goals →</a></p>
    </section>
  </div>`;
}

export function afterDashboard(state) {
  const actual = actualByCategory(state);
  const canvas = document.getElementById('donut');
  if (canvas) {
    drawDonut(canvas, CATEGORIES.filter((c) => actual[c.id] > 0).map((c) => ({ label: c.name, value: actual[c.id], color: c.color })));
  }
}

export function renderPlanner(state) {
  const actual = actualByCategory(state);
  const rows = CATEGORIES.map((c) => {
    const plan = Number(state.targets[c.id]) || 0;
    const spent = actual[c.id] || 0;
    const diff = plan - spent;
    const pct = plan > 0 ? Math.min(100, Math.round((spent / plan) * 100)) : 0;
    return { ...c, plan, spent, diff, pct };
  });
  const planned = totalTarget(state);
  const spent = totalSpent(state);
  return `
  <h1>Budget planner — ${esc(state.month)}</h1>
  <p class="lede">Set a target for each category, then watch actual spending fill the bar. Targets save automatically in this browser. Planned total: <strong>${money(planned)}</strong> against income of <strong>${money(state.income)}</strong> — that leaves <strong>${money(state.income - planned)}</strong> unassigned.</p>
  <section class="panel"><h2>Targets vs actual</h2>
    <canvas class="chart" id="planbars" role="img" aria-label="Bar chart comparing planned and actual spending per category"></canvas>
  </section>
  <section class="panel">
    <form id="planner-form">
    <table><thead><tr><th>Category</th><th class="num">Target</th><th class="num">Spent</th><th class="num">Left</th><th>Progress</th><th>Status</th></tr></thead><tbody>
    ${rows.map((r) => `<tr class="${r.spent > r.plan ? 'over' : ''}"><td><span class="dot" style="display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:8px;background:${r.color}"></span>${esc(r.name)}</td>
      <td class="num">$<input type="number" min="0" step="1" value="${r.plan}" data-target="${r.id}" style="width:84px" aria-label="Target for ${esc(r.name)}"></td>
      <td class="num">${money(r.spent)}</td><td class="num">${money(r.diff)}</td>
      <td><div class="bar-track"><div class="bar-fill ${r.spent > r.plan ? 'over' : ''}" style="width:${r.pct}%"></div></div></td>
      <td>${r.spent > r.plan ? '<span class="pill over">Over</span>' : '<span class="pill">On track</span>'}</td></tr>`).join('')}
    </tbody></table>
    <p style="margin-top:14px"><button type="submit">Save targets</button> <span id="planner-saved" class="sub"></span></p>
    </form>
    <p class="lede">Rule of thumb: the 50/30/20 rule — about 50% of income on needs, 30% on wants, 20% on savings. This household plans ${Math.round(((state.targets.housing + state.targets.groceries + state.targets.transport + state.targets.utilities + state.targets.health) / state.income) * 100)}% needs, ${Math.round(((state.targets.dining + state.targets.entertainment + state.targets.clothing) / state.income) * 100)}% wants, ${Math.round((state.targets.savings / state.income) * 100)}% savings.</p>
  </section>`;
}

export function afterPlanner(state) {
  const actual = actualByCategory(state);
  const canvas = document.getElementById('planbars');
  if (canvas) {
    drawPlanBars(canvas, CATEGORIES.map((c) => ({ label: c.name, planned: Number(state.targets[c.id]) || 0, actual: actual[c.id] || 0, color: c.color })));
  }
}

export function renderExpenses(state) {
  const sorted = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date));
  const total = totalSpent(state);
  return `
  <h1>Expenses — ${esc(state.month)}</h1>
  <p class="lede">${state.expenses.length} expenses recorded, totalling <strong>${money(total)}</strong>. Add what you spend as you go; deleting a mistake is one tap.</p>
  <section class="panel"><h2>Add an expense</h2>
    <form id="expense-form"><div class="row">
      <label>Date <input type="date" name="date" value="2026-11-28" required></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      <label>What was it? <input type="text" name="note" placeholder="e.g. Weekly shop — market" required maxlength="80"></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
    </div><button type="submit">Add expense</button></form>
  </section>
  <section class="panel"><h2>All expenses</h2>
    <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
    ${sorted.map((e) => `<tr><td>${esc(e.date)}</td><td>${esc(e.note)}</td><td><span class="dot" style="display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:8px;background:${categoryColor(e.category)}"></span>${esc(categoryName(e.category))}</td><td class="num">${money(e.amount)}</td><td><button class="danger" data-delete="${e.id}">Delete</button></td></tr>`).join('')}
    </tbody></table>
  </section>`;
}

export function renderGoals(state) {
  const total = state.goals.reduce((s, g) => s + g.saved, 0);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals — the nest egg</h1>
  <p class="lede">Every dollar saved is an egg in the nest. <strong>${money(total)}</strong> saved toward <strong>${money(target)}</strong> across ${state.goals.length} goals. Add money whenever you can — even $25 a week becomes $1,300 in a year.</p>
  <div class="grid-2">
  ${state.goals.map((g) => {
    const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
    const eggs = Math.round(pct / 10);
    return `<section class="panel" style="margin-top:0"><h2>${esc(g.name)}</h2>
      <div class="nest" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<span class="egg ${i < eggs ? 'lit' : ''}">🥚</span>`).join('')}</div>
      <p><strong>${money(g.saved)}</strong> of ${money(g.target)} — <strong>${pct}%</strong> · ${money(Math.max(0, g.target - g.saved))} to go</p>
      <div class="bar-track"><div class="bar-fill ${pct >= 100 ? '' : 'amber'}" style="width:${pct}%"></div></div>
      <p class="sub">${esc(g.note)}</p>
      <form class="goal-form" data-goal="${g.id}"><div class="row">
        <label>Add savings ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
      </div><button type="submit" class="small">Add to this goal</button></form>
    </section>`;
  }).join('')}
  </div>
  <section class="panel"><h2>Start a new goal</h2>
    <form id="goal-new-form"><div class="row">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="800" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>
    </div><button type="submit">Create goal</button></form>
  </section>`;
}

export function renderTips() {
  const tips = [
    { title: 'Shop with a list, eat what you buy', save: 'Saves ~$120 / month', body: 'Plan five dinners before the weekly shop and buy only what the list asks for. Households waste about a fifth of the food they buy — a list is the cheapest habit there is.' },
    { title: 'Pay yourself first', save: 'Builds the nest egg automatically', body: 'Move savings out on payday, before spending starts — even $200 a month. What stays in the current account gets spent; what leaves on payday gets saved.' },
    { title: 'The 24-hour rule for wants', save: 'Cuts impulse buys by a third', body: 'Want something that is not on the list? Wait a day. If you still want it tomorrow and it fits the month, buy it. Most wants fade overnight.' },
    { title: 'Audit the subscriptions', save: 'Often $30–$60 / month found', body: 'List every monthly subscription — streaming, apps, gym, boxes. Cancel anything unused in the last month; you can always rejoin later.' },
    { title: 'Cook once, eat twice', save: 'Saves ~$90 / month', body: 'Double the batch and freeze half. A second home-cooked dinner costs a fraction of a takeaway and takes five minutes to reheat on a busy night.' },
    { title: 'Set a weekly cash envelope', save: 'Keeps groceries on plan', body: 'Take the grocery budget out in cash each Monday. When the envelope is empty, the week is done — no topping up from the card.' },
    { title: 'Compare energy tariffs yearly', save: 'Often $150+ / year', body: 'Tariffs creep up quietly. One comparison a year, and a call to your provider asking to match a better offer, usually pays off.' },
    { title: 'The 50/30/20 starting point', save: 'A plan that actually fits', body: 'Aim for 50% needs, 30% wants, 20% savings — then adjust to your life. A plan you can keep beats a perfect plan you abandon by February.' },
    { title: 'Round up the small wins', save: 'Painless extra savings', body: 'Round every card payment up to the next dollar into savings. A household doing this typically tucks away $30–$50 a month without noticing.' },
  ];
  return `
  <h1>Money tips that actually work</h1>
  <p class="lede">Nine habits from real households, each with what it is worth. Pick one this week — small changes, kept for a year, beat big resolutions kept for a week.</p>
  <section class="panel"><h2>The 50/30/20 rule, in one minute</h2>
    <p><strong>50% needs</strong> — rent, groceries, transport, bills, health. <strong>30% wants</strong> — eating out, streaming, holidays, new clothes. <strong>20% savings &amp; extra debt payments</strong> — the nest egg first, then the fun. If 20% is out of reach right now, start at 5% and raise it by 1% every month.</p>
    <div class="meter-row"><span>Needs — 50%</span><div class="bar-track"><div class="bar-fill" style="width:50%"></div></div><span class="amt">50%</span></div>
    <div class="meter-row"><span>Wants — 30%</span><div class="bar-track"><div class="bar-fill amber" style="width:30%"></div></div><span class="amt">30%</span></div>
    <div class="meter-row"><span>Savings — 20%</span><div class="bar-track"><div class="bar-fill" style="width:20%;background:#e07a5f"></div></div><span class="amt">20%</span></div>
  </section>
  <div class="tips-grid" style="margin-top:16px">
    ${tips.map((t) => `<article class="card tip"><h3>${esc(t.title)}</h3><p>${esc(t.body)}</p><p class="save">${esc(t.save)}</p></article>`).join('')}
  </div>
  <section class="panel"><h2>Monthly money checklist</h2>
    <ul>
      <li><strong>1st of the month:</strong> check last month's spending against the plan and set this month's targets.</li>
      <li><strong>Payday:</strong> move savings out first, then pay the fixed bills.</li>
      <li><strong>Every Sunday:</strong> log the week's expenses — five minutes keeps the numbers honest.</li>
      <li><strong>15th:</strong> mid-month check — any category over 60% spent needs a slow-down week.</li>
      <li><strong>Last day:</strong> celebrate what worked, move leftover want-money to the nest egg, reset for next month.</li>
    </ul>
  </section>`;
}
