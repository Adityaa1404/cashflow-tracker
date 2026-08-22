import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { calculateFinancialMetrics, calculateCategoryBreakdown, filterTransactions } from '../../utils/calculations';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Icon } from '../ui/Icon';
import { LineChart, BarChart3, PieChart, Sparkles, TrendingUp, TrendingDown, Layers, ShieldCheck } from 'lucide-react';
import { CashflowAreaChart } from '../dashboard/CashflowAreaChart';
import { CategoryDonutChart } from '../dashboard/CategoryDonutChart';

export const DeepAnalyticsView: React.FC = () => {
  const { transactions, categories, wallets, budgets, filters } = useFinance();
  const metrics = calculateFinancialMetrics(wallets, transactions, budgets, filters.timeRange);

  const filteredTxs = filterTransactions(transactions, filters);
  const expenseTxs = filteredTxs.filter((t) => t.type === 'expense');
  const incomeTxs = filteredTxs.filter((t) => t.type === 'income');

  const { items: expenseCategories } = calculateCategoryBreakdown(expenseTxs, categories, 'expense');
  const { items: incomeCategories } = calculateCategoryBreakdown(incomeTxs, categories, 'income');

  // Top 5 Largest Expenses
  const topExpenses = [...expenseTxs].sort((a, b) => b.amount - a.amount).slice(0, 5);

  const liquidPercent = metrics.totalNetWorth > 0 ? Math.round((metrics.liquidBalance / metrics.totalNetWorth) * 100) : 0;
  const lockedPercent = 100 - liquidPercent;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-canvas-elevated via-canvas-surface to-brand/10 border border-brand/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-brand-light text-xs font-bold uppercase tracking-wider">
            <LineChart size={16} />
            <span>Deep Financial Performance Review</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-100">
            Analisis Komprehensif Arus Kas & Portofolio
          </h2>
          <p className="text-xs text-gray-400">
            Evaluasi mendalam mengenai kebiasaan belanja, laju tabungan, dan alokasi aset kekayaan Anda.
          </p>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-canvas/80 border border-canvas-border shrink-0 font-mono">
          <div className="text-right">
            <span className="text-[10px] text-gray-400 uppercase">Savings Rate</span>
            <div className="text-lg font-bold text-emerald-400">
              {metrics.savingsRate.toFixed(1)}%
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <TrendingUp size={20} />
          </div>
        </div>
      </div>

      {/* Grid: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CashflowAreaChart />
        <CategoryDonutChart />
      </div>

      {/* Grid: Asset Composition & Top Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Net Worth Asset Allocation */}
        <div className="p-5 rounded-2xl bg-canvas-elevated border border-canvas-border space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Layers size={16} />
              </span>
              <h3 className="text-sm font-bold text-gray-100">Komposisi Alokasi Aset (Net Worth)</h3>
            </div>
            <div className="text-sm font-bold font-mono text-gray-200">
              <PrivacyValue amount={metrics.totalNetWorth} />
            </div>
          </div>

          {/* Allocation Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-4 bg-canvas-surface rounded-full overflow-hidden flex">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${liquidPercent}%` }}
                title={`Dana Likuid: ${liquidPercent}%`}
              />
              <div
                className="h-full bg-indigo-500 transition-all duration-500"
                style={{ width: `${lockedPercent}%` }}
                title={`Dana Terkunci/Investasi: ${lockedPercent}%`}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-gray-400">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Dana Likuid (Siap Belanja): {liquidPercent}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                <span>Tabungan / Investasi: {lockedPercent}%</span>
              </div>
            </div>
          </div>

          {/* Details breakdown */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-canvas border border-canvas-border space-y-1">
              <span className="text-[11px] text-gray-400">Dana Likuid Siap Pakai:</span>
              <div className="text-base font-bold font-mono text-emerald-400">
                <PrivacyValue amount={metrics.liquidBalance} />
              </div>
              <p className="text-[10px] text-gray-500">Bank, E-Wallet & Dompet Fisik</p>
            </div>

            <div className="p-3 rounded-xl bg-canvas border border-canvas-border space-y-1">
              <span className="text-[11px] text-gray-400">Dana Terkunci / Investasi:</span>
              <div className="text-base font-bold font-mono text-indigo-400">
                <PrivacyValue amount={metrics.lockedBalance} />
              </div>
              <p className="text-[10px] text-gray-500">Reksadana, SBN, Dana Darurat</p>
            </div>
          </div>
        </div>

        {/* Top 5 Largest Expenses */}
        <div className="p-5 rounded-2xl bg-canvas-elevated border border-canvas-border space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                <TrendingDown size={16} />
              </span>
              <h3 className="text-sm font-bold text-gray-100">5 Pengeluaran Terbesar (Periode Ini)</h3>
            </div>
          </div>

          {topExpenses.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-500">
              Belum ada transaksi pengeluaran pada periode ini.
            </div>
          ) : (
            <div className="space-y-2">
              {topExpenses.map((tx, idx) => (
                <div
                  key={tx.id}
                  className="p-2.5 rounded-xl bg-canvas border border-canvas-border/70 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-canvas-surface font-mono font-bold text-gray-400 flex items-center justify-center shrink-0 text-[11px]">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-200 truncate">{tx.description}</p>
                      <p className="text-[10px] text-gray-500">{tx.category}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 font-mono font-bold text-rose-400">
                    <PrivacyValue amount={tx.amount} prefix="-" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
