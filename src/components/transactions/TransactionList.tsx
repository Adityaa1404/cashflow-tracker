import React from 'react';
import { Transaction } from '../../types';
import { TransactionCard } from './TransactionCard';
import { formatDateGroupHeader } from '../../utils/formatters';
import { PrivacyValue } from '../ui/PrivacyValue';
import { ReceiptText, Calendar } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onOpenQuickAdd: () => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, onOpenQuickAdd }) => {
  if (transactions.length === 0) {
    return (
      <div className="py-16 text-center rounded-2xl bg-canvas-elevated border border-canvas-border space-y-3 p-6">
        <div className="w-12 h-12 rounded-2xl bg-canvas-surface mx-auto flex items-center justify-center text-gray-500">
          <ReceiptText size={24} />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-gray-200">Belum ada transaksi</h3>
          <p className="text-xs text-gray-500">Tidak ada riwayat transaksi yang cocok dengan filter aktif.</p>
        </div>
        <button
          onClick={onOpenQuickAdd}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-colors inline-block"
        >
          Catat Transaksi Baru
        </button>
      </div>
    );
  }

  // Group by local date string YYYY-MM-DD
  const grouped = transactions.reduce((acc, tx) => {
    let dateKey = 'Unknown';
    if (tx.date) {
      const d = new Date(tx.date);
      if (!isNaN(d.getTime())) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dateKey = `${y}-${m}-${day}`;
      }
    }
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(tx);
    return acc;
  }, {} as Record<string, Transaction[]>);

  const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  return (
    <div className="space-y-5">
      {sortedDates.map((dateKey) => {
        const dayTxs = grouped[dateKey];
        const dayIncome = dayTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const dayExpense = dayTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

        return (
          <div key={dateKey} className="space-y-2">
            {/* Daily Header */}
            <div className="flex items-center justify-between px-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-gray-300">
                <Calendar size={14} className="text-brand" />
                <span>{formatDateGroupHeader(dateKey)}</span>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-mono">
                {dayIncome > 0 && (
                  <span className="text-emerald-400 font-semibold">
                    +<PrivacyValue amount={dayIncome} format="compact" />
                  </span>
                )}
                {dayExpense > 0 && (
                  <span className="text-rose-400 font-semibold">
                    -<PrivacyValue amount={dayExpense} format="compact" />
                  </span>
                )}
              </div>
            </div>

            {/* Daily Cards */}
            <div className="space-y-1.5">
              {dayTxs.map((tx) => (
                <TransactionCard key={tx.id} transaction={tx} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
