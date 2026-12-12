import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants';
import { formatCurrency } from '../utils/calculations';

function CustomTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg shadow-slate-900/10">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#64748B' }}
        />
        <span className="text-xs font-semibold text-slate-900">{item.category}</span>
      </div>
      <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
        {formatCurrency(item.amount, currency)}
      </p>
      <p className="text-[11px] font-medium text-slate-500 tabular-nums">
        {item.percentage.toFixed(1)}% of expenses ({item.count}{' '}
        {item.count === 1 ? 'item' : 'items'})
      </p>
    </div>
  );
}

export default function ExpenseChart({ data, currency = 'USD' }) {
  if (!data || !data.length) {
    return (
      <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
        <PieIcon className="h-8 w-8 text-slate-300" />
        <p className="mt-2 text-sm font-medium text-slate-600">
          No expense data to display
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          Add an expense transaction to see category distribution.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={88}
              paddingAngle={2}
              strokeWidth={2}
              stroke="#ffffff"
            >
              {data.map((entry) => (
                <Cell
                  key={entry.category}
                  fill={CATEGORY_COLORS[entry.category] || '#64748B'}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2.5">
        {data.slice(0, 6).map((item) => (
          <div
            key={item.category}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: CATEGORY_COLORS[item.category] || '#64748B',
                }}
              />
              <span className="truncate font-medium text-slate-700">
                {item.category}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2 tabular-nums">
              <span className="font-semibold text-slate-900">
                {formatCurrency(item.amount, currency)}
              </span>
              <span className="w-10 text-right text-slate-400">
                {item.percentage.toFixed(0)}%
              </span>
            </div>
          </div>
        ))}
        {data.length > 6 && (
          <p className="pt-1 text-[11px] font-medium text-slate-400">
            +{data.length - 6} more categories shown in Analytics
          </p>
        )}
      </div>
    </div>
  );
}
