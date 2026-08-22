import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { calculateCategoryBreakdown, filterTransactions } from '../../utils/calculations';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Icon } from '../ui/Icon';
import { PieChart, Sparkles } from 'lucide-react';

export const CategoryDonutChart: React.FC = () => {
  const { transactions, categories, filters } = useFinance();
  const [activeType, setActiveType] = useState<'expense' | 'income'>('expense');
  const [hoverCategory, setHoverCategory] = useState<string | null>(null);

  const filteredTxs = filterTransactions(transactions, {
    ...filters,
    type: activeType,
  });

  const { totalAmount, items } = calculateCategoryBreakdown(filteredTxs, categories, activeType);

  // Donut SVG parameters
  const size = 160;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
            <PieChart size={16} />
          </span>
          <h3 className="text-sm font-bold text-gray-100">Distribusi Kategori</h3>
        </div>

        {/* Type Switcher */}
        <div className="flex bg-canvas-surface rounded-lg p-0.5 border border-canvas-border text-[11px] font-semibold">
          <button
            onClick={() => setActiveType('expense')}
            className={`px-2 py-0.5 rounded-md transition-all ${
              activeType === 'expense' ? 'bg-rose-500 text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Pengeluaran
          </button>
          <button
            onClick={() => setActiveType('income')}
            className={`px-2 py-0.5 rounded-md transition-all ${
              activeType === 'income' ? 'bg-emerald-500 text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Pemasukan
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-12 text-center text-xs text-gray-500 space-y-1">
          <p>Belum ada data {activeType === 'expense' ? 'pengeluaran' : 'pemasukan'}</p>
          <p className="text-[11px] text-gray-600">pada filter rentang waktu ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          {/* Donut Graphic */}
          <div className="relative flex items-center justify-center">
            <svg width={size} height={size} className="transform -rotate-90">
              {/* Background circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="#1F2937"
                strokeWidth={strokeWidth}
              />

              {/* Segments */}
              {items.map((item) => {
                const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
                accumulatedPercent += item.percentage;
                const isHovered = hoverCategory === item.name;

                return (
                  <circle
                    key={item.name}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="transparent"
                    stroke={item.color}
                    strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoverCategory(item.name)}
                    onMouseLeave={() => setHoverCategory(null)}
                  />
                );
              })}
            </svg>

            {/* Donut Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-[10px] text-gray-400 font-medium">Total {activeType === 'expense' ? 'Keluar' : 'Masuk'}</span>
              <PrivacyValue
                amount={totalAmount}
                format="compact"
                type={activeType === 'expense' ? 'expense' : 'income'}
                className="text-sm font-bold"
              />
            </div>
          </div>

          {/* Legend Items List */}
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {items.slice(0, 5).map((item) => {
              const isHovered = hoverCategory === item.name;
              return (
                <div
                  key={item.name}
                  onMouseEnter={() => setHoverCategory(item.name)}
                  onMouseLeave={() => setHoverCategory(null)}
                  className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                    isHovered
                      ? 'bg-canvas-surface border-canvas-border shadow-sm'
                      : 'bg-canvas/50 border-transparent hover:bg-canvas-surface/50'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-gray-200 font-medium truncate">{item.name}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-gray-100 font-mono">
                      <PrivacyValue amount={item.amount} format="compact" />
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-canvas-surface text-gray-400">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
