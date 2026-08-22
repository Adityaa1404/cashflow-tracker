import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { generateCashflowTimelineData } from '../../utils/calculations';
import { formatRupiah, formatCompactRupiah } from '../../utils/formatters';
import { TrendingUp, Calendar } from 'lucide-react';

export const CashflowAreaChart: React.FC = () => {
  const { transactions, privacyMode } = useFinance();
  const [daysCount, setDaysCount] = useState<number>(14);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const data = generateCashflowTimelineData(transactions, daysCount);

  // Calculate SVG dimensions
  const width = 600;
  const height = 220;
  const padding = { top: 20, right: 15, bottom: 30, left: 15 };

  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.income, d.expense)),
    100000 // minimum scale
  );

  // Point generator
  const getX = (index: number) => padding.left + (index / (data.length - 1)) * chartW;
  const getY = (val: number) => padding.top + chartH - (val / maxVal) * chartH;

  // Build SVG path using Catmull-Rom or Bezier
  const buildSmoothPath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  };

  const incomePoints = data.map((d, i) => ({ x: getX(i), y: getY(d.income) }));
  const expensePoints = data.map((d, i) => ({ x: getX(i), y: getY(d.expense) }));

  const incomePath = buildSmoothPath(incomePoints);
  const expensePath = buildSmoothPath(expensePoints);

  const incomeArea = `${incomePath} L ${getX(data.length - 1)} ${padding.top + chartH} L ${getX(0)} ${padding.top + chartH} Z`;
  const expenseArea = `${expensePath} L ${getX(data.length - 1)} ${padding.top + chartH} L ${getX(0)} ${padding.top + chartH} Z`;

  const activePoint = hoverIndex !== null ? data[hoverIndex] : null;

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <TrendingUp size={16} />
            </span>
            <h3 className="text-sm font-bold text-gray-100">Tren Arus Kas (Inflow vs Outflow)</h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">Pergerakan arus kas harian</p>
        </div>

        {/* Legend & Days Switch */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-glow-income" />
              <span className="text-gray-300 font-medium">Masuk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shadow-glow-expense" />
              <span className="text-gray-300 font-medium">Keluar</span>
            </div>
          </div>

          <div className="flex bg-canvas-surface rounded-lg p-0.5 border border-canvas-border text-[11px] font-semibold">
            <button
              onClick={() => setDaysCount(14)}
              className={`px-2 py-0.5 rounded-md transition-all ${
                daysCount === 14 ? 'bg-brand text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              14 Hari
            </button>
            <button
              onClick={() => setDaysCount(30)}
              className={`px-2 py-0.5 rounded-md transition-all ${
                daysCount === 30 ? 'bg-brand text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              30 Hari
            </button>
          </div>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative w-full aspect-[21/9] sm:aspect-[24/9] min-h-[170px]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            {/* Income Gradient */}
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>

            {/* Expense Gradient */}
            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          {[0, 0.5, 1].map((ratio) => {
            const y = padding.top + chartH * ratio;
            return (
              <line
                key={ratio}
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#1F2937"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Area Fills */}
          <path d={incomeArea} fill="url(#incomeGrad)" />
          <path d={expenseArea} fill="url(#expenseGrad)" />

          {/* Lines */}
          <path d={incomePath} fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
          <path d={expensePath} fill="none" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round" />

          {/* Interactive Hover Columns */}
          {data.map((d, i) => {
            const x = getX(i);
            const isHovered = hoverIndex === i;

            return (
              <g
                key={d.dateStr}
                onMouseEnter={() => setHoverIndex(i)}
                className="cursor-pointer"
              >
                <rect
                  x={x - chartW / (data.length * 2)}
                  y={padding.top}
                  width={chartW / data.length}
                  height={chartH}
                  fill="transparent"
                />

                {isHovered && (
                  <>
                    <line
                      x1={x}
                      y1={padding.top}
                      x2={x}
                      y2={padding.top + chartH}
                      stroke="#818CF8"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <circle cx={x} cy={getY(d.income)} r="4.5" fill="#10B981" stroke="#0B0F19" strokeWidth="2" />
                    <circle cx={x} cy={getY(d.expense)} r="4.5" fill="#F43F5E" stroke="#0B0F19" strokeWidth="2" />
                  </>
                )}

                {/* X-axis Date Labels */}
                {(i === 0 || i === Math.floor(data.length / 2) || i === data.length - 1 || isHovered) && (
                  <text
                    x={x}
                    y={height - 6}
                    textAnchor="middle"
                    fill={isHovered ? '#F9FAFB' : '#6B7280'}
                    fontSize="10"
                    fontWeight={isHovered ? '700' : '500'}
                    fontFamily="Plus Jakarta Sans"
                  >
                    {d.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Card */}
        {activePoint && (
          <div
            className="absolute top-2 left-1/2 -translate-x-1/2 bg-canvas-surface/95 border border-canvas-border px-3.5 py-2 rounded-xl shadow-xl backdrop-blur-md text-xs pointer-events-none flex items-center gap-4 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center gap-1.5 text-gray-400 font-semibold">
              <Calendar size={13} />
              <span>{activePoint.label}</span>
            </div>
            <div className="flex items-center gap-3 font-mono">
              <span className="text-emerald-400 font-bold">
                +{privacyMode ? '••••' : formatCompactRupiah(activePoint.income)}
              </span>
              <span className="text-rose-400 font-bold">
                -{privacyMode ? '••••' : formatCompactRupiah(activePoint.expense)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
