import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { filterTransactions } from '../../utils/calculations';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Target, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface BudgetHealthWidgetProps {
  onManageBudgets?: () => void;
}

export const BudgetHealthWidget: React.FC<BudgetHealthWidgetProps> = ({ onManageBudgets }) => {
  const { budgets, transactions, categories } = useFinance();

  // Get current month expense transactions
  const thisMonthTxs = filterTransactions(transactions, {
    search: '',
    timeRange: 'this_month',
    sortBy: 'date',
    sortOrder: 'desc',
  }).filter((tx) => tx.type === 'expense');

  // Calculate spent per budget
  const budgetList = budgets.map((b) => {
    const spent = thisMonthTxs
      .filter((tx) => tx.category === b.categoryId)
      .reduce((sum, tx) => sum + tx.amount, 0);

    const percent = b.monthlyLimit > 0 ? Math.min(100, Math.round((spent / b.monthlyLimit) * 100)) : 0;
    const remaining = Math.max(0, b.monthlyLimit - spent);
    const isOver = spent > b.monthlyLimit;

    const catObj = categories.find((c) => c.name === b.categoryId);

    return {
      ...b,
      spent,
      percent,
      remaining,
      isOver,
      color: catObj?.color || '#3B82F6',
    };
  });

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
            <Target size={16} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-gray-100">Kesehatan Anggaran (Budget)</h3>
            <p className="text-xs text-gray-400">Bulan ini</p>
          </div>
        </div>

        {onManageBudgets && (
          <button
            onClick={onManageBudgets}
            className="text-xs text-brand hover:text-brand-light font-semibold"
          >
            Kelola
          </button>
        )}
      </div>

      {budgetList.length === 0 ? (
        <div className="py-8 text-center text-xs text-gray-500">
          <p>Belum ada target anggaran yang dibuat.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {budgetList.slice(0, 4).map((b) => {
            let barColor = 'bg-emerald-500';
            if (b.percent >= 90 || b.isOver) barColor = 'bg-rose-500';
            else if (b.percent >= 70) barColor = 'bg-amber-500';

            return (
              <div key={b.id} className="p-2.5 rounded-xl bg-canvas/60 border border-canvas-border/60 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-200">{b.categoryId}</span>
                    {b.isOver && (
                      <span className="flex items-center gap-1 text-[10px] text-rose-400 font-bold px-1.5 py-0.2 rounded bg-rose-500/10">
                        <AlertTriangle size={11} /> Over
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[11px] text-gray-300">
                    <PrivacyValue amount={b.spent} format="compact" /> / <PrivacyValue amount={b.monthlyLimit} format="compact" />
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-canvas-surface rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barColor} transition-all duration-500 rounded-full`}
                    style={{ width: `${b.percent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-gray-400">
                  <span>Sisa: <PrivacyValue amount={b.remaining} format="compact" className="text-gray-200 font-semibold" /></span>
                  <span className="font-mono">{b.percent}% terpakai</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
