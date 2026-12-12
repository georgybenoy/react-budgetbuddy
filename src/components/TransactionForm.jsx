import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/constants';
import { getTodayInputDate } from '../utils/calculations';

export default function TransactionForm({ initialData = null, onSuccess, onCancel }) {
  const { addTransaction, updateTransaction } = useBudget();
  const isEditing = Boolean(initialData);

  const [type, setType] = useState(initialData?.type || 'expense');
  const [title, setTitle] = useState(initialData?.title || '');
  const [amount, setAmount] = useState(
    initialData?.amount !== undefined ? String(initialData.amount) : ''
  );
  const [category, setCategory] = useState(
    initialData?.category || EXPENSE_CATEGORIES[0]
  );
  const [date, setDate] = useState(initialData?.date || getTodayInputDate());
  const [error, setError] = useState('');

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const nextCategories =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0]);
    }
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      setError('Please enter a transaction title.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount greater than 0.');
      return;
    }
    if (!date) {
      setError('Please choose a transaction date.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      amount: numericAmount,
      type,
      category,
      date,
    };

    const result = isEditing
      ? updateTransaction(initialData.id, payload)
      : addTransaction(payload);

    if (!result.ok) {
      setError(result.error || 'Could not save transaction.');
      return;
    }

    setError('');
    if (onSuccess) onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Transaction Type Toggle */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold text-slate-600">
          Transaction Type
        </span>
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              type === 'expense'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              type === 'income'
                ? 'bg-white text-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Income
          </button>
        </div>
      </div>

      {/* Title */}
      <div>
        <label
          htmlFor="tx-title"
          className="mb-1.5 block text-xs font-semibold text-slate-600"
        >
          Title
        </label>
        <input
          id="tx-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError('');
          }}
          placeholder={
            type === 'income' ? 'e.g., Monthly Salary, Freelance Invoice' : 'e.g., Grocery Run, Electric Bill'
          }
          maxLength={80}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
          required
        />
      </div>

      {/* Amount & Date */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tx-amount"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Amount
          </label>
          <input
            id="tx-amount"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (error) setError('');
            }}
            placeholder="0.00"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="tx-date"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Date
          </label>
          <input
            id="tx-date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (error) setError('');
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            required
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="tx-category"
          className="mb-1.5 block text-xs font-semibold text-slate-600"
        >
          Category
        </label>
        <select
          id="tx-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition ${
            type === 'income'
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-slate-900 hover:bg-slate-800'
          }`}
        >
          {isEditing ? 'Save Changes' : 'Add Transaction'}
        </button>
      </div>
    </form>
  );
}
