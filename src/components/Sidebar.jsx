import { NavLink } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PiggyBank,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import {
  calculateMonthlySummary,
  formatCurrency,
  getBudgetStatus,
  getCurrentMonthKey,
  getMonthLabel,
} from '../utils/calculations';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { transactions, budgets, settings } = useBudget();
  const currentMonth = getCurrentMonthKey();
  const summary = calculateMonthlySummary(transactions, currentMonth);
  const budgetStatus = getBudgetStatus(summary.expenses, budgets.monthlyLimit);

  const barColor =
    budgetStatus.status === 'exceeded'
      ? 'bg-rose-500'
      : budgetStatus.status === 'warning'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5 focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Wallet className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                BudgetBuddy
              </span>
              <span className="block text-[11px] font-medium text-slate-400">
                Personal Finance
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Monthly Budget Pulse */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                {getMonthLabel(currentMonth)}
              </span>
              <span className="tabular-nums font-medium text-slate-500">
                {budgetStatus.status === 'unset'
                  ? 'No limit'
                  : `${Math.round(budgetStatus.percentage)}% used`}
              </span>
            </div>

            {budgetStatus.status !== 'unset' ? (
              <>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${budgetStatus.clampedPercentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 tabular-nums">
                  {budgetStatus.remaining >= 0 ? (
                    <>
                      <span className="font-semibold text-slate-700">
                        {formatCurrency(budgetStatus.remaining, settings.currency)}
                      </span>{' '}
                      left of {formatCurrency(budgets.monthlyLimit, settings.currency)}
                    </>
                  ) : (
                    <span className="font-semibold text-rose-600">
                      Over by{' '}
                      {formatCurrency(Math.abs(budgetStatus.remaining), settings.currency)}
                    </span>
                  )}
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                Set a monthly budget in Budgets.
              </p>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
