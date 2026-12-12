import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Percent,
} from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import StatCard from '../components/StatCard';
import ExpenseChart from '../components/ExpenseChart';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import SpendingTrendChart from '../components/SpendingTrendChart';
import { CATEGORY_COLORS } from '../utils/constants';
import {
  calculateCategoryBreakdown,
  calculateMonthlySeries,
  calculateMonthlySummary,
  formatCurrency,
  getAvailableMonths,
  getCurrentMonthKey,
  getMonthLabel,
} from '../utils/calculations';

export default function Analytics() {
  const { transactions, settings } = useBudget();
  const currency = settings.currency;
  const availableMonths = useMemo(
    () => getAvailableMonths(transactions),
    [transactions]
  );

  const [selectedPeriod, setSelectedPeriod] = useState(getCurrentMonthKey());

  const periodSummary = useMemo(
    () => calculateMonthlySummary(transactions, selectedPeriod),
    [transactions, selectedPeriod]
  );

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions, selectedPeriod, 'expense'),
    [transactions, selectedPeriod]
  );

  const monthlySeries = useMemo(
    () => calculateMonthlySeries(transactions, 6),
    [transactions]
  );

  const periodLabel =
    selectedPeriod === 'all' ? 'All Time' : getMonthLabel(selectedPeriod, true);

  return (
    <div className="space-y-6">
      {/* Period Selector Header */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Financial Summary — {periodLabel}
          </h2>
          <p className="text-xs text-slate-500">
            Analyze category spending, savings rate, and 6-month cashflow trends
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-400" />
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            aria-label="Select analytics period"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
          >
            <option value="all">All Time</option>
            {availableMonths.map((key) => (
              <option key={key} value={key}>
                {getMonthLabel(key, true)}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Monthly Transaction Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Period Income"
          value={formatCurrency(periodSummary.income, currency)}
          subtitle={`${periodSummary.incomeCount} income ${
            periodSummary.incomeCount === 1 ? 'entry' : 'entries'
          }`}
          icon={ArrowUpRight}
          tone="income"
        />
        <StatCard
          title="Period Expenses"
          value={formatCurrency(periodSummary.expenses, currency)}
          subtitle={`${periodSummary.expenseCount} expense ${
            periodSummary.expenseCount === 1 ? 'entry' : 'entries'
          }`}
          icon={ArrowDownRight}
          tone="expense"
        />
        <StatCard
          title="Net Savings"
          value={formatCurrency(periodSummary.net, currency)}
          subtitle={`${periodSummary.transactionCount} total transactions`}
          icon={Percent}
          tone={periodSummary.net >= 0 ? 'income' : 'expense'}
          badge={{
            label: `${periodSummary.savingsRate.toFixed(1)}% saved`,
            tone:
              periodSummary.savingsRate >= 20
                ? 'success'
                : periodSummary.savingsRate > 0
                  ? 'neutral'
                  : 'danger',
          }}
        />
        <StatCard
          title="Average Expense"
          value={formatCurrency(periodSummary.avgExpense, currency)}
          subtitle={
            periodSummary.largestExpense
              ? `Top: ${periodSummary.largestExpense.title}`
              : 'No expenses in period'
          }
          icon={Activity}
          tone="neutral"
        />
      </section>

      {/* Spending Trends & Income vs Expense */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              6-Month Spending &amp; Savings Trend
            </h3>
            <p className="text-xs text-slate-500">
              Track how monthly expenses compare with net savings over time
            </p>
          </div>
          <SpendingTrendChart data={monthlySeries} currency={currency} />
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Monthly Income vs Expenses
            </h3>
            <p className="text-xs text-slate-500">
              Side-by-side cashflow comparison across the past 6 months
            </p>
          </div>
          <IncomeExpenseChart data={monthlySeries} currency={currency} />
        </div>
      </section>

      {/* Category Breakdown */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Category Expense Share
            </h3>
            <p className="text-xs text-slate-500">{periodLabel}</p>
          </div>
          <ExpenseChart data={categoryBreakdown} currency={currency} />
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Category-wise Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Detailed spending totals ranked from highest to lowest
            </p>
          </div>

          {categoryBreakdown.length > 0 ? (
            <div className="space-y-3.5">
              {categoryBreakdown.map((item) => {
                const color = CATEGORY_COLORS[item.category] || '#64748B';
                return (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="font-semibold text-slate-800">
                          {item.category}
                        </span>
                        <span className="text-slate-400">
                          ({item.count} {item.count === 1 ? 'tx' : 'txs'})
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 tabular-nums">
                        <span className="font-bold text-slate-900">
                          {formatCurrency(item.amount, currency)}
                        </span>
                        <span className="w-11 text-right font-medium text-slate-500">
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, item.percentage)}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-xs text-slate-500">
              No expense transactions recorded for {periodLabel}.
            </div>
          )}
        </div>
      </section>

      {/* 6-Month Summary Table */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Monthly Income &amp; Expense Summary
          </h3>
          <p className="text-xs text-slate-500">
            Month-by-month ledger totals and savings efficiency
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                <th className="py-3 pr-4">Month</th>
                <th className="px-4 py-3 text-right">Income</th>
                <th className="px-4 py-3 text-right">Expenses</th>
                <th className="px-4 py-3 text-right">Net Cashflow</th>
                <th className="py-3 pl-4 text-right">Savings Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {[...monthlySeries].reverse().map((row) => {
                const rate =
                  row.income > 0 ? ((row.income - row.expenses) / row.income) * 100 : 0;
                return (
                  <tr key={row.monthKey} className="hover:bg-slate-50/80">
                    <td className="py-3 pr-4 font-semibold text-slate-800">
                      {row.fullLabel}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-emerald-600">
                      {formatCurrency(row.income, currency)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-rose-600">
                      {formatCurrency(row.expenses, currency)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-bold ${
                        row.net >= 0 ? 'text-slate-900' : 'text-rose-600'
                      }`}
                    >
                      {row.net >= 0 ? '+' : ''}
                      {formatCurrency(row.net, currency)}
                    </td>
                    <td className="py-3 pl-4 text-right text-xs font-semibold text-slate-600">
                      {row.income > 0 ? `${rate.toFixed(1)}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
