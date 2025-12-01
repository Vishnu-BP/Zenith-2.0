/**
 * ZENITH - Finance Hooks
 * Custom hooks for financial data fetching
 * Simplified for single-user (no auth token needed)
 */

import { useCallback, useEffect, useState } from 'react';

import {
  Account,
  Budget,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '@/lib/database.types';
import {
  createAccount,
  createBudget,
  createTransaction,
  deleteAccount,
  deleteBudget,
  deleteTransaction,
  getAccounts,
  getBudgetProgress,
  getIncomeVsExpense,
  getSpendingByCategory,
  getTransactions,
  getDailySpending,
  updateAccount,
  updateBudget,
  updateTransaction,
} from '@/lib/finance.service';

// =============================================================================
// useAccounts Hook
// =============================================================================

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAccounts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAccounts();
      setAccounts(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch accounts'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addAccount = useCallback(
    async (account: Omit<Account, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      const newAccount = await createAccount(account);
      setAccounts((prev) => [...prev, newAccount]);
      return newAccount;
    },
    []
  );

  const editAccount = useCallback(
    async (accountId: string, updates: Partial<Account>) => {
      const updated = await updateAccount(accountId, updates);
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? updated : a)));
      return updated;
    },
    []
  );

  const removeAccount = useCallback(async (accountId: string) => {
    await deleteAccount(accountId);
    setAccounts((prev) => prev.filter((a) => a.id !== accountId));
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const defaultAccount = accounts.find((a) => a.is_default);

  return {
    accounts,
    isLoading,
    error,
    totalBalance,
    defaultAccount,
    refresh: fetchAccounts,
    addAccount,
    editAccount,
    removeAccount,
  };
}

// =============================================================================
// useTransactions Hook
// =============================================================================

interface TransactionFilters {
  accountId?: string;
  type?: TransactionType;
  category?: TransactionCategory;
  startDate?: string;
  endDate?: string;
  limit?: number;
}

export function useTransactions(filters?: TransactionFilters) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTransactions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getTransactions(filters);
      setTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch transactions'));
    } finally {
      setIsLoading(false);
    }
  }, [filters?.accountId, filters?.type, filters?.category, filters?.startDate, filters?.endDate, filters?.limit]);

  const addTransaction = useCallback(
    async (
      transaction: Omit<Transaction, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'account'>
    ) => {
      const newTransaction = await createTransaction(transaction);
      setTransactions((prev) => [newTransaction, ...prev]);
      return newTransaction;
    },
    []
  );

  const editTransaction = useCallback(
    async (transactionId: string, updates: Partial<Transaction>) => {
      const updated = await updateTransaction(transactionId, updates);
      setTransactions((prev) => prev.map((t) => (t.id === transactionId ? updated : t)));
      return updated;
    },
    []
  );

  const removeTransaction = useCallback(async (transactionId: string) => {
    await deleteTransaction(transactionId);
    setTransactions((prev) => prev.filter((t) => t.id !== transactionId));
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const incomeTotal = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenseTotal = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    transactions,
    isLoading,
    error,
    incomeTotal,
    expenseTotal,
    refresh: fetchTransactions,
    addTransaction,
    editTransaction,
    removeTransaction,
  };
}

// =============================================================================
// useBudgets Hook
// =============================================================================

interface BudgetWithProgress {
  budget: Budget;
  spent: number;
  percentage: number;
}

export function useBudgets() {
  const [budgets, setBudgets] = useState<BudgetWithProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchBudgets = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getBudgetProgress();
      setBudgets(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch budgets'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addBudget = useCallback(
    async (budget: Omit<Budget, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      await createBudget(budget);
      await fetchBudgets();
    },
    [fetchBudgets]
  );

  const editBudget = useCallback(
    async (budgetId: string, updates: Partial<Budget>) => {
      await updateBudget(budgetId, updates);
      await fetchBudgets();
    },
    [fetchBudgets]
  );

  const removeBudget = useCallback(async (budgetId: string) => {
    await deleteBudget(budgetId);
    setBudgets((prev) => prev.filter((b) => b.budget.id !== budgetId));
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, []);

  const overBudgetCount = budgets.filter((b) => b.percentage >= 100).length;
  const totalBudget = budgets.reduce((sum, b) => sum + b.budget.limit_amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);

  return {
    budgets,
    isLoading,
    error,
    overBudgetCount,
    totalBudget,
    totalSpent,
    refresh: fetchBudgets,
    addBudget,
    editBudget,
    removeBudget,
  };
}

// =============================================================================
// useFinanceAnalytics Hook
// =============================================================================

interface AnalyticsData {
  incomeVsExpense: { income: number; expense: number };
  categorySpending: { category: TransactionCategory; total: number }[];
  dailySpending: { date: string; amount: number }[];
}

export function useFinanceAnalytics(period: 'week' | 'month' | 'year' = 'month') {
  const [data, setData] = useState<AnalyticsData>({
    incomeVsExpense: { income: 0, expense: 0 },
    categorySpending: [],
    dailySpending: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const getDateRange = useCallback(() => {
    const now = new Date();
    const endDate = now.toISOString().split('T')[0];
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now);
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate = new Date(now);
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate,
    };
  }, [period]);

  const fetchAnalytics = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const { startDate, endDate } = getDateRange();
      const days = period === 'week' ? 7 : period === 'month' ? 30 : 365;

      const [incomeVsExpense, categorySpending, dailySpending] = await Promise.all([
        getIncomeVsExpense(startDate, endDate),
        getSpendingByCategory(startDate, endDate),
        getDailySpending(days),
      ]);

      setData({ incomeVsExpense, categorySpending, dailySpending });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch analytics'));
    } finally {
      setIsLoading(false);
    }
  }, [period, getDateRange]);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const netFlow = data.incomeVsExpense.income - data.incomeVsExpense.expense;
  const savingsRate =
    data.incomeVsExpense.income > 0
      ? ((data.incomeVsExpense.income - data.incomeVsExpense.expense) /
          data.incomeVsExpense.income) *
        100
      : 0;

  return {
    ...data,
    isLoading,
    error,
    netFlow,
    savingsRate,
    refresh: fetchAnalytics,
  };
}

// =============================================================================
// useFinanceSummary Hook (For Dashboard)
// =============================================================================

export function useFinanceSummary() {
  const [summary, setSummary] = useState({
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpense: 0,
    accountCount: 0,
    recentTransactions: [] as Transaction[],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSummary = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .split('T')[0];
      const endOfMonth = now.toISOString().split('T')[0];

      const [accounts, incomeExpense, transactions] = await Promise.all([
        getAccounts(),
        getIncomeVsExpense(startOfMonth, endOfMonth),
        getTransactions({ limit: 5 }),
      ]);

      const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

      setSummary({
        totalBalance,
        monthlyIncome: incomeExpense.income,
        monthlyExpense: incomeExpense.expense,
        accountCount: accounts.length,
        recentTransactions: transactions,
      });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch summary'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, []);

  return {
    ...summary,
    isLoading,
    error,
    refresh: fetchSummary,
  };
}
