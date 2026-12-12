import { useState } from 'react';
import {
  Database,
  Download,
  RefreshCw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import ConfirmDialog from '../components/ConfirmDialog';
import { CURRENCY_OPTIONS } from '../utils/constants';
import { formatCurrency, getTodayInputDate } from '../utils/calculations';

export default function Settings() {
  const {
    transactions,
    budgets,
    settings,
    updateSettings,
    resetToDemo,
    clearAllData,
    notify,
  } = useBudget();

  const [confirmMode, setConfirmMode] = useState(null); // 'demo' | 'clear' | null

  const activeCategoryBudgetCount = Object.values(
    budgets.categories || {}
  ).filter((val) => Number(val) > 0).length;

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'BudgetBuddy',
      transactions,
      budgets,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `budgetbuddy-backup-${getTodayInputDate()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Backup JSON file downloaded.');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Currency Preferences */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Sliders className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-bold text-slate-900">
              Display Preferences
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Customize how monetary amounts are formatted across BudgetBuddy
            </p>

            <div className="mt-4 max-w-xs">
              <label
                htmlFor="currency-select"
                className="mb-1.5 block text-xs font-semibold text-slate-600"
              >
                Preferred Currency
              </label>
              <select
                id="currency-select"
                value={settings.currency}
                onChange={(e) => updateSettings({ currency: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* LocalStorage Overview & Export */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Database className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-bold text-slate-900">
              Local Storage &amp; Backup
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              All transactions, budgets, and preferences are stored locally in your
              browser and persist across refreshes.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Stored Transactions</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {transactions.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Monthly Budget</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {formatCurrency(budgets.monthlyLimit, settings.currency)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Category Limits</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {activeCategoryBudgetCount}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Download className="h-4 w-4 text-slate-500" />
                Export JSON Backup
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Reset Application Data */}
      <section className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Reset Application Data
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Restore the original sample dataset or wipe all records to start with a
          clean slate.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setConfirmMode('demo')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4 text-slate-600" />
            Restore Sample Demo Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmMode('clear')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            Clear All Data
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={confirmMode === 'demo'}
        onClose={() => setConfirmMode(null)}
        onConfirm={resetToDemo}
        title="Restore Sample Demo Data?"
        message="This will replace your current transactions and budget settings with the default BudgetBuddy sample data."
        confirmLabel="Restore Demo Data"
        variant="warning"
      />

      <ConfirmDialog
        isOpen={confirmMode === 'clear'}
        onClose={() => setConfirmMode(null)}
        onConfirm={clearAllData}
        title="Clear All Application Data?"
        message="This will permanently remove all transactions, monthly budgets, and category limits from LocalStorage. This action cannot be undone."
        confirmLabel="Yes, Clear Everything"
        variant="danger"
      />
    </div>
  );
}
