import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Icon } from '../ui/Icon';
import { CalendarClock, CheckCircle, CreditCard, ArrowRight } from 'lucide-react';

interface RecurringBillsWidgetProps {
  onPayBill: (billId: string) => void;
  onManageBills?: () => void;
}

export const RecurringBillsWidget: React.FC<RecurringBillsWidgetProps> = ({
  onPayBill,
  onManageBills,
}) => {
  const { recurringBills } = useFinance();

  const unpaidBills = recurringBills.filter((b) => !b.isPaidThisMonth);
  const totalUnpaid = unpaidBills.reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
            <CalendarClock size={16} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-gray-100">Tagihan Rutin & Langganan</h3>
            <p className="text-xs text-gray-400">
              Belum Dibayar: <PrivacyValue amount={totalUnpaid} format="compact" className="text-rose-400 font-bold" />
            </p>
          </div>
        </div>

        {onManageBills && (
          <button
            onClick={onManageBills}
            className="text-xs text-brand hover:text-brand-light font-semibold"
          >
            Kelola
          </button>
        )}
      </div>

      {recurringBills.length === 0 ? (
        <div className="py-8 text-center text-xs text-gray-500">
          <p>Belum ada tagihan rutin bulanan.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {recurringBills.slice(0, 4).map((b) => (
            <div
              key={b.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                b.isPaidThisMonth
                  ? 'bg-canvas/40 border-canvas-border/40 opacity-70'
                  : 'bg-canvas border-canvas-border/80 hover:border-brand/40'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-canvas-surface flex items-center justify-center text-gray-300 shrink-0">
                  <Icon name={b.icon || 'Receipt'} size={16} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-gray-200 truncate">{b.name}</p>
                    <span className="text-[10px] text-gray-400 font-mono">Tgl {b.dueDay}</span>
                  </div>
                  <div className="text-xs font-bold text-gray-100 font-mono mt-0.5">
                    <PrivacyValue amount={b.amount} />
                  </div>
                </div>
              </div>

              {b.isPaidThisMonth ? (
                <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                  <CheckCircle size={13} />
                  <span>Lunas</span>
                </div>
              ) : (
                <button
                  onClick={() => onPayBill(b.id)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm shadow-emerald-500/20 shrink-0 transition-colors"
                >
                  <CreditCard size={13} />
                  <span>Bayar</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
