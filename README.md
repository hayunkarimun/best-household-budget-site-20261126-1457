# BudgetNest

[![BudgetNest](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/hayunkarimun/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/hayunkarimun/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

**BudgetNest** is an offline household-budget planner that runs entirely from
static files in a browser — desktop and phone, no account, no network requests,
no fees. Every number lives on your own device, saved in the browser.

## What it does

- **Dashboard** — income, spending, money left, and savings rate at a glance;
  a donut chart of where the money went, recent expenses, and a nest-egg
  progress view (each 🥚 is 10% of the way to your goals).
- **Planner** — monthly targets per category against actual spending, with
  planned-vs-actual bars and over-budget warnings. Targets save automatically.
- **Expenses** — add expenses as you go (date, category, note, amount) and
  delete mistakes with one tap.
- **Savings Goals** — the nest egg: emergency fund, holiday, bikes — add money
  to any goal, watch the eggs hatch, or create a new goal.
- **Tips** — nine money habits that actually work, the 50/30/20 rule, and a
  monthly money checklist.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Open http://localhost:8080 in a browser. The site is plain static files under
`app/` (no build step); `main.ts` is the make.fun entry program that copies
`app/` and `screenshots/` to the output directory and writes `dossier.json`.

## Files

- `app/index.html` — page shell and navigation
- `app/style.css` — the nest theme (cream, teal, amber)
- `app/data.js` — default household data and localStorage state
- `app/charts.js` — hand-rolled canvas donut + planned-vs-actual bars
- `app/views.js` — one render function per page
- `app/main.js` — hash router and form wiring
- `main.ts` — entry program (copies app/ + screenshots/, builds dossier)
- `vendor/makefun-frontend.ts` — make.fun dossier library (unchanged from kit)

## License

MIT — see [LICENSE](LICENSE).
