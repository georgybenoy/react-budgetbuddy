const STORAGE_KEYS = {
  TRANSACTIONS: 'budgetbuddy_transactions_v2',
  BUDGETS: 'budgetbuddy_budgets_v2',
  SETTINGS: 'budgetbuddy_settings_v2',
};

const LEGACY_KEYS = [
  'budgetbuddy_transactions_v1',
  'budgetbuddy_budgets_v1',
  'budgetbuddy_settings_v1',
];

const DEFAULT_SETTINGS = {
  currency: 'INR',
};

const INR_MIGRATION_FLAG = 'budgetbuddy_inr_default_v1';

function safeParse(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function createEmptyState() {
  return {
    transactions: [],
    budgets: {
      monthlyLimit: 0,
      categories: {},
    },
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadAppState() {
  // Clear legacy v1 demo-seeded storage keys if present
  try {
    for (const legacyKey of LEGACY_KEYS) {
      localStorage.removeItem(legacyKey);
    }
  } catch {
    // Ignore storage access errors
  }

  const rawTx = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  const rawBudgets = localStorage.getItem(STORAGE_KEYS.BUDGETS);
  const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);

  if (rawTx === null && rawBudgets === null) {
    const initial = createEmptyState();
    saveTransactions(initial.transactions);
    saveBudgets(initial.budgets);
    saveSettings(initial.settings);
    return initial;
  }

  const transactions = safeParse(rawTx, []);
  const budgets = safeParse(rawBudgets, {
    monthlyLimit: 0,
    categories: {},
  });
  let settings = safeParse(rawSettings, { ...DEFAULT_SETTINGS });

  // Migrate pre-existing default USD sessions to INR once
  try {
    if (!localStorage.getItem(INR_MIGRATION_FLAG)) {
      if (!settings?.currency || settings.currency === 'USD') {
        settings = { ...settings, currency: 'INR' };
        saveSettings(settings);
      }
      localStorage.setItem(INR_MIGRATION_FLAG, '1');
    }
  } catch {
    // Ignore storage access errors
  }

  return {
    transactions: Array.isArray(transactions) ? transactions : [],
    budgets: {
      monthlyLimit:
        typeof budgets?.monthlyLimit === 'number' && budgets.monthlyLimit >= 0
          ? budgets.monthlyLimit
          : 0,
      categories:
        budgets?.categories && typeof budgets.categories === 'object'
          ? budgets.categories
          : {},
    },
    settings: {
      currency: settings?.currency || 'INR',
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

export function clearAllStorage() {
  const emptyState = createEmptyState();
  saveTransactions(emptyState.transactions);
  saveBudgets(emptyState.budgets);
  saveSettings(emptyState.settings);
  return emptyState;
}
