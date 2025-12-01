/**
 * ZENITH - Finance Service
 * Supabase operations for financial data
 * Simplified for single-user (no auth token needed)
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import {
  Account,
  Budget,
  Transaction,
  TransactionCategory,
  TransactionType,
} from './database.types';

// =============================================================================
// ACCOUNTS
// =============================================================================

export async function getAccounts(): Promise<Account[]> {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function getAccount(accountId: string): Promise<Account | null> {
  const { data, error } = await supabase.from('accounts').select('*').eq('id', accountId).single();
  if (error) throw error;
  return data;
}

export async function createAccount(
  account: Omit<Account, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<Account> {
  const { data, error } = await supabase.from('accounts').insert({ ...account, user_id: SINGLE_USER_ID }).select().single();
  if (error) throw error;
  return data;
}

export async function updateAccount(accountId: string, updates: Partial<Account>): Promise<Account> {
  const { data, error } = await supabase
    .from('accounts')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', accountId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAccount(accountId: string): Promise<void> {
  const { error } = await supabase.from('accounts').delete().eq('id', accountId);
  if (error) throw error;
}

export async function getTotalBalance(): Promise<number> {
  const accounts = await getAccounts();
  return accounts.reduce((sum, acc) => sum + acc.balance, 0);
}

// =============================================================================
// TRANSACTIONS
// =============================================================================

export async function getTransactions(options?: {
  accountId?: string;
  type?: TransactionType;
  category?: TransactionCategory;
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<Transaction[]> {
  let query = supabase
    .from('transactions')
    .select('*, account:accounts(*)')
    .order('date', { ascending: false });

  if (options?.accountId) query = query.eq('account_id', options.accountId);
  if (options?.type) query = query.eq('type', options.type);
  if (options?.category) query = query.eq('category', options.category);
  if (options?.startDate) query = query.gte('date', options.startDate);
  if (options?.endDate) query = query.lte('date', options.endDate);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getTransaction(transactionId: string): Promise<Transaction | null> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, account:accounts(*)')
    .eq('id', transactionId)
    .single();

  if (error) throw error;
  return data;
}

export async function createTransaction(
  transaction: Omit<Transaction, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'account'>
): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .insert({ ...transaction, user_id: SINGLE_USER_ID })
    .select('*, account:accounts(*)')
    .single();

  if (error) throw error;

  // Update account balance
  const balanceChange = transaction.type === 'income' ? transaction.amount : -transaction.amount;
  await supabase.rpc('update_account_balance', {
    p_account_id: transaction.account_id,
    p_amount: balanceChange,
  });

  return data;
}

export async function updateTransaction(
  transactionId: string,
  updates: Partial<Transaction>
): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', transactionId)
    .select('*, account:accounts(*)')
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTransaction(transactionId: string): Promise<void> {
  // Get the transaction first to reverse the balance
  const { data: transaction } = await supabase
    .from('transactions')
    .select('*')
    .eq('id', transactionId)
    .single();

  if (transaction) {
    const balanceChange = transaction.type === 'income' ? -transaction.amount : transaction.amount;
    await supabase.rpc('update_account_balance', {
      p_account_id: transaction.account_id,
      p_amount: balanceChange,
    });
  }

  const { error } = await supabase.from('transactions').delete().eq('id', transactionId);
  if (error) throw error;
}

// =============================================================================
// BUDGETS
// =============================================================================

export async function getBudgets(): Promise<Budget[]> {
  const { data, error } = await supabase
    .from('budgets')
    .select('*')
    .order('category', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createBudget(
  budget: Omit<Budget, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<Budget> {
  const { data, error } = await supabase.from('budgets').insert({ ...budget, user_id: SINGLE_USER_ID }).select().single();
  if (error) throw error;
  return data;
}

export async function updateBudget(budgetId: string, updates: Partial<Budget>): Promise<Budget> {
  const { data, error } = await supabase
    .from('budgets')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', budgetId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteBudget(budgetId: string): Promise<void> {
  const { error } = await supabase.from('budgets').delete().eq('id', budgetId);
  if (error) throw error;
}

// =============================================================================
// ANALYTICS
// =============================================================================

export async function getSpendingByCategory(
  startDate: string,
  endDate: string
): Promise<{ category: TransactionCategory; total: number }[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('category, amount')
    .eq('type', 'expense')
    .gte('date', startDate)
    .lte('date', endDate);

  if (error) throw error;

  const grouped = (data || []).reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  return Object.entries(grouped)
    .map(([category, total]) => ({ category: category as TransactionCategory, total }))
    .sort((a, b) => b.total - a.total);
}

export async function getIncomeVsExpense(
  startDate: string,
  endDate: string
): Promise<{ income: number; expense: number }> {
  const { data, error } = await supabase
    .from('transactions')
    .select('type, amount')
    .gte('date', startDate)
    .lte('date', endDate);

  if (error) throw error;

  const result = { income: 0, expense: 0 };
  (data || []).forEach((t) => {
    if (t.type === 'income') result.income += t.amount;
    else result.expense += t.amount;
  });

  return result;
}

export async function getDailySpending(days: number = 7): Promise<{ date: string; amount: number }[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from('transactions')
    .select('date, amount')
    .eq('type', 'expense')
    .gte('date', startDate.toISOString().split('T')[0]);

  if (error) throw error;

  const grouped = (data || []).reduce((acc, t) => {
    const date = t.date.split('T')[0];
    acc[date] = (acc[date] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const result: { date: string; amount: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    result.push({ date: dateStr, amount: grouped[dateStr] || 0 });
  }

  return result;
}

export async function getBudgetProgress(): Promise<{ budget: Budget; spent: number; percentage: number }[]> {
  const budgets = await getBudgets();
  const now = new Date();
  const results = [];

  for (const budget of budgets) {
    let startDate: Date;

    switch (budget.period) {
      case 'weekly':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    const { data } = await supabase
      .from('transactions')
      .select('amount')
      .eq('type', 'expense')
      .eq('category', budget.category)
      .gte('date', startDate.toISOString().split('T')[0]);

    const spent = (data || []).reduce((sum, t) => sum + t.amount, 0);
    const percentage = (spent / budget.limit_amount) * 100;

    results.push({ budget, spent, percentage });
  }

  return results;
}
