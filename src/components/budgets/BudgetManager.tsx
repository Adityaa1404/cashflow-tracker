import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { PrivacyValue } from '../ui/PrivacyValue';
import { filterTransactions } from '../../utils/calculations';
import { Target, Plus, Trash2, Edit2, X, AlertTriangle } from 'lucide-react';

export const BudgetManager: React.FC = () => {
  const { budgets, addBudget, updateBudget, deleteBudget, categories, transactions } = useFinance();
  const [addOpen, setAddOpen] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [monthlyLimit, setMonthlyLimit] = useState('');

  // Calculate spent this month
  const thisMonthTxs = filterTransactions(transactions, {
    search: '',
    timeRange: 'this_month',
    sortBy: 'date',
    sortOrder: 'desc',
  }).filter((tx) => tx.type === 'expense');

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) return;

    const numLimit = Number(monthlyLimit.replace(/[^0-9]/g, '')) || 0;
    if (numLimit <= 0) return;

    const now = new Date();
    const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    addBudget({
      categoryId,
      monthlyLimit: numLimit,
      period,
    });

    setAddOpen(false);
    setMonthlyLimit('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-100 flex items-center gap-2">
            <Target className="text-amber-400" size={20} />
            Target & Batasan Anggaran Pengeluaran Bulanan
          </h2>
          <p className="text-xs text-gray-400">Jaga batas belanja per kategori agar tidak overbudget</p>
        </div>

        <button
          onClick={() => {
            if (expenseCategories.length > 0) setCategoryId(expenseCategories[0].name);
            setAddOpen(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          <Plus size={15} />
          <span>Atur Anggaran Kategori</span>
        </button>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {budgets.map((b) => {
          const spent = thisMonthTxs
            .filter((tx) => tx.category === b.categoryId)
            .reduce((sum, tx) => sum + tx.amount, 0);

          const percent = b.monthlyLimit > 0 ? Math.min(100, Math.round((spent / b.monthlyLimit) * 100)) : 0;
          const remaining = Math.max(0, b.monthlyLimit - spent);
          const isOver = spent > b.monthlyLimit;

          let barColor = 'bg-emerald-500';
          if (percent >= 90 || isOver) barColor = 'bg-rose-500';
          else if (percent >= 70) barColor = 'bg-amber-500';

          return (
            <div
              key={b.id}
              className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border hover:border-brand/40 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-100">{b.categoryId}</h3>
                  {isOver && (
                    <span className="flex items-center gap-1 text-[10px] text-rose-400 font-bold px-1.5 py-0.2 rounded bg-rose-500/10 border border-rose-500/20">
                      <AlertTriangle size={11} /> Over
                    </span>
                  )}
                </div>

                <button
                  onClick={() => {
                    if (window.confirm(`Hapus target anggaran untuk "${b.categoryId}"?`)) deleteBudget(b.id);
                  }}
                  className="p-1 text-gray-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-2.5 bg-canvas-surface rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barColor} transition-all duration-500 rounded-full`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-300 font-semibold">
                    <PrivacyValue amount={spent} />
                  </span>
                  <span className="text-gray-400">
                    Batas: <PrivacyValue amount={b.monthlyLimit} /> ({percent}%)
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-canvas-border/50 flex items-center justify-between text-xs">
                <span className="text-gray-400">Sisa Anggaran:</span>
                <span className={`font-bold font-mono ${remaining === 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  <PrivacyValue amount={remaining} />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add Budget */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <Target size={16} className="text-brand" />
                Atur Anggaran Kategori
              </h3>
              <button onClick={() => setAddOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveBudget} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Pilih Kategori</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                >
                  {expenseCategories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Batas Maksimal Bulanan (Rp)</label>
                <input
                  type="text"
                  value={monthlyLimit}
                  onChange={(e) => setMonthlyLimit(e.target.value)}
                  placeholder="Contoh: 2500000"
                  required
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded-xl bg-canvas-surface text-gray-300 text-xs font-semibold hover:bg-canvas-border"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold shadow-sm"
                >
                  Simpan Anggaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
