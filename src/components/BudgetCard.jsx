import { AlertTriangle, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants';
import { formatCurrency, getBudgetStatus } from '../utils/calculations';

export default function BudgetCard({
  category,
  spent,
  limit,
  currency = 'USD',
  onEdit,
  onRemove,
}) {
  const statusInfo = getBudgetStatus(spent, limit);
  const dotColor = CATEGORY_COLORS[category] || '#64748B';

  const barColor =
    statusInfo.status === 'exceeded'
      ? 'bg-rose-500'
      : statusInfo.status === 'warning'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  const statusBadge =
    statusInfo.status === 'exceeded'
      ? {
          label: 'Over budget',
          className: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: AlertTriangle,
        }
      : statusInfo.status === 'warning'
        ? {
            label: 'Approaching limit',
            className: 'bg-amber-50 text-amber-700 border-amber-200',
            icon: AlertTriangle,
          }
        : {
            label: 'On track',
            className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            icon: CheckCircle2,
          };

  const StatusIcon = statusBadge.icon;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-slate-300/90">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: dotColor }}
          />
          <h3 className="text-base font-semibold text-slate-900">{category}</h3>
        </div>

        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(category, limit)}
              aria-label={`Edit ${category} budget`}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(category)}
              aria-label={`Remove ${category} budget`}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Amounts */}
      <div className="mt-4 flex items-baseline justify-between gap-2">
        <div>
          <span className="text-xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(statusInfo.spent, currency)}
          </span>
          <span className="ml-1.5 text-xs font-medium text-slate-500 tabular-nums">
            of {formatCurrency(statusInfo.limit, currency)}
          </span>
        </div>
        <span className="text-sm font-semibold text-slate-700 tabular-nums">
          {Math.round(statusInfo.percentage)}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${statusInfo.clampedPercentage}%` }}
        />
      </div>

      {/* Footer status */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.className}`}
        >
          <StatusIcon className="h-3 w-3" />
          {statusBadge.label}
        </span>

        <span
          className={`text-xs font-medium tabular-nums ${
            statusInfo.remaining < 0 ? 'text-rose-600' : 'text-slate-500'
          }`}
        >
          {statusInfo.remaining >= 0
            ? `${formatCurrency(statusInfo.remaining, currency)} remaining`
            : `${formatCurrency(Math.abs(statusInfo.remaining), currency)} over`}
        </span>
      </div>
    </div>
  );
}
