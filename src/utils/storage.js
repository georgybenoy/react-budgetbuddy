import {
  createSampleTransactions,
  DEFAULT_CATEGORY_BUDGETS,
  DEFAULT_MONTHLY_BUDGET,
} from './constants';

const STORAGE_KEYS = {
  TRANSACTIONS: 'budgetbuddy_transactions_v1',
  BUDGETS: 'budgetbuddy_budgets_v1',
  SETTINGS: 'budgetbuddy_settings_v1',
};

const DEFAULT_SETTINGS = {
  currency: 'USD',
};

function safeParse(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function createInitialDemoState() {
  return {
    transactions: createSampleTransactions(),
    budgets: {
      monthlyLimit: DEFAULT_MONTHLY_BUDGET,
      categories: { ...DEFAULT_CATEGORY_BUDGETS },
    },
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadAppState() {
  const rawTx = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  const rawBudgets = localStorage.getItem(STORAGE_KEYS.BUDGETS);
  const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);

  // First-time visit: seed realistic demo data and persist immediately
  if (rawTx === null && rawBudgets === null) {
    const initial = createInitialDemoState();
    saveTransactions(initial.transactions);
    saveBudgets(initial.budgets);
    saveSettings(initial.settings);
    return initial;
  }

  const transactions = safeParse(rawTx, []);
  const budgets = safeParse(rawBudgets, {
    monthlyLimit: DEFAULT_MONTHLY_BUDGET,
    categories: { ...DEFAULT_CATEGORY_BUDGETS },
  });
  const settings = safeParse(rawSettings, { ...DEFAULT_SETTINGS });

  return {
    transactions: Array.isArray(transactions) ? transactions : [],
    budgets: {
      monthlyLimit:
        typeof budgets?.monthlyLimit === 'number' && budgets.monthlyLimit >= 0
          ? budgets.monthlyLimit
          : DEFAULT_MONTHLY_BUDGET,
      categories:
        budgets?.categories && typeof budgets.categories === 'object'
          ? budgets.categories
          : {},
    },
    settings: {
      currency: settings?.currency || 'USD',
    },
  };
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch {
    // Ignore storage quota issues silently
  }
}

export function saveBudgets(budgets) {
  try {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
  } catch {
    // Ignore storage quota issues silently
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues silently
  }
}

export function resetDemoStorage() {
  const demo = createInitialDemoState();
  saveTransactions(demo.transactions);
  saveBudgets(demo.budgets);
  saveSettings(demo.settings);
  return demo;
}

export function clearAllStorage() {
  const emptyState = {
    transactions: [],
    budgets: {
      monthlyLimit: 0,
      categories: {},
    },
    settings: { ...DEFAULT_SETTINGS },
  };
  saveTransactions(emptyState.transactions);
  saveBudgets(emptyState.budgets);
  saveSettings(emptyState.settings);
  return emptyState;
}
