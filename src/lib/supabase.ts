import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  Wallet,
  Category,
  Transaction,
  Budget,
  SavingsGoal,
  DebtLoan,
  RecurringBill,
  QuickRepeatTemplate,
} from '../types';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

const SUPABASE_CONFIG_KEY = 'cf_pro_supabase_config_v2';

export function getStoredSupabaseConfig(): SupabaseConfig | null {
  try {
    const envUrl = import.meta.env.VITE_SUPABASE_URL;
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (envUrl && envKey) {
      return { url: envUrl, anonKey: envKey };
    }

    const item = localStorage.getItem(SUPABASE_CONFIG_KEY);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

export function saveStoredSupabaseConfig(config: SupabaseConfig | null) {
  if (!config) {
    localStorage.removeItem(SUPABASE_CONFIG_KEY);
  } else {
    localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify(config));
  }
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const config = getStoredSupabaseConfig();
  if (!config || !config.url || !config.anonKey) {
    supabaseInstance = null;
    return null;
  }

  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(config.url, config.anonKey, {
        auth: { persistSession: false },
      });
    } catch {
      supabaseInstance = null;
    }
  }

  return supabaseInstance;
}

export function resetSupabaseClient() {
  supabaseInstance = null;
}

/**
 * Fetch all financial tables from Supabase Cloud
 */
export async function fetchAllCloudData() {
  const client = getSupabase();
  if (!client) return null;

  try {
    const [
      { data: wallets },
      { data: categories },
      { data: transactions },
      { data: budgets },
      { data: goals },
      { data: debts },
      { data: bills },
      { data: templates },
    ] = await Promise.all([
      client.from('wallets').select('*'),
      client.from('categories').select('*'),
      client.from('transactions').select('*').order('date', { ascending: false }),
      client.from('budgets').select('*'),
      client.from('savings_goals').select('*'),
      client.from('debts_loans').select('*'),
      client.from('recurring_bills').select('*'),
      client.from('quick_templates').select('*'),
    ]);

    // Map snake_case DB columns to camelCase TypeScript models
    const mappedWallets: Wallet[] = (wallets || []).map((w: any) => ({
      id: w.id,
      name: w.name,
      type: w.type,
      categoryGroup: w.category_group || 'liquid',
      balance: Number(w.balance) || 0,
      currency: w.currency || 'IDR',
      color: w.color || '#3B82F6',
      icon: w.icon || 'Wallet',
      accountNumber: w.account_number || undefined,
    }));

    const mappedTransactions: Transaction[] = (transactions || []).map((t: any) => ({
      id: t.id,
      type: t.type,
      amount: Number(t.amount) || 0,
      adminFee: t.admin_fee ? Number(t.admin_fee) : undefined,
      description: t.description,
      category: t.category,
      subcategory: t.subcategory || undefined,
      walletId: t.wallet_id,
      toWalletId: t.to_wallet_id || undefined,
      date: t.date,
      notes: t.notes || undefined,
      tags: t.tags || undefined,
      createdAt: t.created_at,
    }));

    const mappedBudgets: Budget[] = (budgets || []).map((b: any) => ({
      id: b.id,
      categoryId: b.category_id,
      monthlyLimit: Number(b.monthly_limit) || 0,
      period: b.period,
    }));

    const mappedGoals: SavingsGoal[] = (goals || []).map((g: any) => ({
      id: g.id,
      name: g.name,
      targetAmount: Number(g.target_amount) || 0,
      currentAmount: Number(g.current_amount) || 0,
      targetDate: g.target_date || '2026-12-31',
      color: g.color || '#10B981',
      icon: g.icon || 'Target',
    }));

    const mappedDebts: DebtLoan[] = (debts || []).map((d: any) => ({
      id: d.id,
      personName: d.person_name,
      type: d.type,
      amount: Number(d.amount) || 0,
      paidAmount: Number(d.paid_amount) || 0,
      dueDate: d.due_date || undefined,
      notes: d.notes || undefined,
      status: d.status || 'active',
      walletId: d.wallet_id || '',
      createdAt: d.created_at,
    }));

    const mappedBills: RecurringBill[] = (bills || []).map((b: any) => ({
      id: b.id,
      name: b.name,
      amount: Number(b.amount) || 0,
      dueDay: Number(b.due_day) || 1,
      category: b.category,
      walletId: b.wallet_id,
      icon: b.icon || 'Receipt',
      isPaidThisMonth: Boolean(b.is_paid_this_month),
      lastPaidPeriod: b.last_paid_period || undefined,
    }));

    const mappedTemplates: QuickRepeatTemplate[] = (templates || []).map((t: any) => ({
      id: t.id,
      label: t.label,
      type: t.type,
      amount: Number(t.amount) || 0,
      description: t.description,
      category: t.category || '',
      walletId: t.wallet_id || '',
      icon: t.icon || 'Sparkles',
    }));

    return {
      wallets: mappedWallets,
      categories: categories || [],
      transactions: mappedTransactions,
      budgets: mappedBudgets,
      savingsGoals: mappedGoals,
      debtsLoans: mappedDebts,
      recurringBills: mappedBills,
      quickTemplates: mappedTemplates,
    };
  } catch (err) {
    console.error('Failed to fetch data from Supabase:', err);
    return null;
  }
}

/**
 * Upload all local data to Supabase (Initial seed or full sync)
 */
export async function pushAllLocalToCloud(local: {
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  debtsLoans: DebtLoan[];
  recurringBills: RecurringBill[];
  quickTemplates: QuickRepeatTemplate[];
}) {
  const client = getSupabase();
  if (!client) throw new Error('Supabase client belum terhubung.');

  // Upsert Wallets
  const dbWallets = local.wallets.map((w) => ({
    id: w.id,
    name: w.name,
    type: w.type,
    category_group: w.categoryGroup,
    balance: w.balance,
    currency: w.currency,
    color: w.color,
    icon: w.icon,
    account_number: w.accountNumber || null,
  }));
  if (dbWallets.length > 0) await client.from('wallets').upsert(dbWallets);

  // Upsert Categories
  const dbCategories = local.categories.map((c) => ({
    id: c.id,
    name: c.name,
    type: c.type,
    icon: c.icon,
    color: c.color,
    subcategories: c.subcategories || [],
  }));
  if (dbCategories.length > 0) await client.from('categories').upsert(dbCategories);

  // Upsert Transactions
  const dbTxs = local.transactions.map((t) => ({
    id: t.id,
    type: t.type,
    amount: t.amount,
    admin_fee: t.adminFee || 0,
    description: t.description,
    category: t.category,
    subcategory: t.subcategory || null,
    wallet_id: t.walletId,
    to_wallet_id: t.toWalletId || null,
    date: t.date,
    notes: t.notes || null,
    tags: t.tags || [],
  }));
  if (dbTxs.length > 0) await client.from('transactions').upsert(dbTxs);

  // Upsert Budgets
  const dbBudgets = local.budgets.map((b) => ({
    id: b.id,
    category_id: b.categoryId,
    monthly_limit: b.monthlyLimit,
    period: b.period,
  }));
  if (dbBudgets.length > 0) await client.from('budgets').upsert(dbBudgets);

  // Upsert Goals
  const dbGoals = local.savingsGoals.map((g) => ({
    id: g.id,
    name: g.name,
    target_amount: g.targetAmount,
    current_amount: g.currentAmount,
    target_date: g.targetDate || null,
    color: g.color,
    icon: g.icon,
  }));
  if (dbGoals.length > 0) await client.from('savings_goals').upsert(dbGoals);

  // Upsert Debts
  const dbDebts = local.debtsLoans.map((d) => ({
    id: d.id,
    person_name: d.personName,
    type: d.type,
    amount: d.amount,
    paid_amount: d.paidAmount,
    due_date: d.dueDate || null,
    notes: d.notes || null,
    status: d.status,
    wallet_id: d.walletId || null,
  }));
  if (dbDebts.length > 0) await client.from('debts_loans').upsert(dbDebts);

  // Upsert Recurring Bills
  const dbBills = local.recurringBills.map((b) => ({
    id: b.id,
    name: b.name,
    amount: b.amount,
    due_day: b.dueDay,
    category: b.category,
    wallet_id: b.walletId,
    icon: b.icon,
    is_paid_this_month: b.isPaidThisMonth,
    last_paid_period: b.lastPaidPeriod || null,
  }));
  if (dbBills.length > 0) await client.from('recurring_bills').upsert(dbBills);

  // Upsert Quick Templates
  const dbTemplates = local.quickTemplates.map((t) => ({
    id: t.id,
    label: t.label,
    type: t.type,
    amount: t.amount,
    description: t.description,
    category: t.category,
    wallet_id: t.walletId,
    icon: t.icon,
  }));
  if (dbTemplates.length > 0) await client.from('quick_templates').upsert(dbTemplates);

  return true;
}

/**
 * Asynchronous background sync for a single transaction addition
 */
export async function cloudSyncAddTransaction(tx: Transaction, updatedWallets: Wallet[]) {
  const client = getSupabase();
  if (!client) return;

  try {
    // 1. Insert transaction
    await client.from('transactions').upsert({
      id: tx.id,
      type: tx.type,
      amount: tx.amount,
      admin_fee: tx.adminFee || 0,
      description: tx.description,
      category: tx.category,
      subcategory: tx.subcategory || null,
      wallet_id: tx.walletId,
      to_wallet_id: tx.toWalletId || null,
      date: tx.date,
      notes: tx.notes || null,
      tags: tx.tags || [],
    });

    // 2. Update wallet balances
    const relevantWallets = updatedWallets.filter(
      (w) => w.id === tx.walletId || w.id === tx.toWalletId
    );
    if (relevantWallets.length > 0) {
      await client.from('wallets').upsert(
        relevantWallets.map((w) => ({
          id: w.id,
          name: w.name,
          type: w.type,
          category_group: w.categoryGroup,
          balance: w.balance,
          currency: w.currency,
          color: w.color,
          icon: w.icon,
          account_number: w.accountNumber || null,
        }))
      );
    }
  } catch (err) {
    console.warn('Background Supabase sync add transaction failed:', err);
  }
}

/**
 * Asynchronous background sync for deleting a transaction
 */
export async function cloudSyncDeleteTransaction(txId: string, updatedWallets: Wallet[]) {
  const client = getSupabase();
  if (!client) return;

  try {
    await client.from('transactions').delete().eq('id', txId);
    if (updatedWallets.length > 0) {
      await client.from('wallets').upsert(
        updatedWallets.map((w) => ({
          id: w.id,
          name: w.name,
          type: w.type,
          category_group: w.categoryGroup,
          balance: w.balance,
          currency: w.currency,
          color: w.color,
          icon: w.icon,
          account_number: w.accountNumber || null,
        }))
      );
    }
  } catch (err) {
    console.warn('Background Supabase sync delete transaction failed:', err);
  }
}
