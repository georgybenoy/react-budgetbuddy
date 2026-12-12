const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatCurrency(amount, currency = 'USD') {
  const numeric = Number(amount) || 0;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatCompactCurrency(amount, currency = 'USD') {
  const numeric = Number(amount) || 0;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: Math.abs(numeric) >= 10000 ? 'compact' : 'standard',
    maximumFractionDigits: Math.abs(numeric) >= 10000 ? 1 : 0,
  }).format(numeric);
}

/**
 * Formats YYYY-MM-DD safely without UTC day-shift.
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

export function getTodayInputDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getMonthKey(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  return dateStr.slice(0, 7);
}

export function getMonthLabel(monthKey, full = false) {
  if (!monthKey || !monthKey.includes('-')) return monthKey;
  const [y, m] = monthKey.split('-').map(Number);
  if (Number.isNaN(y) || Number.isNaN(m) || m < 1 || m > 12) return monthKey;
  if (full) {
    const fullDate = new Date(y, m - 1, 1);
    return fullDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function getShortMonthLabel(monthKey) {
  if (!monthKey || !monthKey.includes('-')) return monthKey;
  const [, m] = monthKey.split('-').map(Number);
  if (Number.isNaN(m) || m < 1 || m > 12) return monthKey;
  return MONTH_NAMES[m - 1];
}

export function calculateTotals(transactions) {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      totalIncome += amt;
    } else if (tx.type === 'expense') {
      totalExpenses += amt;
    }
  }

  return {
    totalIncome,
    totalExpenses,
    totalBalance: totalIncome - totalExpenses,
  };
}

export function filterTransactionsByMonth(transactions, monthKey) {
  if (!monthKey || monthKey === 'all') return transactions;
  return transactions.filter((tx) => getMonthKey(tx.date) === monthKey);
}

export function calculateMonthlySummary(transactions, monthKey) {
  const monthTxs = filterTransactionsByMonth(transactions, monthKey);
  let income = 0;
  let expenses = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  let largestExpense = null;

  for (const tx of monthTxs) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      income += amt;
      incomeCount += 1;
    } else if (tx.type === 'expense') {
      expenses += amt;
      expenseCount += 1;
      if (!largestExpense || amt > Number(largestExpense.amount)) {
        largestExpense = tx;
      }
    }
  }

  const net = income - expenses;
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;
  const avgExpense = expenseCount > 0 ? expenses / expenseCount : 0;

  return {
    income,
    expenses,
    net,
    transactionCount: monthTxs.length,
    incomeCount,
    expenseCount,
    savingsRate,
    avgExpense,
    largestExpense,
  };
}

export function calculateCategoryBreakdown(transactions, monthKey = 'all', type = 'expense') {
  const scoped = filterTransactionsByMonth(transactions, monthKey).filter(
    (tx) => tx.type === type
  );

  const totalsMap = new Map();
  const countsMap = new Map();
  let grandTotal = 0;

  for (const tx of scoped) {
    const amt = Number(tx.amount) || 0;
    grandTotal += amt;
    totalsMap.set(tx.category, (totalsMap.get(tx.category) || 0) + amt);
    countsMap.set(tx.category, (countsMap.get(tx.category) || 0) + 1);
  }

  return Array.from(totalsMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      count: countsMap.get(category) || 0,
      percentage: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function calculateMonthlySeries(transactions, monthsCount = 6) {
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth();

  const months = [];
  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(curYear, curMonth - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months.push({
      monthKey: key,
      label: getShortMonthLabel(key),
      fullLabel: getMonthLabel(key),
      income: 0,
      expenses: 0,
      net: 0,
    });
  }

  const monthIndex = new Map(months.map((m) => [m.monthKey, m]));

  for (const tx of transactions) {
    const key = getMonthKey(tx.date);
    const bucket = monthIndex.get(key);
    if (!bucket) continue;
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      bucket.income += amt;
    } else if (tx.type === 'expense') {
      bucket.expenses += amt;
    }
    bucket.net = bucket.income - bucket.expenses;
  }

  return months;
}

export function getAvailableMonths(transactions) {
  const set = new Set([getCurrentMonthKey()]);
  for (const tx of transactions) {
    const key = getMonthKey(tx.date);
    if (key) set.add(key);
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

export function getBudgetStatus(spent, limit) {
  const safeSpent = Math.max(0, Number(spent) || 0);
  const safeLimit = Number(limit) || 0;

  if (safeLimit <= 0) {
    return {
      spent: safeSpent,
      limit: 0,
      remaining: 0,
      percentage: 0,
      clampedPercentage: 0,
      status: 'unset',
    };
  }

  const percentage = (safeSpent / safeLimit) * 100;
  const remaining = safeLimit - safeSpent;
  let status = 'healthy';
  if (safeSpent > safeLimit) {
    status = 'exceeded';
  } else if (percentage >= 80) {
    status = 'warning';
  }

  return {
    spent: safeSpent,
    limit: safeLimit,
    remaining,
    percentage,
    clampedPercentage: Math.min(100, percentage),
    status,
  };
}
