import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { formatCompactCurrency, formatCurrency } from '../utils/calculations';

function CustomTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg shadow-slate-900/10">
      <p className="text-xs font-semibold text-slate-900">{row.fullLabel}</p>
      <p className="mt-1 text-xs text-slate-600 tabular-nums">
        Expenses:{' '}
        <span className="font-semibold text-rose-600">
          {formatCurrency(row.expenses, currency)}
        </span>
      </p>
      <p className="text-xs text-slate-600 tabular-nums">
        Net Savings:{' '}
        <span
          className={`font-semibold ${
            row.net >= 0 ? 'text-emerald-600' : 'text-rose-600'
          }`}
        >
          {formatCurrency(row.net, currency)}
        </span>
      </p>
    </div>
  );
}

export default function SpendingTrendChart({ data, currency = 'USD' }) {
  const hasData = data && data.some((d) => d.expenses > 0 || d.income > 0);

  if (!hasData) {
    return (
      <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
        <TrendingUp className="h-8 w-8 text-slate-300" />
        <p className="mt-2 text-sm font-medium text-slate-600">
          No spending trend available
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          Record transactions to visualize your monthly spending trajectory.
        </p>
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="expenseTrendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#e11d48" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="netTrendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#059669" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#059669" stopOpacity={0} />
            </linearGradient>
          </defs>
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
          <Tooltip content={<CustomTooltip currency={currency} />} />
          <Area
            type="monotone"
            dataKey="expenses"
            name="Expenses"
            stroke="#e11d48"
            strokeWidth={2.2}
            fill="url(#expenseTrendGrad)"
          />
          <Area
            type="monotone"
            dataKey="net"
            name="Net Savings"
            stroke="#059669"
            strokeWidth={2.2}
            fill="url(#netTrendGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
