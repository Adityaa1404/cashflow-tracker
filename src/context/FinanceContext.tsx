import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Wallet,
  Category,
  Transaction,
  Budget,
  SavingsGoal,
  DebtLoan,
  RecurringBill,
  QuickRepeatTemplate,
  FilterState,
} from '../types';
import {
  INITIAL_WALLETS,
  INITIAL_CATEGORIES,
  INITIAL_TRANSACTIONS,
  INITIAL_BUDGETS,
  INITIAL_GOALS,
  INITIAL_DEBTS,
  INITIAL_RECURRING_BILLS,
  INITIAL_QUICK_TEMPLATES,
} from '../data/initialData';
import { FullBackupPayload } from '../utils/exporter';
import {
  getSupabase,
  fetchAllCloudData,
  cloudSyncAddTransaction,
  cloudSyncDeleteTransaction,
} from '../lib/supabase';

interface UndoSnapshot {
  transaction: Transaction;
  prevWallets: Wallet[];
  message: string;
}

interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
  showUndo?: boolean;
}

interface FinanceContextType {
  // State
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  debtsLoans: DebtLoan[];
  recurringBills: RecurringBill[];
  quickTemplates: QuickRepeatTemplate[];
  privacyMode: boolean;
  filters: FilterState;
  toast: ToastMessage | null;

  // Setters & Actions
  setPrivacyMode: (enabled: boolean) => void;
  togglePrivacyMode: () => void;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  clearToast: () => void;
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error', showUndo?: boolean) => void;

  // Transactions
  addTransaction: (txData: Omit<Transaction, 'id' | 'createdAt'>) => Transaction;
  updateTransaction: (id: string, txData: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  undoLastAction: () => void;

  // Wallets & Reconciliation
  addWallet: (wallet: Omit<Wallet, 'id'>) => void;
  updateWallet: (id: string, wallet: Partial<Wallet>) => void;
  deleteWallet: (id: string) => void;
  reconcileWalletBalance: (walletId: string, realBalance: number, notes?: string) => void;

  // Goals
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  depositToGoal: (goalId: string, walletId: string, amount: number) => void;
  deleteGoal: (id: string) => void;

  // Debts & Loans
  addDebtLoan: (debt: Omit<DebtLoan, 'id' | 'createdAt' | 'paidAmount' | 'status'>) => void;
  settleDebtLoan: (debtId: string, amountPaid: number, walletId: string) => void;
  deleteDebtLoan: (id: string) => void;

  // Recurring Bills
  addRecurringBill: (bill: Omit<RecurringBill, 'id' | 'isPaidThisMonth'>) => void;
  payRecurringBill: (billId: string, walletId?: string) => void;
  deleteRecurringBill: (id: string) => void;

  // Budgets
  addBudget: (budget: Omit<Budget, 'id'>) => void;
  updateBudget: (id: string, monthlyLimit: number) => void;
  deleteBudget: (id: string) => void;

  // Quick Templates
  addQuickTemplate: (template: Omit<QuickRepeatTemplate, 'id'>) => void;
  deleteQuickTemplate: (id: string) => void;

  // Backup / Reset / Cloud Sync
  importFullData: (data: FullBackupPayload) => void;
  resetToDefaults: () => void;
  refreshFromCloud: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const STORAGE_KEYS = {
  WALLETS: 'cf_pro_wallets_v2',
  CATEGORIES: 'cf_pro_categories_v2',
  TRANSACTIONS: 'cf_pro_transactions_v2',
  BUDGETS: 'cf_pro_budgets_v2',
  GOALS: 'cf_pro_goals_v2',
  DEBTS: 'cf_pro_debts_v2',
  RECURRING: 'cf_pro_recurring_v2',
  TEMPLATES: 'cf_pro_templates_v2',
  PRIVACY: 'cf_pro_privacy_v2',
};

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wallets, setWallets] = useState<Wallet[]>(() => loadStorage(STORAGE_KEYS.WALLETS, INITIAL_WALLETS));
  const [categories, setCategories] = useState<Category[]>(() => loadStorage(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES));
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS));
  const [budgets, setBudgets] = useState<Budget[]>(() => loadStorage(STORAGE_KEYS.BUDGETS, INITIAL_BUDGETS));
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => loadStorage(STORAGE_KEYS.GOALS, INITIAL_GOALS));
  const [debtsLoans, setDebtsLoans] = useState<DebtLoan[]>(() => loadStorage(STORAGE_KEYS.DEBTS, INITIAL_DEBTS));
  const [recurringBills, setRecurringBills] = useState<RecurringBill[]>(() => loadStorage(STORAGE_KEYS.RECURRING, INITIAL_RECURRING_BILLS));
  const [quickTemplates, setQuickTemplates] = useState<QuickRepeatTemplate[]>(() => loadStorage(STORAGE_KEYS.TEMPLATES, INITIAL_QUICK_TEMPLATES));
  const [privacyMode, setPrivacyMode] = useState<boolean>(() => loadStorage(STORAGE_KEYS.PRIVACY, false));

  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    timeRange: 'this_month',
    sortBy: 'date',
    sortOrder: 'desc',
    type: 'all',
    walletId: 'all',
    categoryId: 'all',
  });

  // Sync to LocalStorage
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(wallets)); }, [wallets]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(savingsGoals)); }, [savingsGoals]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(debtsLoans)); }, [debtsLoans]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(recurringBills)); }, [recurringBills]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(quickTemplates)); }, [quickTemplates]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.PRIVACY, JSON.stringify(privacyMode)); }, [privacyMode]);

  const togglePrivacyMode = () => setPrivacyMode((prev) => !prev);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success', showUndo = false) => {
    setToast({ id: Date.now().toString(), message, type, showUndo });
  }, []);

  const clearToast = () => setToast(null);

  // Background Cloud Initial Sync
  const refreshFromCloud = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;

    try {
      const cloudData = await fetchAllCloudData();
      if (cloudData && (cloudData.wallets.length > 0 || cloudData.transactions.length > 0)) {
        if (cloudData.wallets.length > 0) setWallets(cloudData.wallets);
        if (cloudData.categories.length > 0) setCategories(cloudData.categories);
        if (cloudData.transactions.length > 0) setTransactions(cloudData.transactions);
        if (cloudData.budgets.length > 0) setBudgets(cloudData.budgets);
        if (cloudData.savingsGoals.length > 0) setSavingsGoals(cloudData.savingsGoals);
        if (cloudData.debtsLoans.length > 0) setDebtsLoans(cloudData.debtsLoans);
        if (cloudData.recurringBills.length > 0) setRecurringBills(cloudData.recurringBills);
        if (cloudData.quickTemplates.length > 0) setQuickTemplates(cloudData.quickTemplates);
      }
    } catch (err) {
      console.warn('Auto cloud sync fetch error:', err);
    }
  }, []);

  useEffect(() => {
    refreshFromCloud();
  }, [refreshFromCloud]);

  // Realtime Supabase Subscription
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;

    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => {
        refreshFromCloud();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshFromCloud]);

  // 1. Add Transaction
  const addTransaction = (txData: Omit<Transaction, 'id' | 'createdAt'>): Transaction => {
    const newTx: Transaction = {
      ...txData,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString(),
    };

    // Save snapshot for undo
    setUndoSnapshot({
      transaction: newTx,
      prevWallets: JSON.parse(JSON.stringify(wallets)),
      message: `Transaksi "${newTx.description}" dicatat`,
    });

    let updatedWallets: Wallet[] = [];

    // Update wallet balances locally
    setWallets((prevWallets) => {
      updatedWallets = prevWallets.map((w) => {
        if (newTx.type === 'expense') {
          if (w.id === newTx.walletId) return { ...w, balance: w.balance - newTx.amount };
        } else if (newTx.type === 'income') {
          if (w.id === newTx.walletId) return { ...w, balance: w.balance + newTx.amount };
        } else if (newTx.type === 'transfer') {
          const fee = newTx.adminFee || 0;
          if (w.id === newTx.walletId) return { ...w, balance: w.balance - (newTx.amount + fee) };
          if (w.id === newTx.toWalletId) return { ...w, balance: w.balance + newTx.amount };
        }
        return w;
      });
      return updatedWallets;
    });

    setTransactions((prev) => [newTx, ...prev]);

    // Asynchronous Cloud Sync
    cloudSyncAddTransaction(newTx, updatedWallets);

    showToast(`Transaksi berhasil dicatat`, 'success', true);
    return newTx;
  };

  // Undo Last Action
  const undoLastAction = () => {
    if (!undoSnapshot) return;
    const { transaction, prevWallets } = undoSnapshot;

    setTransactions((prev) => prev.filter((t) => t.id !== transaction.id));
    setWallets(prevWallets);
    setUndoSnapshot(null);

    // Sync deletion to cloud
    cloudSyncDeleteTransaction(transaction.id, prevWallets);

    showToast(`Transaksi "${transaction.description}" telah dibatalkan.`, 'info');
  };

  // Delete Transaction
  const deleteTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;

    let updatedWallets: Wallet[] = [];

    // Reverse wallet balance impacts
    setWallets((prevWallets) => {
      updatedWallets = prevWallets.map((w) => {
        if (tx.type === 'expense') {
          if (w.id === tx.walletId) return { ...w, balance: w.balance + tx.amount };
        } else if (tx.type === 'income') {
          if (w.id === tx.walletId) return { ...w, balance: w.balance - tx.amount };
        } else if (tx.type === 'transfer') {
          const fee = tx.adminFee || 0;
          if (w.id === tx.walletId) return { ...w, balance: w.balance + (tx.amount + fee) };
          if (w.id === tx.toWalletId) return { ...w, balance: w.balance - tx.amount };
        }
        return w;
      });
      return updatedWallets;
    });

    setTransactions((prev) => prev.filter((t) => t.id !== id));

    // Sync deletion to cloud
    cloudSyncDeleteTransaction(id, updatedWallets);

    showToast(`Transaksi dihapus`, 'info');
  };

  // Update Transaction
  const updateTransaction = (id: string, txData: Partial<Transaction>) => {
    const oldTx = transactions.find((t) => t.id === id);
    if (!oldTx) return;

    deleteTransaction(id);
    const updated = { ...oldTx, ...txData };
    addTransaction(updated);
  };

  // Reconcile Wallet Balance (Sesuaikan Saldo)
  const reconcileWalletBalance = (walletId: string, realBalance: number, notes = 'Koreksi Saldo Fisik') => {
    const targetWallet = wallets.find((w) => w.id === walletId);
    if (!targetWallet) return;

    const diff = realBalance - targetWallet.balance;
    if (diff === 0) {
      showToast(`Saldo ${targetWallet.name} sudah sesuai.`, 'info');
      return;
    }

    const type = diff > 0 ? 'income' : 'expense';
    const amount = Math.abs(diff);

    // 1. Update wallet balance directly
    setWallets((prev) => prev.map((w) => (w.id === walletId ? { ...w, balance: realBalance } : w)));

    // 2. Record adjustment transaction
    const newTx: Transaction = {
      id: `tx-adj-${Date.now()}`,
      type,
      amount,
      description: `Penyesuaian Saldo (${targetWallet.name})`,
      category: 'Penyesuaian Saldo',
      walletId,
      date: new Date().toISOString(),
      notes: notes || `Koreksi selisih saldo: ${diff > 0 ? '+' : '-'}${amount}`,
      createdAt: new Date().toISOString(),
    };

    setTransactions((prev) => [newTx, ...prev]);

    // Cloud sync
    const client = getSupabase();
    if (client) {
      client.from('wallets').upsert({ id: walletId, balance: realBalance }).then(() => {}, console.warn);
      client.from('transactions').upsert(newTx).then(() => {}, console.warn);
    }

    showToast(`Saldo ${targetWallet.name} berhasil disesuaikan!`, 'success');
  };

  // Wallet CRUD
  const addWallet = (walletData: Omit<Wallet, 'id'>) => {
    const newW: Wallet = {
      ...walletData,
      id: `w-${Date.now()}`,
    };
    setWallets((prev) => [...prev, newW]);

    const client = getSupabase();
    if (client) {
      client.from('wallets').upsert({
        id: newW.id,
        name: newW.name,
        type: newW.type,
        category_group: newW.categoryGroup,
        balance: newW.balance,
        currency: newW.currency,
        color: newW.color,
        icon: newW.icon,
        account_number: newW.accountNumber || null,
      }).then(() => {}, console.warn);
    }

    showToast(`Dompet "${newW.name}" ditambahkan`, 'success');
  };

  const updateWallet = (id: string, walletData: Partial<Wallet>) => {
    setWallets((prev) => prev.map((w) => (w.id === id ? { ...w, ...walletData } : w)));
    showToast(`Dompet berhasil diperbarui`, 'success');
  };

  const deleteWallet = (id: string) => {
    setWallets((prev) => prev.filter((w) => w.id !== id));
    const client = getSupabase();
    if (client) client.from('wallets').delete().eq('id', id).then(() => {}, console.warn);
    showToast(`Dompet dihapus`, 'info');
  };

  // Savings Goal Actions
  const addGoal = (goalData: Omit<SavingsGoal, 'id'>) => {
    const newG: SavingsGoal = { ...goalData, id: `g-${Date.now()}` };
    setSavingsGoals((prev) => [...prev, newG]);

    const client = getSupabase();
    if (client) {
      client.from('savings_goals').upsert({
        id: newG.id,
        name: newG.name,
        target_amount: newG.targetAmount,
        current_amount: newG.currentAmount,
        target_date: newG.targetDate || null,
        color: newG.color,
        icon: newG.icon,
      }).then(() => {}, console.warn);
    }

    showToast(`Target Tabungan "${newG.name}" dibuat`, 'success');
  };

  const depositToGoal = (goalId: string, walletId: string, amount: number) => {
    const sourceW = wallets.find((w) => w.id === walletId);
    const goal = savingsGoals.find((g) => g.id === goalId);
    if (!sourceW || !goal) return;

    if (sourceW.balance < amount) {
      showToast(`Saldo di ${sourceW.name} tidak mencukupi!`, 'error');
      return;
    }

    setWallets((prev) => prev.map((w) => (w.id === walletId ? { ...w, balance: w.balance - amount } : w)));
    setSavingsGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g)));

    const newTx: Transaction = {
      id: `tx-goal-${Date.now()}`,
      type: 'transfer',
      amount,
      description: `Nabung Target: ${goal.name}`,
      category: 'Tabungan & Investasi',
      walletId,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    const client = getSupabase();
    if (client) {
      client.from('wallets').upsert({ id: walletId, balance: sourceW.balance - amount }).then(() => {}, console.warn);
      client.from('savings_goals').upsert({ id: goalId, current_amount: goal.currentAmount + amount }).then(() => {}, console.warn);
      client.from('transactions').upsert(newTx).then(() => {}, console.warn);
    }

    showToast(`Rp ${amount.toLocaleString('id-ID')} berhasil disisihkan ke ${goal.name}`, 'success');
  };

  const deleteGoal = (id: string) => {
    setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
    const client = getSupabase();
    if (client) client.from('savings_goals').delete().eq('id', id).then(() => {}, console.warn);
    showToast(`Target tabungan dihapus`, 'info');
  };

  // Debts & Loans Actions
  const addDebtLoan = (debtData: Omit<DebtLoan, 'id' | 'createdAt' | 'paidAmount' | 'status'>) => {
    const newDL: DebtLoan = {
      ...debtData,
      id: `dl-${Date.now()}`,
      paidAmount: 0,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setDebtsLoans((prev) => [newDL, ...prev]);

    if (newDL.type === 'loan' && newDL.walletId) {
      setWallets((prev) => prev.map((w) => (w.id === newDL.walletId ? { ...w, balance: w.balance - newDL.amount } : w)));
      const newTx: Transaction = {
        id: `tx-loan-${Date.now()}`,
        type: 'expense',
        amount: newDL.amount,
        description: `Talangan: ${newDL.personName}`,
        category: 'Keluarga & Donasi',
        walletId: newDL.walletId,
        date: new Date().toISOString(),
        notes: newDL.notes,
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => [newTx, ...prev]);
    }

    const client = getSupabase();
    if (client) {
      client.from('debts_loans').upsert({
        id: newDL.id,
        person_name: newDL.personName,
        type: newDL.type,
        amount: newDL.amount,
        paid_amount: 0,
        due_date: newDL.dueDate || null,
        notes: newDL.notes || null,
        status: 'active',
        wallet_id: newDL.walletId || null,
      }).then(() => {}, console.warn);
    }

    showToast(`Catatan ${newDL.type === 'loan' ? 'Piutang/Talangan' : 'Utang'} dibuat`, 'success');
  };

  const settleDebtLoan = (debtId: string, amountPaid: number, walletId: string) => {
    const item = debtsLoans.find((d) => d.id === debtId);
    if (!item) return;

    const newPaid = item.paidAmount + amountPaid;
    const isSettled = newPaid >= item.amount;

    setDebtsLoans((prev) =>
      prev.map((d) => (d.id === debtId ? { ...d, paidAmount: newPaid, status: isSettled ? 'settled' : 'active' } : d))
    );

    if (item.type === 'loan') {
      setWallets((prev) => prev.map((w) => (w.id === walletId ? { ...w, balance: w.balance + amountPaid } : w)));
      const newTx: Transaction = {
        id: `tx-repay-${Date.now()}`,
        type: 'income',
        amount: amountPaid,
        description: `Pelunasan Talangan: ${item.personName}`,
        category: 'Pemasukan Lainnya',
        walletId,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => [newTx, ...prev]);
    }

    const client = getSupabase();
    if (client) {
      client.from('debts_loans').upsert({ id: debtId, paid_amount: newPaid, status: isSettled ? 'settled' : 'active' }).then(() => {}, console.warn);
    }

    showToast(`Pembayaran Rp ${amountPaid.toLocaleString('id-ID')} dicatat!`, 'success');
  };

  const deleteDebtLoan = (id: string) => {
    setDebtsLoans((prev) => prev.filter((d) => d.id !== id));
    const client = getSupabase();
    if (client) client.from('debts_loans').delete().eq('id', id).then(() => {}, console.warn);
    showToast(`Catatan utang/piutang dihapus`, 'info');
  };

  // Recurring Bills
  const addRecurringBill = (billData: Omit<RecurringBill, 'id' | 'isPaidThisMonth'>) => {
    const newBill: RecurringBill = {
      ...billData,
      id: `rb-${Date.now()}`,
      isPaidThisMonth: false,
    };
    setRecurringBills((prev) => [...prev, newBill]);

    const client = getSupabase();
    if (client) {
      client.from('recurring_bills').upsert({
        id: newBill.id,
        name: newBill.name,
        amount: newBill.amount,
        due_day: newBill.dueDay,
        category: newBill.category,
        wallet_id: newBill.walletId,
        icon: newBill.icon,
        is_paid_this_month: false,
      }).then(() => {}, console.warn);
    }

    showToast(`Tagihan rutin "${newBill.name}" ditambahkan`, 'success');
  };

  const payRecurringBill = (billId: string, walletId?: string) => {
    const bill = recurringBills.find((b) => b.id === billId);
    if (!bill) return;

    const selectedWallet = walletId || bill.walletId;

    const now = new Date();
    const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setRecurringBills((prev) =>
      prev.map((b) => (b.id === billId ? { ...b, isPaidThisMonth: true, lastPaidPeriod: period } : b))
    );

    addTransaction({
      type: 'expense',
      amount: bill.amount,
      description: `Bayar Tagihan: ${bill.name}`,
      category: bill.category,
      walletId: selectedWallet,
      date: new Date().toISOString(),
      notes: `Tagihan Rutin Periode ${period}`,
    });

    const client = getSupabase();
    if (client) {
      client.from('recurring_bills').upsert({ id: billId, is_paid_this_month: true, last_paid_period: period }).then(() => {}, console.warn);
    }
  };

  const deleteRecurringBill = (id: string) => {
    setRecurringBills((prev) => prev.filter((b) => b.id !== id));
    const client = getSupabase();
    if (client) client.from('recurring_bills').delete().eq('id', id).then(() => {}, console.warn);
    showToast(`Tagihan rutin dihapus`, 'info');
  };

  // Budgets
  const addBudget = (budgetData: Omit<Budget, 'id'>) => {
    const newB: Budget = { ...budgetData, id: `b-${Date.now()}` };
    setBudgets((prev) => [...prev.filter((b) => b.categoryId !== newB.categoryId), newB]);

    const client = getSupabase();
    if (client) {
      client.from('budgets').upsert({
        id: newB.id,
        category_id: newB.categoryId,
        monthly_limit: newB.monthlyLimit,
        period: newB.period,
      }).then(() => {}, console.warn);
    }

    showToast(`Budget "${newB.categoryId}" disimpan`, 'success');
  };

  const updateBudget = (id: string, monthlyLimit: number) => {
    setBudgets((prev) => prev.map((b) => (b.id === id ? { ...b, monthlyLimit } : b)));
    showToast(`Budget diperbarui`, 'success');
  };

  const deleteBudget = (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    const client = getSupabase();
    if (client) client.from('budgets').delete().eq('id', id).then(() => {}, console.warn);
    showToast(`Budget dihapus`, 'info');
  };

  // Quick Templates
  const addQuickTemplate = (templateData: Omit<QuickRepeatTemplate, 'id'>) => {
    const newT: QuickRepeatTemplate = { ...templateData, id: `qt-${Date.now()}` };
    setQuickTemplates((prev) => [...prev, newT]);
    showToast(`Template cepat "${newT.label}" disimpan`, 'success');
  };

  const deleteQuickTemplate = (id: string) => {
    setQuickTemplates((prev) => prev.filter((t) => t.id !== id));
    showToast(`Template dihapus`, 'info');
  };

  // Backup & Reset
  const importFullData = (data: FullBackupPayload) => {
    if (data.wallets) setWallets(data.wallets);
    if (data.categories) setCategories(data.categories);
    if (data.transactions) setTransactions(data.transactions);
    if (data.budgets) setBudgets(data.budgets);
    if (data.savingsGoals) setSavingsGoals(data.savingsGoals);
    if (data.debtsLoans) setDebtsLoans(data.debtsLoans);
    if (data.recurringBills) setRecurringBills(data.recurringBills);
    if (data.quickTemplates) setQuickTemplates(data.quickTemplates);
    showToast(`Data berhasil dipulihkan dari backup!`, 'success');
  };

  const resetToDefaults = () => {
    setWallets(INITIAL_WALLETS);
    setCategories(INITIAL_CATEGORIES);
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
    setSavingsGoals(INITIAL_GOALS);
    setDebtsLoans(INITIAL_DEBTS);
    setRecurringBills(INITIAL_RECURRING_BILLS);
    setQuickTemplates(INITIAL_QUICK_TEMPLATES);
    showToast(`Data dikembalikan ke pengaturan awal`, 'info');
  };

  return (
    <FinanceContext.Provider
      value={{
        wallets,
        categories,
        transactions,
        budgets,
        savingsGoals,
        debtsLoans,
        recurringBills,
        quickTemplates,
        privacyMode,
        filters,
        toast,
        setPrivacyMode,
        togglePrivacyMode,
        setFilters,
        clearToast,
        showToast,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        undoLastAction,
        addWallet,
        updateWallet,
        deleteWallet,
        reconcileWalletBalance,
        addGoal,
        depositToGoal,
        deleteGoal,
        addDebtLoan,
        settleDebtLoan,
        deleteDebtLoan,
        addRecurringBill,
        payRecurringBill,
        deleteRecurringBill,
        addBudget,
        updateBudget,
        deleteBudget,
        addQuickTemplate,
        deleteQuickTemplate,
        importFullData,
        resetToDefaults,
        refreshFromCloud,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
