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
  Freelance: '#10B981',
  Investments: '#0D9488',
  'Other Income': '#34D399',
  // Expenses
  Food: '#EA580C',
  Shopping: '#7C3AED',
  Transportation: '#0284C7',
  Education: '#2563EB',
  Entertainment: '#DB2777',
  Bills: '#D97706',
  Healthcare: '#0D9488',
  Other: '#64748B',
};

export const CURRENCY_OPTIONS = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
];
