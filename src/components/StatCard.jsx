const TONE_STYLES = {
  neutral: {
    iconWrap: 'bg-slate-100 text-slate-700',
    value: 'text-slate-900',
  },
  income: {
    iconWrap: 'bg-emerald-50 text-emerald-600',
    value: 'text-emerald-700',
  },
  expense: {
    iconWrap: 'bg-rose-50 text-rose-600',
    value: 'text-rose-700',
  },
  warning: {
    iconWrap: 'bg-amber-50 text-amber-600',
    value: 'text-amber-700',
  },
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'neutral',
  badge,
}) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.neutral;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-slate-300/90">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p
            className={`mt-2 truncate text-2xl font-bold tracking-tight tabular-nums ${styles.value}`}
          >
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.iconWrap}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {(subtitle || badge) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {subtitle && (
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {subtitle}
            </span>
          )}
          {badge && (
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                badge.tone === 'danger'
                  ? 'bg-rose-50 text-rose-700'
                  : badge.tone === 'warning'
                    ? 'bg-amber-50 text-amber-700'
                    : badge.tone === 'success'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
              }`}
            >
              {badge.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
