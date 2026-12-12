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

export const DEFAULT_MONTHLY_BUDGET = 3500;

export const DEFAULT_CATEGORY_BUDGETS = {
  Food: 500,
  Shopping: 250,
  Transportation: 250,
  Education: 200,
  Entertainment: 180,
  Bills: 1350,
  Healthcare: 150,
  Other: 120,
};

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatLocalYMD(year, monthIndex, day) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), daysInMonth);
  return `${year}-${pad2(monthIndex + 1)}-${pad2(safeDay)}`;
}

/**
 * Generates realistic multi-month sample transactions anchored to the user's current month
 * so dashboards, budgets, and multi-month analytics always populate meaningfully.
 */
export function createSampleTransactions() {
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth();
  const todayDay = now.getDate();

  // Helper for current month dates guaranteed not to exceed today's day
  const curDate = (preferredDay) => {
    const day = Math.min(preferredDay, todayDay);
    return formatLocalYMD(curYear, curMonth, day);
  };

  // Helper for past months (monthsAgo >= 1)
  const pastDate = (monthsAgo, day) => {
    const d = new Date(curYear, curMonth - monthsAgo, 1);
    return formatLocalYMD(d.getFullYear(), d.getMonth(), day);
  };

  const currentMonthItems = [
    {
      id: 'tx-cur-1',
      title: 'Monthly Tech Corp Salary',
      amount: 4800,
      type: 'income',
      category: 'Salary',
      date: curDate(1),
    },
    {
      id: 'tx-cur-2',
      title: 'Apartment Rent & Utilities',
      amount: 1280,
      type: 'expense',
      category: 'Bills',
      date: curDate(2),
    },
    {
      id: 'tx-cur-3',
      title: 'Whole Foods Weekly Groceries',
      amount: 245.5,
      type: 'expense',
      category: 'Food',
      date: curDate(4),
    },
    {
      id: 'tx-cur-4',
      title: 'Metro Transit Monthly Pass',
      amount: 112,
      type: 'expense',
      category: 'Transportation',
      date: curDate(5),
    },
    {
      id: 'tx-cur-5',
      title: 'UI Audit Freelance Retainer',
      amount: 950,
      type: 'income',
      category: 'Freelance',
      date: curDate(7),
    },
    {
      id: 'tx-cur-6',
      title: 'Running Shoes & Winter Jacket',
      amount: 289,
      type: 'expense',
      category: 'Shopping',
      date: curDate(8),
    },
    {
      id: 'tx-cur-7',
      title: 'Frontend Architecture Course',
      amount: 149,
      type: 'expense',
      category: 'Education',
      date: curDate(9),
    },
    {
      id: 'tx-cur-8',
      title: 'Index Fund Quarterly Dividend',
      amount: 185,
      type: 'income',
      category: 'Investments',
      date: curDate(10),
    },
    {
      id: 'tx-cur-9',
      title: 'Dental Checkup & Cleaning',
      amount: 85,
      type: 'expense',
      category: 'Healthcare',
      date: curDate(11),
    },
    {
      id: 'tx-cur-10',
      title: 'Cinema & Acoustic Concert Tickets',
      amount: 124,
      type: 'expense',
      category: 'Entertainment',
      date: curDate(Math.max(1, todayDay - 2)),
    },
    {
      id: 'tx-cur-11',
      title: 'Bistro Lunch & Espresso',
      amount: 68.4,
      type: 'expense',
      category: 'Food',
      date: curDate(Math.max(1, todayDay - 1)),
    },
    {
      id: 'tx-cur-12',
      title: 'Dinner with Friends',
      amount: 94,
      type: 'expense',
      category: 'Food',
      date: curDate(todayDay),
    },
    {
      id: 'tx-cur-13',
      title: 'Airport Rideshare',
      amount: 46.5,
      type: 'expense',
      category: 'Transportation',
      date: curDate(Math.max(1, todayDay - 3)),
    },
    {
      id: 'tx-cur-14',
      title: 'Desk Organizer & Supplies',
      amount: 62,
      type: 'expense',
      category: 'Other',
      date: curDate(Math.max(1, todayDay - 4)),
    },
  ];

  const historicalItems = [
    // 1 month ago
    { id: 'tx-m1-1', title: 'Monthly Tech Corp Salary', amount: 4800, type: 'income', category: 'Salary', date: pastDate(1, 1) },
    { id: 'tx-m1-2', title: 'Design System Consulting', amount: 650, type: 'income', category: 'Freelance', date: pastDate(1, 14) },
    { id: 'tx-m1-3', title: 'Apartment Rent & Utilities', amount: 1260, type: 'expense', category: 'Bills', date: pastDate(1, 2) },
    { id: 'tx-m1-4', title: 'Supermarket & Dining', amount: 485, type: 'expense', category: 'Food', date: pastDate(1, 9) },
    { id: 'tx-m1-5', title: 'Winter Wardrobe Essentials', amount: 210, type: 'expense', category: 'Shopping', date: pastDate(1, 16) },
    { id: 'tx-m1-6', title: 'Commuter Pass & Fuel', amount: 175, type: 'expense', category: 'Transportation', date: pastDate(1, 19) },
    { id: 'tx-m1-7', title: 'Streaming & Museum Pass', amount: 110, type: 'expense', category: 'Entertainment', date: pastDate(1, 22) },

    // 2 months ago
    { id: 'tx-m2-1', title: 'Monthly Tech Corp Salary', amount: 4800, type: 'income', category: 'Salary', date: pastDate(2, 1) },
    { id: 'tx-m2-2', title: 'Apartment Rent & Utilities', amount: 1240, type: 'expense', category: 'Bills', date: pastDate(2, 2) },
    { id: 'tx-m2-3', title: 'Groceries & Farmers Market', amount: 430, type: 'expense', category: 'Food', date: pastDate(2, 11) },
    { id: 'tx-m2-4', title: 'Technical Books & Workshop', amount: 195, type: 'expense', category: 'Education', date: pastDate(2, 15) },
    { id: 'tx-m2-5', title: 'Pharmacy & Vision Care', amount: 140, type: 'expense', category: 'Healthcare', date: pastDate(2, 20) },
    { id: 'tx-m2-6', title: 'Train Tickets & Rideshare', amount: 190, type: 'expense', category: 'Transportation', date: pastDate(2, 25) },

    // 3 months ago
    { id: 'tx-m3-1', title: 'Monthly Tech Corp Salary', amount: 4650, type: 'income', category: 'Salary', date: pastDate(3, 1) },
    { id: 'tx-m3-2', title: 'Portfolio Dividend Payout', amount: 210, type: 'income', category: 'Investments', date: pastDate(3, 12) },
    { id: 'tx-m3-3', title: 'Apartment Rent & Internet', amount: 1245, type: 'expense', category: 'Bills', date: pastDate(3, 2) },
    { id: 'tx-m3-4', title: 'Groceries & Meal Prep', amount: 460, type: 'expense', category: 'Food', date: pastDate(3, 8) },
    { id: 'tx-m3-5', title: 'Home Office Desk Lamp', amount: 180, type: 'expense', category: 'Shopping', date: pastDate(3, 17) },
    { id: 'tx-m3-6', title: 'Weekend Theater & Dining', amount: 165, type: 'expense', category: 'Entertainment', date: pastDate(3, 24) },

    // 4 months ago
    { id: 'tx-m4-1', title: 'Monthly Tech Corp Salary', amount: 4650, type: 'income', category: 'Salary', date: pastDate(4, 1) },
    { id: 'tx-m4-2', title: 'Landing Page Freelance Sprint', amount: 820, type: 'income', category: 'Freelance', date: pastDate(4, 18) },
    { id: 'tx-m4-3', title: 'Apartment Rent & Electric', amount: 1220, type: 'expense', category: 'Bills', date: pastDate(4, 2) },
    { id: 'tx-m4-4', title: 'Groceries & Coffee Shops', amount: 415, type: 'expense', category: 'Food', date: pastDate(4, 10) },
    { id: 'tx-m4-5', title: 'Metro Pass & Bike Service', amount: 160, type: 'expense', category: 'Transportation', date: pastDate(4, 14) },
    { id: 'tx-m4-6', title: 'Annual Physical & Lab Tests', amount: 115, type: 'expense', category: 'Healthcare', date: pastDate(4, 21) },

    // 5 months ago
    { id: 'tx-m5-1', title: 'Monthly Tech Corp Salary', amount: 4650, type: 'income', category: 'Salary', date: pastDate(5, 1) },
    { id: 'tx-m5-2', title: 'Used Monitor Resale', amount: 240, type: 'income', category: 'Other Income', date: pastDate(5, 19) },
    { id: 'tx-m5-3', title: 'Apartment Rent & Utilities', amount: 1210, type: 'expense', category: 'Bills', date: pastDate(5, 2) },
    { id: 'tx-m5-4', title: 'Groceries & Pantry Restock', amount: 390, type: 'expense', category: 'Food', date: pastDate(5, 7) },
    { id: 'tx-m5-5', title: 'Headphones & Accessories', amount: 265, type: 'expense', category: 'Shopping', date: pastDate(5, 15) },
    { id: 'tx-m5-6', title: 'Music Festival Pass', amount: 195, type: 'expense', category: 'Entertainment', date: pastDate(5, 26) },
  ];

  return [...currentMonthItems, ...historicalItems].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
}
