import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  PiggyBank,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import StatCard from '../components/StatCard';
import ExpenseChart from '../components/ExpenseChart';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import TransactionList from '../components/TransactionList';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  calculateCategoryBreakdown,
  calculateMonthlySeries,
  calculateMonthlySummary,
  calculateTotals,
  formatCurrency,
  getBudgetStatus,
  getCurrentMonthKey,
  getMonthLabel,
} from '../utils/calculations';
import { CATEGORY_COLORS } from '../utils/constants';

export default function Dashboard() {
  const {
    transactions,
    budgets,
    settings,
    openAddTransactionModal,
    openEditTransactionModal,
    deleteTransaction,
  } = useBudget();

  const [txToDelete, setTxToDelete] = useState(null);
  const currency = settings.currency;
  const currentMonth = getCurrentMonthKey();

  const totals = useMemo(() => calculateTotals(transactions), [transactions]);
  const monthlySummary = useMemo(
    () => calculateMonthlySummary(transactions, currentMonth),
    [transactions, currentMonth]
  );
  const monthlySeries = useMemo(
    () => calculateMonthlySeries(transactions, 6),
    [transactions]
  );
  const currentMonthExpensesByCategory = useMemo(
    () => calculateCategoryBreakdown(transactions, currentMonth, 'expense'),
    [transactions, currentMonth]
  );

  const budgetStatus = getBudgetStatus(
    monthlySummary.expenses,
    budgets.monthlyLimit
  );

  const recentTransactions = transactions.slice(0, 6);

  const categoryBudgetHighlights = useMemo(() => {
    const spendMap = new Map(
      currentMonthExpensesByCategory.map((item) => [item.category, item.amount])
    );
    return Object.entries(budgets.categories || {})
      .filter(([, limit]) => limit > 0)
      .map(([category, limit]) => ({
        category,
        ...getBudgetStatus(spendMap.get(category) || 0, limit),
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 4);
  }, [budgets.categories, currentMonthExpensesByCategory]);

  const budgetCardTone =
    budgetStatus.status === 'exceeded'
      ? 'expense'
      : budgetStatus.status === 'warning'
        ? 'warning'
        : 'neutral';

  const budgetBadge =
    budgetStatus.status === 'unset'
      ? { label: 'Not set', tone: 'neutral' }
      : budgetStatus.status === 'exceeded'
        ? { label: 'Over budget', tone: 'danger' }
        : budgetStatus.status === 'warning'
          ? { label: `${Math.round(budgetStatus.percentage)}% used`, tone: 'warning' }
          : { label: `${Math.round(budgetStatus.percentage)}% used`, tone: 'success' };

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Balance"
          value={formatCurrency(totals.totalBalance, currency)}
          subtitle={`Across ${transactions.length} transactions`}
          icon={Wallet}
          tone={totals.totalBalance < 0 ? 'expense' : 'neutral'}
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(totals.totalIncome, currency)}
          subtitle={`${formatCurrency(monthlySummary.income, currency)} this month`}
          icon={TrendingUp}
          tone="income"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(totals.totalExpenses, currency)}
          subtitle={`${formatCurrency(monthlySummary.expenses, currency)} this month`}
          icon={TrendingDown}
          tone="expense"
        />
        <StatCard
          title="Remaining Monthly Budget"
          value={
            budgetStatus.status === 'unset'
              ? 'Unset'
              : formatCurrency(budgetStatus.remaining, currency)
          }
          subtitle={
            budgetStatus.status === 'unset'
              ? 'Configure in Budgets'
              : `Limit: ${formatCurrency(budgets.monthlyLimit, currency)}`
          }
          icon={PiggyBank}
          tone={budgetCardTone}
          badge={budgetBadge}
        />
      </section>

      {/* Monthly Spending Overview */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Monthly Spending Overview — {getMonthLabel(currentMonth, true)}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Track your current month spending pace against your monthly and category limits
            </p>
          </div>
          <Link
            to="/budgets"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Manage Budgets
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {budgetStatus.status !== 'unset' ? (
          <div className="mt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <div className="tabular-nums">
                <span className="text-lg font-bold text-slate-900">
                  {formatCurrency(monthlySummary.expenses, currency)}
                </span>
                <span className="ml-1.5 text-slate-500">
                  spent of {formatCurrency(budgets.monthlyLimit, currency)}
                </span>
              </div>
              <span className="font-semibold text-slate-700 tabular-nums">
                {budgetStatus.percentage.toFixed(1)}%
              </span>
            </div>

            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  budgetStatus.status === 'exceeded'
                    ? 'bg-rose-500'
                    : budgetStatus.status === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                }`}
                style={{ width: `${budgetStatus.clampedPercentage}%` }}
              />
            </div>

            {(budgetStatus.status === 'warning' ||
              budgetStatus.status === 'exceeded') && (
              <div
                className={`mt-3.5 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium ${
                  budgetStatus.status === 'exceeded'
                    ? 'border-rose-200 bg-rose-50 text-rose-800'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  {budgetStatus.status === 'exceeded'
                    ? `You have exceeded your monthly spending budget by ${formatCurrency(
                        Math.abs(budgetStatus.remaining),
                        currency
                      )}.`
                    : `Approaching your monthly limit — ${formatCurrency(
                        budgetStatus.remaining,
                        currency
                      )} remaining for ${getMonthLabel(currentMonth)}.`}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            No monthly spending limit configured yet.{' '}
            <Link to="/budgets" className="font-semibold text-slate-900 underline">
              Set a monthly budget
            </Link>{' '}
            to monitor your progress here.
          </div>
        )}

        {categoryBudgetHighlights.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            {categoryBudgetHighlights.map((item) => (
              <div
                key={item.category}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: CATEGORY_COLORS[item.category] || '#64748B',
                      }}
                    />
                    {item.category}
                  </span>
                  <span
                    className={`font-semibold tabular-nums ${
                      item.status === 'exceeded'
                        ? 'text-rose-600'
                        : item.status === 'warning'
                          ? 'text-amber-600'
                          : 'text-slate-600'
                    }`}
                  >
                    {Math.round(item.percentage)}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      item.status === 'exceeded'
                        ? 'bg-rose-500'
                        : item.status === 'warning'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${item.clampedPercentage}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
                  {formatCurrency(item.spent, currency)} /{' '}
                  {formatCurrency(item.limit, currency)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Charts Section */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Income vs Expenses
              </h2>
              <p className="text-xs text-slate-500">Last 6 months cashflow comparison</p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Details
            </Link>
          </div>
          <IncomeExpenseChart data={monthlySeries} currency={currency} />
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Expense Distribution
              </h2>
              <p className="text-xs text-slate-500">
                {getMonthLabel(currentMonth, true)} breakdown by category
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Full report
            </Link>
          </div>
          <ExpenseChart
            data={currentMonthExpensesByCategory}
            currency={currency}
          />
        </div>
      </section>

      {/* Recent Transactions */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Recent Transactions
            </h2>
            <p className="text-xs text-slate-500">
              Your latest recorded income and expense activity
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <TransactionList
          transactions={recentTransactions}
          currency={currency}
          compact
          onEdit={openEditTransactionModal}
          onDelete={(tx) => setTxToDelete(tx)}
          emptyAction={
            <button
              type="button"
              onClick={openAddTransactionModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5 text-emerald-400" />
              Add Transaction
            </button>
          }
        />
      </section>

      <ConfirmDialog
        isOpen={Boolean(txToDelete)}
        onClose={() => setTxToDelete(null)}
        onConfirm={() => {
          if (txToDelete) deleteTransaction(txToDelete.id);
        }}
        title="Delete Transaction"
        message={
          txToDelete
            ? `Are you sure you want to delete "${txToDelete.title}" (${formatCurrency(
                txToDelete.amount,
                currency
              )})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
      />
    </div>
  );
}
