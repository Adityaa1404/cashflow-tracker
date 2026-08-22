import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Icon } from '../ui/Icon';
import { Target, PlusCircle, ShieldCheck } from 'lucide-react';

interface GoalsWidgetProps {
  onOpenDeposit: (goalId: string) => void;
  onManageGoals?: () => void;
}

export const GoalsWidget: React.FC<GoalsWidgetProps> = ({ onOpenDeposit, onManageGoals }) => {
  const { savingsGoals } = useFinance();

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Target size={16} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-gray-100">Target Tabungan (Goals)</h3>
            <p className="text-xs text-gray-400">{savingsGoals.length} Target aktif</p>
          </div>
        </div>

        {onManageGoals && (
          <button
            onClick={onManageGoals}
            className="text-xs text-brand hover:text-brand-light font-semibold"
          >
            Kelola
          </button>
        )}
      </div>

      {/* Goals List */}
      {savingsGoals.length === 0 ? (
        <div className="py-8 text-center text-xs text-gray-500">
          <p>Belum ada target tabungan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {savingsGoals.map((g) => {
            const percent = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));

            return (
              <div
                key={g.id}
                className="p-3 rounded-xl bg-canvas border border-canvas-border/80 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${g.color}20` }}
                    >
                      <Icon name={g.icon || 'Target'} size={16} color={g.color} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-200 truncate">{g.name}</p>
                      <p className="text-[10px] text-gray-400">Target: {g.targetDate || 'Fleksibel'}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenDeposit(g.id)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold transition-colors"
                  >
                    <PlusCircle size={12} />
                    <span>Nabung</span>
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="w-full h-2 bg-canvas-surface rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%`, backgroundColor: g.color }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono">
                    <span>
                      <PrivacyValue amount={g.currentAmount} format="compact" className="text-gray-200 font-semibold" /> / <PrivacyValue amount={g.targetAmount} format="compact" />
                    </span>
                    <span className="font-bold text-gray-200">{percent}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
