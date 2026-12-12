import { useMemo, useState } from 'react';
import { AlertTriangle, PiggyBank, Plus, ShieldCheck } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import BudgetCard from '../components/BudgetCard';
import ConfirmDialog from '../components/ConfirmDialog';
import { EXPENSE_CATEGORIES } from '../utils/constants';
import {
  calculateCategoryBreakdown,
  calculateMonthlySummary,
  formatCurrency,
  getBudgetStatus,
  getCurrentMonthKey,
  getMonthLabel,
} from '../utils/calculations';

export default function Budgets() {
  const {
    transactions,
    budgets,
    settings,
    setMonthlyBudget,
    setCategoryBudget,
    removeCategoryBudget,
  } = useBudget();

  const currency = settings.currency;
  const currentMonth = getCurrentMonthKey();

  const [monthlyDraft, setMonthlyDraft] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [categoryInput, setCategoryInput] = useState('');
  const [categoryToRemove, setCategoryToRemove] = useState(null);

  const monthlyInput =
    monthlyDraft !== null ? monthlyDraft : String(budgets.monthlyLimit ?? 0);

  const monthlySummary = useMemo(
    () => calculateMonthlySummary(transactions, currentMonth),
    [transactions, currentMonth]
  );

  const overallStatus = getBudgetStatus(
    monthlySummary.expenses,
    budgets.monthlyLimit
  );

  const categorySpendMap = useMemo(() => {
    const breakdown = calculateCategoryBreakdown(
      transactions,
      currentMonth,
      'expense'
    );
    return new Map(breakdown.map((b) => [b.category, b.amount]));
  }, [transactions, currentMonth]);

  const configuredCategoryBudgets = useMemo(() => {
    return EXPENSE_CATEGORIES.filter(
      (cat) => Number(budgets.categories?.[cat]) > 0
    ).map((cat) => ({
      category: cat,
      limit: Number(budgets.categories[cat]),
      spent: categorySpendMap.get(cat) || 0,
    }));
  }, [budgets.categories, categorySpendMap]);

  const unconfiguredCategories = useMemo(
    () =>
      EXPENSE_CATEGORIES.filter(
        (cat) => !(Number(budgets.categories?.[cat]) > 0)
      ),
    [budgets.categories]
  );

  const totalAllocatedCategoryBudgets = configuredCategoryBudgets.reduce(
    (sum, item) => sum + item.limit,
    0
  );

  const warningCount = configuredCategoryBudgets.filter((item) => {
    const st = getBudgetStatus(item.spent, item.limit).status;
    return st === 'warning' || st === 'exceeded';
  }).length;

  const handleSaveMonthlyBudget = (e) => {
    e.preventDefault();
    const ok = setMonthlyBudget(monthlyInput);
    if (ok) setMonthlyDraft(null);
  };

  const handleSaveCategoryBudget = (e) => {
    e.preventDefault();
    const ok = setCategoryBudget(selectedCategory, categoryInput);
    if (ok) {
      setCategoryInput('');
    }
  };

  const handleEditCategoryBudget = (category, currentLimit) => {
    setSelectedCategory(category);
    setCategoryInput(String(currentLimit));
    const el = document.getElementById('category-budget-amount');
    if (el) el.focus();
  };

  return (
    <div className="space-y-6">
      {/* Top Grid: Overall Monthly Budget + Category Budget Form */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Overall Monthly Budget Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Overall Monthly Budget — {getMonthLabel(currentMonth, true)}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Set your total monthly spending ceiling across all expense categories
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>

          <form
            onSubmit={handleSaveMonthlyBudget}
            className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="monthly-budget-input"
                className="mb-1.5 block text-xs font-semibold text-slate-600"
              >
                Monthly Spending Limit ({currency})
              </label>
              <input
                id="monthly-budget-input"
                type="number"
                min="0"
                step="1"
                value={monthlyInput}
                onChange={(e) => setMonthlyDraft(e.target.value)}
                placeholder="25000"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 tabular-nums focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Update Limit
            </button>
          </form>

          {overallStatus.status !== 'unset' ? (
            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="tabular-nums">
                  <span className="text-lg font-bold text-slate-900">
                    {formatCurrency(overallStatus.spent, currency)}
                  </span>
                  <span className="ml-1.5 text-xs text-slate-500">
                    spent of {formatCurrency(overallStatus.limit, currency)}
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-700 tabular-nums">
                  {overallStatus.percentage.toFixed(1)}%
                </span>
              </div>

              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    overallStatus.status === 'exceeded'
                      ? 'bg-rose-500'
                      : overallStatus.status === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                  }`}
                  style={{ width: `${overallStatus.clampedPercentage}%` }}
                />
              </div>

              <p className="mt-2.5 text-xs text-slate-600 tabular-nums">
                {overallStatus.remaining >= 0 ? (
                  <>
                    <span className="font-semibold text-emerald-700">
                      {formatCurrency(overallStatus.remaining, currency)}
                    </span>{' '}
                    remaining before reaching your monthly limit.
                  </>
                ) : (
                  <span className="font-semibold text-rose-600">
                    Exceeded monthly budget by{' '}
                    {formatCurrency(Math.abs(overallStatus.remaining), currency)}.
                  </span>
                )}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">
              Enter a monthly amount above to enable overall budget tracking.
            </p>
          )}

          {budgets.monthlyLimit > 0 &&
            totalAllocatedCategoryBudgets > budgets.monthlyLimit && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Your category budgets total{' '}
                  {formatCurrency(totalAllocatedCategoryBudgets, currency)}, which
                  exceeds your overall limit of{' '}
                  {formatCurrency(budgets.monthlyLimit, currency)}.
                </span>
              </div>
            )}
        </div>

        {/* Create / Update Category Budget */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            Set Category Budget
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Assign or update a monthly target for an expense category
          </p>

          <form onSubmit={handleSaveCategoryBudget} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="category-budget-select"
                className="mb-1.5 block text-xs font-semibold text-slate-600"
              >
                Expense Category
              </label>
              <select
                id="category-budget-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                    {budgets.categories?.[cat]
                      ? ` (Current: ${formatCurrency(
                          budgets.categories[cat],
                          currency
                        )})`
                      : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="category-budget-amount"
                className="mb-1.5 block text-xs font-semibold text-slate-600"
              >
                Monthly Limit ({currency})
              </label>
              <input
                id="category-budget-amount"
                type="number"
                min="1"
                step="1"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                placeholder="e.g., 5000"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4 text-emerald-400" />
              Save Category Budget
            </button>
          </form>
        </div>
      </section>

      {/* Budget Alert Summary */}
      {configuredCategoryBudgets.length > 0 && (
        <section
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-xs font-medium ${
            warningCount > 0
              ? 'border-amber-200 bg-amber-50/80 text-amber-900'
              : 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {warningCount > 0 ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span>
              {warningCount > 0
                ? `${warningCount} ${
                    warningCount === 1 ? 'category is' : 'categories are'
                  } approaching or exceeding their monthly budget.`
                : 'All configured category budgets are currently within healthy limits.'}
            </span>
          </div>
          <span className="tabular-nums font-semibold">
            Allocated: {formatCurrency(totalAllocatedCategoryBudgets, currency)}
          </span>
        </section>
      )}

      {/* Category Budgets Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Category Budgets ({configuredCategoryBudgets.length})
          </h2>
          {unconfiguredCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500">Quick add:</span>
              {unconfiguredCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleEditCategoryBudget(cat, '')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  + {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {configuredCategoryBudgets.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {configuredCategoryBudgets.map((item) => (
              <BudgetCard
                key={item.category}
                category={item.category}
                spent={item.spent}
                limit={item.limit}
                currency={currency}
                onEdit={handleEditCategoryBudget}
                onRemove={(cat) => setCategoryToRemove(cat)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <PiggyBank className="mx-auto h-9 w-9 text-slate-300" />
            <h3 className="mt-3 text-sm font-semibold text-slate-800">
              No category budgets yet
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Use the form above to assign monthly spending limits to categories like
              Food, Bills, or Shopping.
            </p>
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(categoryToRemove)}
        onClose={() => setCategoryToRemove(null)}
        onConfirm={() => {
          if (categoryToRemove) removeCategoryBudget(categoryToRemove);
        }}
        title="Remove Category Budget"
        message={
          categoryToRemove
            ? `Remove the monthly budget limit for "${categoryToRemove}"? Your existing transactions in this category will not be affected.`
            : ''
        }
        confirmLabel="Remove"
      />
    </div>
  );
}
