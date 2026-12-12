import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';

const STYLE_MAP = {
  success: {
    container: 'bg-white border-emerald-200 text-slate-800',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  error: {
    container: 'bg-white border-rose-200 text-slate-800',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  info: {
    container: 'bg-white border-slate-200 text-slate-800',
    icon: Info,
    iconColor: 'text-blue-600',
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useBudget();

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const cfg = STYLE_MAP[toast.type] || STYLE_MAP.success;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg shadow-slate-900/5 transition-all ${cfg.container}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconColor}`} />
            <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
