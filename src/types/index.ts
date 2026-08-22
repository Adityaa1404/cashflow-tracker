export type TransactionType = 'income' | 'expense' | 'transfer' | 'adjustment';

export type WalletType = 'bank' | 'ewallet' | 'cash' | 'credit' | 'savings' | 'investment';
export type WalletCategoryGroup = 'liquid' | 'locked';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  categoryGroup: WalletCategoryGroup; // liquid = siap pakai harian, locked = tabungan/investasi
  balance: number;
  currency: string; // 'IDR'
  color: string;
  icon: string;
  accountNumber?: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  subcategories?: string[];
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  adminFee?: number; // Khusus transfer antar dompet
  description: string;
  category: string;
  subcategory?: string;
  walletId: string;
  toWalletId?: string; // Khusus tipe transfer
  date: string; // YYYY-MM-DDTHH:mm:ss or YYYY-MM-DD
  notes?: string;
  tags?: string[];
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  monthlyLimit: number;
  period: string; // 'YYYY-MM'
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  color: string;
  icon: string;
}

export interface DebtLoan {
  id: string;
  personName: string;
  type: 'debt' | 'loan'; // debt = utang saya, loan = piutang (talangan saya ke teman)
  amount: number;
  paidAmount: number;
  dueDate?: string;
  notes?: string;
  status: 'active' | 'settled';
  walletId: string; // Dompet terkait pelunasan
  createdAt: string;
}

export interface RecurringBill {
  id: string;
  name: string;
  amount: number;
  dueDay: number; // Tanggal jatuh tempo (1-31)
  category: string;
  walletId: string;
  icon: string;
  isPaidThisMonth: boolean;
  lastPaidPeriod?: string; // 'YYYY-MM'
}

export interface QuickRepeatTemplate {
  id: string;
  label: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: string;
  walletId: string;
  icon: string;
}

export type TimeRangeFilter = 'today' | 'this_week' | 'this_month' | 'last_month' | 'this_year' | 'all' | 'custom';

export type SortField = 'date' | 'amount' | 'description';
export type SortOrder = 'asc' | 'desc';

export interface FilterState {
  search: string;
  timeRange: TimeRangeFilter;
  startDate?: string;
  endDate?: string;
  type?: TransactionType | 'all';
  walletId?: string | 'all';
  categoryId?: string | 'all';
  sortBy: SortField;
  sortOrder: SortOrder;
}
