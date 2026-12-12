import { Calendar, Menu, Plus } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useBudget } from '../context/BudgetContext';
import { getCurrentMonthKey, getMonthLabel } from '../utils/calculations';

const ROUTE_TITLES = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Your financial overview and monthly budget pulse',
  },
  '/transactions': {
    title: 'Transactions',
    subtitle: 'Record, search, filter, and manage income & expenses',
  },
  '/budgets': {
    title: 'Budgets',
    subtitle: 'Set monthly targets and track category spending limits',
  },
  '/analytics': {
    title: 'Analytics & Reports',
    subtitle: 'Monthly summaries, category breakdowns, and spending trends',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Preferences, currency formatting, and data management',
  },
};

export default function Navbar({ onOpenSidebar }) {
  const { pathname } = useLocation();
  const { openAddTransactionModal } = useBudget();
  const meta = ROUTE_TITLES[pathname] || ROUTE_TITLES['/'];
  const currentMonthLabel = getMonthLabel(getCurrentMonthKey(), true);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 md:flex">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{currentMonthLabel}</span>
          </div>

          <button
            type="button"
            onClick={openAddTransactionModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99]"
          >
            <Plus className="h-4 w-4 text-emerald-400" />
            <span className="hidden sm:inline">Add Transaction</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
}
