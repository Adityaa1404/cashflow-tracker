import { Transaction, Wallet, Category, Budget, SavingsGoal, DebtLoan, RecurringBill, QuickRepeatTemplate } from '../types';
import { formatDateIndo } from './formatters';

/**
 * Export filtered transactions to CSV
 */
export function exportTransactionsToCSV(transactions: Transaction[], wallets: Wallet[]) {
  const walletMap = new Map(wallets.map((w) => [w.id, w.name]));

  const headers = ['ID', 'Tanggal', 'Tipe', 'Kategori', 'Subkategori', 'Deskripsi', 'Nominal (IDR)', 'Biaya Admin', 'Dari Dompet', 'Ke Dompet', 'Catatan'];

  const rows = transactions.map((tx) => [
    tx.id,
    formatDateIndo(tx.date, true),
    tx.type.toUpperCase(),
    `"${(tx.category || '').replace(/"/g, '""')}"`,
    `"${(tx.subcategory || '').replace(/"/g, '""')}"`,
    `"${(tx.description || '').replace(/"/g, '""')}"`,
    tx.amount,
    tx.adminFee || 0,
    `"${(walletMap.get(tx.walletId) || tx.walletId).replace(/"/g, '""')}"`,
    `"${(tx.toWalletId ? walletMap.get(tx.toWalletId) || tx.toWalletId : '').replace(/"/g, '""')}"`,
    `"${(tx.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  const nowStr = new Date().toISOString().split('T')[0];
  link.setAttribute('download', `Cashflow_Export_${nowStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface FullBackupPayload {
  version: string;
  exportedAt: string;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  debtsLoans: DebtLoan[];
  recurringBills: RecurringBill[];
  quickTemplates: QuickRepeatTemplate[];
}

/**
 * Export full application database to JSON backup file
 */
export function exportFullBackupJSON(data: Omit<FullBackupPayload, 'version' | 'exportedAt'>) {
  const payload: FullBackupPayload = {
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    ...data,
  };

  const jsonStr = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  const dateStr = new Date().toISOString().split('T')[0];
  link.setAttribute('download', `CashflowTracker_Backup_${dateStr}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Read and validate uploaded JSON backup file
 */
export function readBackupJSONFile(file: File): Promise<FullBackupPayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content) as FullBackupPayload;

        if (!Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions)) {
          throw new Error('Format backup tidak valid atau data korup.');
        }

        resolve(parsed);
      } catch (err: any) {
        reject(new Error(err.message || 'Gagal memproses file JSON backup.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file backup.'));
    reader.readAsText(file);
  });
}
