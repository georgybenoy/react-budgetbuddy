import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearAllStorage,
  loadAppState,
  resetDemoStorage,
  saveBudgets,
  saveSettings,
  saveTransactions,
} from '../utils/storage';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/constants';

const BudgetContext = createContext(null);

function sortTransactionsDesc(list) {
  return [...list].sort((a, b) => {
    const dateDiff = (b.date || '').localeCompare(a.date || '');
    if (dateDiff !== 0) return dateDiff;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `tx-${crypto.randomUUID()}`;
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function BudgetProvider({ children }) {
  const [initialState] = useState(() => loadAppState());
  const [transactions, setTransactions] = useState(() =>
    sortTransactionsDesc(initialState.transactions)
  );
  const [budgets, setBudgets] = useState(initialState.budgets);
  const [settings, setSettings] = useState(initialState.settings);
  const [toasts, setToasts] = useState([]);
  const [txModalState, setTxModalState] = useState({
    isOpen: false,
    editingTransaction: null,
  });

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveBudgets(budgets);
  }, [budgets]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const openAddTransactionModal = useCallback(() => {
    setTxModalState({ isOpen: true, editingTransaction: null });
  }, []);

  const openEditTransactionModal = useCallback((transaction) => {
    setTxModalState({ isOpen: true, editingTransaction: transaction });
  }, []);

  const closeTransactionModal = useCallback(() => {
    setTxModalState({ isOpen: false, editingTransaction: null });
  }, []);

  const validateTransactionInput = (data) => {
    const title = String(data.title || '').trim();
    const amount = Number(data.amount);
    const type = data.type;
    const category = data.category;
    const date = data.date;

    if (!title) return 'Please enter a transaction title.';
    if (title.length > 80) return 'Title must be 80 characters or fewer.';
    if (!Number.isFinite(amount) || amount <= 0) {
      return 'Amount must be a valid number greater than zero.';
    }
    if (type !== 'income' && type !== 'expense') {
      return 'Transaction type must be income or expense.';
    }
    const validCategories =
      type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!validCategories.includes(category)) {
      return 'Please select a valid category.';
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return 'Please select a valid date.';
    }
    return null;
  };

  const addTransaction = useCallback(
    (data) => {
      const error = validateTransactionInput(data);
      if (error) {
        notify(error, 'error');
        return { ok: false, error };
      }

      const newTx = {
        id: generateId(),
        title: String(data.title).trim(),
        amount: Math.round(Number(data.amount) * 100) / 100,
        type: data.type,
        category: data.category,
        date: data.date,
        createdAt: Date.now(),
      };

      setTransactions((prev) => sortTransactionsDesc([newTx, ...prev]));
      notify(
        `${newTx.type === 'income' ? 'Income' : 'Expense'} "${newTx.title}" added.`
      );
      return { ok: true, transaction: newTx };
    },
    [notify]
  );

  const updateTransaction = useCallback(
    (id, data) => {
      const error = validateTransactionInput(data);
      if (error) {
        notify(error, 'error');
        return { ok: false, error };
      }

      setTransactions((prev) =>
        sortTransactionsDesc(
          prev.map((tx) =>
            tx.id === id
              ? {
                  ...tx,
                  title: String(data.title).trim(),
                  amount: Math.round(Number(data.amount) * 100) / 100,
                  type: data.type,
                  category: data.category,
                  date: data.date,
                }
              : tx
          )
        )
      );
      notify(`Transaction "${String(data.title).trim()}" updated.`);
      return { ok: true };
    },
    [notify]
  );

  const deleteTransaction = useCallback(
    (id) => {
      const target = transactions.find((tx) => tx.id === id);
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      if (target) {
        notify(`Deleted "${target.title}".`);
      }
    },
    [transactions, notify]
  );

  const setMonthlyBudget = useCallback(
    (limit) => {
      const numeric = Number(limit);
      if (!Number.isFinite(numeric) || numeric < 0) {
        notify('Monthly budget must be zero or a positive amount.', 'error');
        return false;
      }
      const rounded = Math.round(numeric * 100) / 100;
      setBudgets((prev) => ({ ...prev, monthlyLimit: rounded }));
      notify('Monthly budget limit saved.');
      return true;
    },
    [notify]
  );

  const setCategoryBudget = useCallback(
    (category, limit) => {
      if (!EXPENSE_CATEGORIES.includes(category)) {
        notify('Invalid expense category.', 'error');
        return false;
      }
      const numeric = Number(limit);
      if (!Number.isFinite(numeric) || numeric <= 0) {
        notify('Category budget must be greater than zero.', 'error');
        return false;
      }
      const rounded = Math.round(numeric * 100) / 100;
      setBudgets((prev) => ({
        ...prev,
        categories: {
          ...prev.categories,
          [category]: rounded,
        },
      }));
      notify(`${category} budget saved.`);
      return true;
    },
    [notify]
  );

  const removeCategoryBudget = useCallback(
    (category) => {
      setBudgets((prev) => {
        const nextCategories = { ...prev.categories };
        delete nextCategories[category];
        return { ...prev, categories: nextCategories };
      });
      notify(`Removed ${category} budget limit.`);
    },
    [notify]
  );

  const updateSettings = useCallback(
    (partial) => {
      setSettings((prev) => ({ ...prev, ...partial }));
      notify('Preferences updated.');
    },
    [notify]
  );

  const resetToDemo = useCallback(() => {
    const demo = resetDemoStorage();
    setTransactions(sortTransactionsDesc(demo.transactions));
    setBudgets(demo.budgets);
    setSettings(demo.settings);
    notify('Sample demo data has been restored.');
  }, [notify]);

  const clearAllData = useCallback(() => {
    const cleared = clearAllStorage();
    setTransactions([]);
    setBudgets(cleared.budgets);
    setSettings(cleared.settings);
    notify('All application data has been cleared.');
  }, [notify]);

  const value = useMemo(
    () => ({
      transactions,
      budgets,
      settings,
      toasts,
      txModalState,
      notify,
      dismissToast,
      openAddTransactionModal,
      openEditTransactionModal,
      closeTransactionModal,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      setMonthlyBudget,
      setCategoryBudget,
      removeCategoryBudget,
      updateSettings,
      resetToDemo,
      clearAllData,
    }),
    [
      transactions,
      budgets,
      settings,
      toasts,
      txModalState,
      notify,
      dismissToast,
      openAddTransactionModal,
      openEditTransactionModal,
      closeTransactionModal,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      setMonthlyBudget,
      setCategoryBudget,
      removeCategoryBudget,
      updateSettings,
      resetToDemo,
      clearAllData,
    ]
  );

  return (
    <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>
  );
}

export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return ctx;
}
