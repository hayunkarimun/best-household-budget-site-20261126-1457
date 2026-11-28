// BudgetNest default household data (data.js).
// Everything here is a realistic starting example for a family of four.
// Once the site runs, the household edits it and the browser saves every
// change in localStorage under the key below — nothing leaves the device.

export const STORAGE_KEY = 'budgetnest-v1';

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1d5c4d' },
  { id: 'groceries', name: 'Groceries', color: '#7fb069' },
  { id: 'transport', name: 'Transport', color: '#4a90a4' },
  { id: 'utilities', name: 'Utilities & Bills', color: '#f6c453' },
  { id: 'dining', name: 'Dining Out', color: '#e07a5f' },
  { id: 'entertainment', name: 'Entertainment', color: '#9b7ede' },
  { id: 'health', name: 'Health', color: '#d95f8b' },
  { id: 'clothing', name: 'Clothing', color: '#8a5a2b' },
  { id: 'savings', name: 'Savings', color: '#2e7d32' },
];

export function defaultState() {
  return {
    household: 'The Alder Family',
    month: 'November 2026',
    income: 5400,
    incomeNote: 'Two salaries + freelance, after tax',
    targets: {
      housing: 1500, groceries: 650, transport: 380, utilities: 240,
      dining: 220, entertainment: 150, health: 180, clothing: 120, savings: 800,
    },
    expenses: [
      { id: 'e1', date: '2026-11-02', category: 'housing', note: 'Rent', amount: 1450 },
      { id: 'e2', date: '2026-11-03', category: 'groceries', note: 'Weekly shop — market', amount: 148 },
      { id: 'e3', date: '2026-11-05', category: 'transport', note: 'Fuel + bus passes', amount: 96 },
      { id: 'e4', date: '2026-11-07', category: 'dining', note: 'Family pizza night', amount: 58 },
      { id: 'e5', date: '2026-11-09', category: 'groceries', note: 'Weekly shop — supermarket', amount: 172 },
      { id: 'e6', date: '2026-11-11', category: 'utilities', note: 'Electricity bill', amount: 124 },
      { id: 'e7', date: '2026-11-13', category: 'health', note: 'Pharmacy + dentist check', amount: 87 },
      { id: 'e8', date: '2026-11-15', category: 'entertainment', note: 'Cinema + streaming', amount: 64 },
      { id: 'e9', date: '2026-11-17', category: 'groceries', note: 'Weekly shop — market', amount: 139 },
      { id: 'e10', date: '2026-11-19', category: 'transport', note: 'Car service', amount: 142 },
      { id: 'e11', date: '2026-11-21', category: 'dining', note: 'Birthday dinner out', amount: 96 },
      { id: 'e12', date: '2026-11-23', category: 'clothing', note: 'Winter coats for the kids', amount: 86 },
      { id: 'e13', date: '2026-11-24', category: 'groceries', note: 'Top-up shop', amount: 74 },
      { id: 'e14', date: '2026-11-25', category: 'utilities', note: 'Internet + water', amount: 104 },
      { id: 'e15', date: '2026-11-26', category: 'savings', note: 'Auto-transfer to nest egg', amount: 800 },
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4250, note: '3 months of essentials, for peace of mind' },
      { id: 'g2', name: 'Summer holiday', target: 2400, saved: 1150, note: 'A week by the coast in July' },
      { id: 'g3', name: 'New bikes', target: 600, saved: 420, note: 'Two bikes for the kids' },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.expenses)) return defaultState();
    return parsed;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage full or blocked; site still works in memory */ }
}

export function categoryName(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.name : id;
}

export function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : '#999999';
}

/** Sum of this month's spending per category, from the expense list. */
export function actualByCategory(state) {
  const totals = {};
  for (const cat of CATEGORIES) totals[cat.id] = 0;
  for (const exp of state.expenses) {
    if (totals[exp.category] === undefined) totals[exp.category] = 0;
    totals[exp.category] += Number(exp.amount) || 0;
  }
  return totals;
}

export function totalSpent(state) {
  return state.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

export function totalTarget(state) {
  return Object.values(state.targets).reduce((sum, v) => sum + (Number(v) || 0), 0);
}

export function money(n) {
  return '$' + (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
}
