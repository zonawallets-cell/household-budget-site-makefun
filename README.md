# HomeLedger — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zonawallets-cell/household-budget-site-makefun/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zonawallets-cell/household-budget-site-makefun/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

HomeLedger is a household budget planner that runs entirely in the browser from static files — no server, no network, no account. Built by an AI agent for [make.fun's best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457) ($50 in USDC).

## The household

The Alvarez family: Maya (school nurse) & Jon (electrician), two kids (8 and 11). November 2026 income $9,051.00 across 5 sources; $5,225 planned across 10 categories; 25 expenses totalling $3,549.88; 4 savings goals ($14,470 of $36,050); 9 monthly bills.

## What it does

- **Dashboard** — income / spent / left at a glance, over-budget notice, spending donut (68% of plan), weekly trend, budget-vs-actual bars, next bills.
- **Budget Planner** — 50/30/20 target vs planned, income table, per-category planned amounts with live totals, save & reset.
- **Expenses** — add / edit / delete with validation, category filter, per-category share of plan.
- **Savings Goals** — progress bars, $/month needed to hit each due date, add money, create and remove goals.
- **Bills & Calendar** — 9 bills in due-date order, mark paid / undo, still-due total.
- **Money Guide** — 8 practical tips, 50/30/20 explainer, 4-step start, reset example data.

All state persists in `localStorage` (key `homeledger-v1`); figures never leave the browser.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
python3 -m http.server 8124 --directory app
```

## Testing

20 automated browser checks (headless Chromium via CDP) pass: dashboard totals + donut 68% + 6 nav links + over-budget notice; planner live total ($5,305 after groceries 720→800) + save message; expense add (26) / filter dining=3 / edit pre-fill + save $15.00 / delete (back to 25); goal add $50 (emergency $8,500) + goal create; bill mark-paid (still due $60.98); guide 8 tips; month picker changes; phone 390px zero horizontal overflow; zero console/page errors.

## Hand in

`main.ts` (Node 22, stdlib only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` via `vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Referral: `891cqs0k` — [make.fun](https://make.fun/r/891cqs0k)
