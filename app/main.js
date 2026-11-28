// BudgetNest main (main.js) — hash router + state wiring.
// Routes: #/ dashboard, #/planner, #/expenses, #/goals, #/tips.
// State lives in localStorage (see data.js); every form below edits it and
// re-renders, so the site works fully offline with no server at all.

import { loadState, saveState } from './data.js';
import {
  afterDashboard, afterPlanner,
  renderDashboard, renderExpenses, renderGoals, renderPlanner, renderTips,
} from './views.js';

let state = loadState();
const app = document.getElementById('app');

function setActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route);
  });
}

function render() {
  const hash = location.hash || '#/';
  const route = hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
  if (route === 'planner') {
    app.innerHTML = renderPlanner(state);
    afterPlanner(state);
    wirePlanner();
  } else if (route === 'expenses') {
    app.innerHTML = renderExpenses(state);
    wireExpenses();
  } else if (route === 'goals') {
    app.innerHTML = renderGoals(state);
    wireGoals();
  } else if (route === 'tips') {
    app.innerHTML = renderTips();
  } else {
    app.innerHTML = renderDashboard(state);
    afterDashboard(state);
  }
  setActiveNav(route === 'dashboard' || route === '' ? 'dashboard' : route);
  window.scrollTo(0, 0);
}

function wirePlanner() {
  const form = document.getElementById('planner-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.querySelectorAll('[data-target]').forEach((input) => {
      const value = Math.max(0, Number(input.value) || 0);
      state.targets[input.dataset.target] = value;
    });
    saveState(state);
    const note = document.getElementById('planner-saved');
    if (note) note.textContent = 'Saved ✓ — targets updated.';
    render();
  });
}

function wireExpenses() {
  const form = document.getElementById('expense-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get('amount'));
      if (!amount || amount <= 0) return;
      state.expenses.push({
        id: 'e' + Date.now().toString(36),
        date: String(data.get('date') || '2026-11-28'),
        category: String(data.get('category')),
        note: String(data.get('note') || '').trim(),
        amount,
      });
      saveState(state);
      render();
    });
  }
  app.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      state.expenses = state.expenses.filter((e) => e.id !== button.dataset.delete);
      saveState(state);
      render();
    });
  });
}

function wireGoals() {
  app.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (!amount || amount <= 0) return;
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (goal) goal.saved += amount;
      saveState(state);
      render();
    });
  });
  const create = document.getElementById('goal-new-form');
  if (create) {
    create.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(create);
      const target = Number(data.get('target'));
      if (!target || target <= 0) return;
      state.goals.push({
        id: 'g' + Date.now().toString(36),
        name: String(data.get('name') || 'New goal').trim(),
        target,
        saved: Math.max(0, Number(data.get('saved')) || 0),
        note: 'Added by the household',
      });
      saveState(state);
      render();
    });
  }
}

window.addEventListener('hashchange', render);
render();
