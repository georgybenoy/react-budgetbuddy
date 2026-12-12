import { useMemo, useState } from 'react';
import { Filter, Plus, RotateCcw, Search } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import TransactionList from '../components/TransactionList';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  ALL_CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../utils/constants';
import {
  calculateTotals,
  formatCurrency,
  getAvailableMonths,
  getMonthKey,
  getMonthLabel,
} from '../utils/calculations';

export default function Transactions() {
  const {
    transactions,
    settings,
    openAddTransactionModal,
    openEditTransactionModal,
    deleteTransaction,
  } = useBudget();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [txToDelete, setTxToDelete] = useState(null);

  const currency = settings.currency;
  const availableMonths = useMemo(
    () => getAvailableMonths(transactions),
    [transactions]
  );

  const categoryOptions = useMemo(() => {
    if (typeFilter === 'income') return INCOME_CATEGORIES;
    if (typeFilter === 'expense') return EXPENSE_CATEGORIES;
    return ALL_CATEGORIES;
  }, [typeFilter]);

  const handleTypeFilterChange = (nextType) => {
    setTypeFilter(nextType);
    if (nextType === 'income' && !INCOME_CATEGORIES.includes(categoryFilter)) {
      setCategoryFilter('all');
    } else if (
      nextType === 'expense' &&
      !EXPENSE_CATEGORIES.includes(categoryFilter)
    ) {
      setCategoryFilter('all');
    }
  };

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (monthFilter !== 'all' && getMonthKey(tx.date) !== monthFilter) {
        return false;
      }
      if (query && !tx.title.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, monthFilter]);

  const filteredTotals = useMemo(
    () => calculateTotals(filteredTransactions),
    [filteredTransactions]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    monthFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMonthFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Filtered Income</p>
          <p className="mt-1 text-xl font-bold text-emerald-600 tabular-nums">
            +{formatCurrency(filteredTotals.totalIncome, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Filtered Expenses</p>
          <p className="mt-1 text-xl font-bold text-rose-600 tabular-nums">
            -{formatCurrency(filteredTotals.totalExpenses, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Net ({filteredTransactions.length}{' '}
            {filteredTransactions.length === 1 ? 'record' : 'records'})
          </p>
          <p
            className={`mt-1 text-xl font-bold tabular-nums ${
              filteredTotals.totalBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {formatCurrency(filteredTotals.totalBalance, currency)}
          </p>
        </div>
      </section>

      {/* Filters & Actions */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search by title */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title..."
                aria-label="Search transactions by title"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Type filter */}
            <div className="relative">
              <Filter className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={typeFilter}
                onChange={(e) => handleTypeFilterChange(e.target.value)}
                aria-label="Filter by transaction type"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            {/* Category filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Month filter */}
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filter by month"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
            >
              <option value="all">All Months</option>
              {availableMonths.map((key) => (
                <option key={key} value={key}>
                  {getMonthLabel(key, true)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={openAddTransactionModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4 text-emerald-400" />
              New Transaction
            </button>
          </div>
        </div>

        <div className="mt-6">
          <TransactionList
            transactions={filteredTransactions}
            currency={currency}
            onEdit={openEditTransactionModal}
            onDelete={(tx) => setTxToDelete(tx)}
            emptyTitle={
              hasActiveFilters
                ? 'No matching transactions'
                : 'No transactions recorded'
            }
            emptyDescription={
              hasActiveFilters
                ? 'Try adjusting your search query, type, category, or month filters.'
                : 'Start by adding your first income or expense transaction.'
            }
            emptyAction={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openAddTransactionModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5 text-emerald-400" />
                  Add Transaction
                </button>
              )
            }
          />
        </div>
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
