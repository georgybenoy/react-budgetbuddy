# BudgetBuddy — Personal Finance & Budgeting Application

**BudgetBuddy** is a responsive personal finance and monthly budgeting web application built with React, Vite, Tailwind CSS, Recharts, and browser `localStorage`. It helps users manage monthly and category-level budgets, record and categorize income and expenses, track spending warnings in real time, and explore financial trends through interactive charts—without requiring a backend or paid APIs.

- **Repository:** [https://github.com/georgybenoy/react-budgetbuddy](https://github.com/georgybenoy/react-budgetbuddy)
- **Author:** Georgy Benoy

---

## Key Features

### Dashboard (`/`)
- **Financial Overview Cards:** Displays Total Balance (net across all transactions), Total Income, Total Expenses, and Remaining Monthly Budget.
- **Monthly Spending Overview:** Progress bar and status alerts when monthly spending approaches (`>= 80%`) or exceeds (`> 100%`) the configured limit, plus top category budget highlights.
- **Interactive Charts:** 6-month Income vs. Expenses bar chart and current-month Expense Distribution donut chart.
- **Recent Transactions:** Shows the 6 most recent transactions with quick Edit and Delete actions.

### Transaction Management (`/transactions`)
- **Full CRUD:** Add, edit, and delete income and expense transactions from anywhere in the app via the global modal.
- **Input Validation:** Prevents blank titles, titles over 80 characters, negative/zero/invalid amounts, and missing dates with inline error messages and toast feedback.
- **Search & Multi-Filter:** Search transactions by title and filter by type (`All`, `Income`, `Expense`), category, and month, with live filtered summary totals.
- **Safe Deletion:** Confirmation modal before removing any transaction.

### Budget Management (`/budgets`)
- **Overall Monthly Limit:** Set or update the overall monthly spending target.
- **Category Budgets:** Create, edit, and remove budgets for individual expense categories with quick-add chips for unbudgeted categories.
- **Visual Progress & Alerts:** Color-coded progress bars and badges (`On track`, `Approaching limit` at `>= 80%`, `Over budget` at `> 100%`), plus a warning if allocated category budgets exceed the overall monthly limit.

### Reports & Analytics (`/analytics`)
- **Period Statistics:** Select any month or `All Time` to view Period Income, Period Expenses, Net Savings, Savings Rate, Average Expense, and Largest Expense.
- **Interactive Charts:** 6-month Spending & Savings Trend area chart, 6-month Income vs. Expenses bar chart, and Category Expense Share donut chart.
- **Category Breakdown & Monthly Ledger:** Ranked category spending progress bars and a 6-month summary table with monthly savings rates.

### Settings & Data Persistence (`/settings`)
- **Currency Formatting:** Switch between `USD ($)`, `EUR (€)`, `GBP (£)`, and `INR (₹)`.
- **Browser Persistence:** All state is stored in `localStorage` and survives page reloads.
- **JSON Backup & Reset:** Export transactions, budgets, and settings as a `.json` backup, restore the sample demo dataset, or clear all data with confirmation dialogs.

---

## Default Categories

- **Income:** `Salary`, `Freelance`, `Investments`, `Other Income`
- **Expenses:** `Food`, `Shopping`, `Transportation`, `Education`, `Entertainment`, `Bills`, `Healthcare`, `Other`

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **UI Framework** | React (`^19.3.1`) |
| **Build Tool** | Vite (`^8.4.0`) |
| **Routing** | React Router DOM (`^7.18.7`) |
| **Styling** | Tailwind CSS (`^4.3.5`) via `@tailwindcss/vite` |
| **Data Visualization** | Recharts (`^3.11.3`) |
| **Icons** | Lucide React (`^1.90.0`) |
| **Linting** | Oxlint (`^1.94.0`) |
| **Storage** | Browser `localStorage` |

---

## Application Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` | Dashboard | Summary KPIs, monthly budget overview, charts, and recent transactions |
| `/transactions` | Transactions | Searchable, filterable transaction history with CRUD actions |
| `/budgets` | Budgets | Monthly spending cap and per-category budget management |
| `/analytics` | Analytics | Multi-month spending trends, category breakdown, and ledger summary |
| `/settings` | Settings | Currency preference, storage stats, JSON export, and data reset |

---

## LocalStorage Data Model

On first load, BudgetBuddy seeds realistic multi-month sample transactions and default budgets (`$3,500` overall monthly limit plus defaults across all 8 expense categories). Data is persisted under three `localStorage` keys:

- `budgetbuddy_transactions_v1` — Array of transaction objects (`{ id, title, amount, type, category, date, createdAt }`)
- `budgetbuddy_budgets_v1` — `{ monthlyLimit, categories }`
- `budgetbuddy_settings_v1` — `{ currency }`

---

## Project Structure

```text
src/
├── components/
│   ├── BudgetCard.jsx
│   ├── ConfirmDialog.jsx
│   ├── ExpenseChart.jsx
│   ├── IncomeExpenseChart.jsx
│   ├── Modal.jsx
│   ├── Navbar.jsx
│   ├── Sidebar.jsx
│   ├── SpendingTrendChart.jsx
│   ├── StatCard.jsx
│   ├── ToastContainer.jsx
│   ├── TransactionForm.jsx
│   └── TransactionList.jsx
├── context/
│   └── BudgetContext.jsx
├── pages/
│   ├── Analytics.jsx
│   ├── Budgets.jsx
│   ├── Dashboard.jsx
│   ├── Settings.jsx
│   └── Transactions.jsx
├── utils/
│   ├── calculations.js
│   ├── constants.js
│   └── storage.js
├── App.jsx
├── index.css
└── main.jsx
```

---

## Prerequisites

- **Node.js:** `>= 18.x` (tested on Node `v22.23.5`)
- **npm:** `>= 9.x` (tested on npm `10.9.8`)

---

## Installation & Running Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/georgybenoy/react-budgetbuddy.git
   cd react-budgetbuddy
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open the local URL printed in your terminal (typically `http://localhost:5173`).

---

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build the optimized production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` across the codebase |

---

## Deployment

BudgetBuddy builds to a static `dist/` folder via `npm run build` and can be deployed directly to static hosts such as **Vercel**, **Netlify**, or **Cloudflare Pages**. Because the app uses client-side routing (`BrowserRouter`), configure your host to rewrite unknown routes to `/index.html` for direct deep-link refreshes (e.g., `/transactions` or `/budgets`).

---

## Screenshots

> Add screenshots to `docs/screenshots/` and link them here:

| View | Preview |
| --- | --- |
| **Dashboard (Desktop)** | `![Dashboard Screenshot](docs/screenshots/dashboard.png)` |
| **Transactions** | `![Transactions Screenshot](docs/screenshots/transactions.png)` |
| **Budgets & Alerts** | `![Budgets Screenshot](docs/screenshots/budgets.png)` |
| **Analytics & Trends** | `![Analytics Screenshot](docs/screenshots/analytics.png)` |
| **Mobile Responsive View** | `![Mobile View Screenshot](docs/screenshots/mobile.png)` |

---

## License

This project is open-source and available under the [MIT License](https://opensource.org/licenses/MIT).
