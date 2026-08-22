import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { PrivacyValue } from '../ui/PrivacyValue';
import { HandCoins, CheckCircle2, UserCheck } from 'lucide-react';

interface DebtsWidgetProps {
  onOpenSettle: (debtId: string) => void;
  onManageDebts?: () => void;
}

export const DebtsWidget: React.FC<DebtsWidgetProps> = ({ onOpenSettle, onManageDebts }) => {
  const { debtsLoans } = useFinance();

  const activeDebts = debtsLoans.filter((d) => d.status === 'active');
  const totalLoan = debtsLoans
    .filter((d) => d.type === 'loan' && d.status === 'active')
    .reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
            <HandCoins size={16} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-gray-100">Utang & Piutang (Talangan)</h3>
            <p className="text-xs text-gray-400">Piutang Aktif: <PrivacyValue amount={totalLoan} format="compact" className="text-emerald-400 font-bold" /></p>
          </div>
        </div>

        {onManageDebts && (
          <button
            onClick={onManageDebts}
            className="text-xs text-brand hover:text-brand-light font-semibold"
          >
            Kelola
          </button>
        )}
      </div>

      {activeDebts.length === 0 ? (
        <div className="py-8 text-center text-xs text-gray-500 flex flex-col items-center gap-1">
          <CheckCircle2 size={24} className="text-emerald-400/50" />
          <p>Semua catatan utang & piutang telah lunas!</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {activeDebts.slice(0, 3).map((d) => {
            const remaining = d.amount - d.paidAmount;

            return (
              <div
                key={d.id}
                className="p-3 rounded-xl bg-canvas border border-canvas-border/80 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-200 truncate">{d.personName}</span>
                    <span
                      className={`text-[9px] px-1 py-0.2 rounded font-mono uppercase font-bold ${
                        d.type === 'loan'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {d.type === 'loan' ? 'Piutang (Dia Utang)' : 'Utang Saya'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-gray-400 font-mono mt-0.5">
                    <span>Sisa: <PrivacyValue amount={remaining} className="text-gray-100 font-bold" /></span>
                    {d.dueDate && <span>• Tempo: {d.dueDate}</span>}
                  </div>
                </div>

                <button
                  onClick={() => onOpenSettle(d.id)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-canvas-surface hover:bg-canvas-border text-xs font-semibold text-gray-200 border border-canvas-border shrink-0 transition-colors"
                >
                  <UserCheck size={13} className="text-emerald-400" />
                  <span>Lunasi</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
