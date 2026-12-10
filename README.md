# Pocketwise

Pocketwise is a private, local-first budgeting workspace. Import a bank or credit-card statement (CSV or PDF), review the suggested categories, and get a clear picture of where your money went this month and where it's headed. You don't connect a bank account, and nothing leaves your browser.

![Pocketwise dashboard](docs/screenshots/dashboard.png)

> Screenshots use a fictional demo workspace. All amounts are in CAD.

## Contents

- [Why Pocketwise](#why-pocketwise)
- [A tour of the app](#a-tour-of-the-app)
  - [1. First-run setup](#1-first-run-setup)
  - [2. Dashboard](#2-dashboard)
  - [3. Importing a statement](#3-importing-a-statement)
  - [4. Transactions](#4-transactions)
  - [5. Budget](#5-budget)
  - [6. Forecast](#6-forecast)
  - [7. Goals & accounts](#7-goals--accounts)
  - [8. Settings, backup & privacy](#8-settings-backup--privacy)
- [Getting started](#getting-started)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Roadmap](#roadmap)

## Why Pocketwise

- **Private by default.** Your settings, transactions, and original statement files are stored in IndexedDB in your browser. There's no server-side database and no bank login.
- **You check imports before they count.** Categories are suggestions. Anything Pocketwise isn't sure about is flagged for you to confirm before it shows up in your reports.
- **The numbers are explained.** The forecast shows each figure it's calculated from, so you can see why it says what it says.
- **Canadian banks are supported out of the box.** PDF statements from RBC, TD, Scotiabank, BMO, CIBC, National Bank, and American Express Canada are recognized from the document's contents, not its filename.
- **Foreign-currency purchases keep their details.** When a statement includes the original amount and exchange rate, Pocketwise keeps them next to the CAD charge.

## A tour of the app

### 1. First-run setup

The first time you open Pocketwise, it asks for two numbers: your monthly take-home income and your monthly spending limit. These drive available-to-spend, savings rate, and the forecast. Pocketwise splits the spending limit into starting limits for each category, and you can change any of them later.

![First-run budget setup](docs/screenshots/first-run-setup.png)

### 2. Dashboard

The dashboard shows the selected month at a glance:

- **Available to spend**: your spending limit minus what you've spent so far
- **Spent this month**: everything from imported and manual entries, with transfers left out
- **Projected month-end**: an estimate of your total spending by the end of the month
- **Projected savings rate**: the share of your income you're on track to keep

Below these, **Your plan at a glance** previews your savings goals, net worth, and recurring costs. Further down are a spending-over-time chart, recent transactions, and a financial-health score. Use the month picker to look at earlier months. The bell icon lists imported items that still need review, and the search icon finds any transaction by merchant, note, or date.

### 3. Importing a statement

Import works in three steps: **Upload → Extract → Review & save**. You can drop in a CSV file or a searchable PDF. Pocketwise pulls out each line item, suggests a category, skips duplicates of transactions you already have, and flags anything uncertain. Change any category from its dropdown, confirm the flagged rows (one at a time or all at once), then save. The original file is stored separately from the transactions, so you can download it again later.

![Import review step](docs/screenshots/import-review.png)

What each format supports:

| Format | What's supported |
| --- | --- |
| **CSV** | Common column names for date, description, amount, debit, and credit; quoted values with commas inside them; optional original amount, original currency, and exchange-rate columns |
| **PDF** | Searchable-text statements from the seven supported institutions. Works with both credit-card layouts and chequing/savings layouts with debit, credit, and balance columns. Pocketwise reads where each piece of text sits on the page, so it doesn't mistake running balances or sidebar totals for transactions. |

Unsupported layouts and scanned (image-only) PDFs get a clear explanation, and nothing is imported. Pocketwise never makes up transactions.

> To try it, import [`tests/fixtures/sample-transactions.csv`](tests/fixtures/sample-transactions.csv). Its USD purchase shows both the CAD charge and the original USD amount.

### 4. Transactions

Every purchase, bill, and deposit is listed in one place. You can search by merchant or date, filter by month or category, show only the items that need review, or export the current view to CSV. Foreign-currency purchases show their original amount inline, for example "Originally USD 15.00 at 1.45".

![Transactions list](docs/screenshots/transactions.png)

Click any row to edit its merchant, amount, type, category, date, or note, or to delete it. If the transaction came from a statement, its original details are shown at the top of the form. **Add transaction** opens the same form for cash purchases or anything that isn't on a statement.

![Editing a transaction](docs/screenshots/edit-transaction.png)

### 5. Budget

The Budget page compares the month's spending with your plan. The pie chart and the list beside it are both calculated from that month's transactions. Each category shows how much of the total spending it accounts for and how much of its own limit it has used. Categories that have used 80% or more of their limit are highlighted.

![Budget by category](docs/screenshots/budget.png)

Click a slice or a row to change that category's monthly limit. **Add custom category** creates a new category with its own name, colour, and limit. It shows up right away in transaction entry, filters, and imports.

![Editing a category limit](docs/screenshots/edit-category.png)

### 6. Forecast

The forecast estimates where the month will end up and shows how it got there:

```
projected spending = fixed costs already recorded (Housing + Utilities)
                   + (flexible spending so far ÷ days elapsed) × days in month
```

It also shows how much of your limit you're projected to have left, your projected savings and savings rate, how much of each category's budget you've used, and a few suggestions based on your data. For example, it points out transactions that still need review, your largest category, and how many months of essential expenses your cash accounts would cover. Recurring commitments are listed separately and aren't added to the projection again, so the same bill isn't counted twice. **Download report** saves a summary of the month.

![Monthly forecast](docs/screenshots/forecast.png)

### 7. Goals & accounts

This is the longer-term view. Enter balances for your accounts and debts by hand to track net worth. List your recurring bills and subscriptions, and Pocketwise converts each to a monthly amount, whatever its frequency. Savings goals show your progress and how much you'd need to put aside each month to reach the target by its date.

![Goals and accounts](docs/screenshots/goals-and-accounts.png)

### 8. Settings, backup & privacy

Settings is where you update your income and spending limit, export or restore a JSON backup of your app data, download the original statements you imported, and clear all local data (it asks you to confirm first).

![Settings](docs/screenshots/settings.png)

> The JSON backup includes transactions, categories, balances, goals, and recurring items. It doesn't include the original statement files, so download those separately.

## Getting started

**Requirements:** Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. You'll see the first-run setup screen, and once you save it you can start importing statements or adding transactions.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm test` | Build, then run the test suite |
| `npm run lint` | Run ESLint |
| `npm run screenshots` | Regenerate the README screenshots (needs `npm run dev` running and Google Chrome installed) |

## How it works

- **Stack:** React 19 with the Next.js App Router API, built by [vinext](https://www.npmjs.com/package/vinext) on Vite and set up to deploy as a Cloudflare Worker. Styling uses Tailwind CSS v4 plus hand-written CSS in `app/globals.css`.
- **Storage:** Everything you can edit (settings, transactions, categories, accounts, goals, recurring items) is saved as one snapshot in IndexedDB. Original statement files are stored in separate IndexedDB stores, and an import saves the file and its transactions together in one step. Data from the older localStorage format is copied over automatically the first time the app loads.
- **PDF parsing:** `pdfjs-dist` pulls each piece of text from the PDF along with its position on the page. The parser works out which bank the statement is from by looking for phrases that identify each institution, then applies cautious rules for rows and columns to separate transaction amounts from running balances. Only the fields Pocketwise needs are kept. Addresses, full card numbers, and other statement text are thrown away.
- **Categorization:** Simple, readable rules match on the merchant name. Merchants the rules don't recognize go to **Other** and are flagged for review.

## Project structure

```
app/
  page.tsx                  # All app screens, state, and dialogs
  layout.tsx, globals.css   # Shell and styles
lib/
  statement-parser/         # PDF/CSV extraction and bank detection
  budget-categories.ts      # Default categories, limits, per-category spending
  financial-tracker.ts      # Net worth, recurring costs, goals, financial health, duplicate detection
  forecast.ts               # Month-end spending projection
  local-database.ts         # IndexedDB persistence
  calendar.ts               # Month labels and month picker options
tests/                      # Node test runner suites and fixtures
docs/
  PRODUCT_REQUIREMENTS.md   # Product scope, decisions, and backlog
  screenshots/              # Images used in this README
worker/                     # Cloudflare Worker entry point
```

## Testing

```bash
npm test
```

This builds the app, then uses Node's built-in test runner to cover category math, calendar helpers, the forecast model, statement parsing, and the rendered HTML.

## Roadmap

The full backlog is in [`docs/PRODUCT_REQUIREMENTS.md`](docs/PRODUCT_REQUIREMENTS.md). Highlights:

- **Next:** reading scanned statements with on-device text recognition (OCR), controls for recurring transactions, rules that remember a merchant's category, a screen for matching unfamiliar CSV columns, and more test statements from each bank
- **Later:** accounts and sync across devices, forecasts that use multiple months and pay cycles, alerts, shared household budgets, and optional bank connections that you explicitly agree to
