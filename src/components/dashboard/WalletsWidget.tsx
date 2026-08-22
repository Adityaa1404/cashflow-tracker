import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Icon } from '../ui/Icon';
import { Wallet as WalletIcon, ArrowRightLeft, SlidersHorizontal, Plus } from 'lucide-react';

interface WalletsWidgetProps {
  onOpenTransfer: () => void;
  onOpenReconcile: (walletId: string) => void;
  onManageWallets?: () => void;
}

export const WalletsWidget: React.FC<WalletsWidgetProps> = ({
  onOpenTransfer,
  onOpenReconcile,
  onManageWallets,
}) => {
  const { wallets } = useFinance();

  const liquidWallets = wallets.filter((w) => w.categoryGroup === 'liquid');
  const lockedWallets = wallets.filter((w) => w.categoryGroup === 'locked');

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <WalletIcon size={16} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-gray-100">Dompet & Rekening</h3>
            <p className="text-xs text-gray-400">{wallets.length} Akun terdaftar</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenTransfer}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-canvas-surface hover:bg-canvas-border text-xs font-semibold text-indigo-400 border border-canvas-border transition-colors"
          >
            <ArrowRightLeft size={13} />
            <span>Transfer</span>
          </button>
          {onManageWallets && (
            <button
              onClick={onManageWallets}
              className="text-xs text-brand hover:text-brand-light font-semibold"
            >
              Kelola
            </button>
          )}
        </div>
      </div>

      {/* Wallets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {wallets.map((w) => (
          <div
            key={w.id}
            className="p-3 rounded-xl bg-canvas border border-canvas-border/80 flex items-center justify-between group hover:border-canvas-border transition-all"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${w.color}20` }}
              >
                <Icon name={w.icon} size={18} color={w.color} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-gray-200 truncate">{w.name}</p>
                  <span
                    className={`text-[9px] px-1 py-0.2 rounded font-mono uppercase ${
                      w.categoryGroup === 'liquid'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}
                  >
                    {w.categoryGroup === 'liquid' ? 'Likuid' : 'Terkunci'}
                  </span>
                </div>
                <div className="text-sm font-bold text-gray-100 font-mono mt-0.5">
                  <PrivacyValue amount={w.balance} />
                </div>
              </div>
            </div>

            {/* Quick Adjust Button */}
            <button
              onClick={() => onOpenReconcile(w.id)}
              title="Sesuaikan Saldo Fisik"
              className="p-1.5 rounded-lg text-gray-500 hover:text-gray-200 hover:bg-canvas-surface opacity-80 group-hover:opacity-100 transition-all"
            >
              <SlidersHorizontal size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
