import React from 'react';
import { Transaction } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Icon } from '../ui/Icon';
import { formatDateIndo } from '../../utils/formatters';
import { Trash2, ArrowRightLeft } from 'lucide-react';

interface TransactionCardProps {
  transaction: Transaction;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({ transaction }) => {
  const { wallets, categories, deleteTransaction } = useFinance();

  const wallet = wallets.find((w) => w.id === transaction.walletId);
  const toWallet = transaction.toWalletId ? wallets.find((w) => w.id === transaction.toWalletId) : null;
  const category = categories.find((c) => c.name === transaction.category);

  const isIncome = transaction.type === 'income';
  const isExpense = transaction.type === 'expense';
  const isTransfer = transaction.type === 'transfer';

  const categoryColor = isTransfer ? '#6366F1' : category?.color || (isIncome ? '#10B981' : '#F43F5E');
  const categoryIcon = isTransfer ? 'ArrowRightLeft' : category?.icon || 'Tag';

  const handleDelete = () => {
    if (window.confirm(`Hapus transaksi "${transaction.description}"?`)) {
      deleteTransaction(transaction.id);
    }
  };

  return (
    <div className="group p-3 sm:p-4 rounded-xl bg-canvas border border-canvas-border/70 hover:border-canvas-border flex items-center justify-between gap-3 transition-all">
      {/* Left: Category Icon & Details */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${categoryColor}20` }}
        >
          <Icon name={categoryIcon} size={18} color={categoryColor} />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-xs sm:text-sm font-bold text-gray-100 truncate">
              {transaction.description}
            </p>
            {transaction.subcategory && (
              <span className="text-[10px] text-gray-400 px-1.5 py-0.2 rounded bg-canvas-surface hidden sm:inline-block">
                {transaction.subcategory}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-0.5">
            <span>{formatDateIndo(transaction.date, true)}</span>
            <span>•</span>
            <span className="text-gray-300 font-medium">
              {isTransfer ? (
                <span className="flex items-center gap-1">
                  {wallet?.name || 'Dompet'} <ArrowRightLeft size={11} /> {toWallet?.name || 'Dompet'}
                </span>
              ) : (
                wallet?.name || 'Dompet'
              )}
            </span>
            {transaction.adminFee ? (
              <span className="text-[10px] text-amber-400 font-mono">
                (+Fee Rp {transaction.adminFee.toLocaleString('id-ID')})
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Right: Amount & Delete button */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <div
            className={`text-sm sm:text-base font-bold font-mono ${
              isIncome ? 'text-emerald-400' : isExpense ? 'text-rose-400' : 'text-indigo-400'
            }`}
          >
            <PrivacyValue
              amount={transaction.amount}
              type={isIncome ? 'income' : isExpense ? 'expense' : 'brand'}
              prefix={isIncome ? '+' : isExpense ? '-' : ''}
            />
          </div>
          <p className="text-[10px] text-gray-500 capitalize">
            {isTransfer ? 'Transfer' : transaction.category}
          </p>
        </div>

        {/* Delete Action */}
        <button
          onClick={handleDelete}
          title="Hapus Transaksi"
          className="p-1.5 rounded-lg text-gray-600 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};
