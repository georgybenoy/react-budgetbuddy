import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { formatCompactCurrency, formatCurrency } from '../utils/calculations';

function CustomTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg shadow-slate-900/10">
      <p className="text-xs font-semibold text-slate-900">{row.fullLabel}</p>
      <div className="mt-1.5 space-y-1 text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            Income
          </span>
          <span className="font-semibold text-emerald-700">
            {formatCurrency(row.income, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Expenses
          </span>
          <span className="font-semibold text-rose-600">
            {formatCurrency(row.expenses, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1">
          <span className="text-slate-500">Net</span>
          <span
            className={`font-bold ${
              row.net >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {row.net >= 0 ? '+' : ''}
            {formatCurrency(row.net, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function IncomeExpenseChart({ data, currency = 'INR' }) {
  const hasAnyValues =
    data && data.some((d) => d.income > 0 || d.expenses > 0);

  if (!hasAnyValues) {
    return (
      <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
        <BarChart3 className="h-8 w-8 text-slate-300" />
        <p className="mt-2 text-sm font-medium text-slate-600">
          No cashflow history yet
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          Income and expenses over recent months will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          barGap={6}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={56}
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(v) => formatCompactCurrency(v, currency)}
          />
          <Tooltip
            cursor={{ fill: '#f1f5f9' }}
            content={<CustomTooltip currency={currency} />}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
          />
          <Bar
            dataKey="income"
            name="Income"
            fill="#059669"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
          <Bar
            dataKey="expenses"
            name="Expenses"
            fill="#e11d48"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
