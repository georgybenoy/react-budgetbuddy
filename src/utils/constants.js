export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Other Income',
];

export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Education',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Other',
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export const CATEGORY_COLORS = {
  // Income
  Salary: '#059669',
  Freelance: '#16A34A',
  Investments: '#0891B2',
  'Other Income': '#65A30D',
  // Expenses
  Food: '#EA580C',
  Shopping: '#7C3AED',
  Transportation: '#0284C7',
  Education: '#4F46E5',
  Entertainment: '#DB2777',
  Bills: '#D97706',
  Healthcare: '#0D9488',
  Other: '#64748B',
};

export const CURRENCY_OPTIONS = [
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
];
