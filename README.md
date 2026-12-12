# BudgetBuddy — Personal Finance & Budgeting Application

**BudgetBuddy** is a responsive personal finance and monthly budgeting web application built with React, Vite, Tailwind CSS, Recharts, and LocalStorage. It enables users to record income and expenses, organize transactions by category, set monthly and category-level spending budgets with visual warning indicators, and analyze spending habits through interactive charts—entirely in the browser with no backend required.

---

## Key Features

### Dashboard
- **Real-time Financial KPIs**: Displays Total Balance, Total Income, Total Expenses, and Remaining Monthly Budget.
- **Monthly Spending Overview**: Progress bar and category highlights for the current month with automatic warnings when approaching (`>= 80%`) or exceeding (`> 100%`) budget limits.
- **Visual Analytics**: Interactive 6-month Income vs. Expenses bar chart and current-month Expense Distribution donut chart.
- **Recent Activity**: Quick view of recent transactions with inline Edit and Delete actions.

### Transaction Management
- **Full CRUD**: Add, edit, and delete income and expense transactions with strict input validation (prevents empty titles, negative/zero amounts, and invalid dates).
- **Categorized Transactions**:
  - **Income**: `Salary`, `Freelance`, `Investments`, `Other Income`
  - **Expenses**: `Food`, `Shopping`, `Transportation`, `Education`, `Entertainment`, `Bills`, `Healthcare`, `Other`
- **Search & Multi-Filter**: Search by transaction title and filter by type (`Income` / `Expense`), category, and month.
- **Safe Deletion**: Confirmation dialog before deleting any transaction.

### Budget Management
- **Overall Monthly Budget**: Configure a monthly spending ceiling and track live utilization.
- **Category Budgets**: Create, update, and remove budgets for individual expense categories.
- **Smart Alerts**: Visual progress bars and status badges (`On track`, `Approaching limit`, `Over budget`).

### Reports & Analytics
- **Period Statistics**: View Period Income, Period Expenses, Net Savings, Savings Rate, Average Expense, and Top Expense for any month or all time.
- **Interactive Charts**: 6-month Spending & Savings Trend area chart, Monthly Income vs. Expenses bar chart, and Category Expense Share pie chart.
- **Detailed Breakdowns**: Category-wise percentage bars and a 6-month ledger summary table.

### Data Persistence & Settings
- **LocalStorage Persistence**: All transactions, budgets, and currency preferences persist across browser refreshes.
- **Currency Formatting**: Switch between `USD ($)`, `EUR (€)`, `GBP (£)`, and `INR (₹)`.
- **Backup & Reset**: Export all data as a JSON backup, restore the initial sample dataset, or clear all records with confirmation dialogs.

---

## Tech Stack

- **Framework**: React 19 + Vite
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Persistence**: Browser `localStorage`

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

## Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/react-budgetbuddy.git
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

4. **Build for production**
   ```bash
   npm run build
   ```
   Preview the production bundle locally:
   ```bash
   npm run preview
   ```

---

## Screenshots

> Add screenshots of your deployed or local instance in `docs/screenshots/` and link them below:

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
