import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { calculateFinancialMetrics } from '../../utils/calculations';
import { PrivacyValue } from '../ui/PrivacyValue';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Coins,
  ShieldCheck,
  Scale,
  Sparkles,
} from 'lucide-react';

export const HeaderStatsStrip: React.FC = () => {
  const { wallets, transactions, budgets, filters } = useFinance();
  const metrics = calculateFinancialMetrics(wallets, transactions, budgets, filters.timeRange);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
      {/* 1. Total Net Worth */}
      <div className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Total Kekayaan</span>
          <div className="p-1.5 rounded-lg bg-brand/10 text-brand">
            <Coins size={16} />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-bold text-gray-100">
            <PrivacyValue amount={metrics.totalNetWorth} />
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">
            Likuid + Tabungan/Investasi
          </p>
        </div>
      </div>

      {/* 2. Dana Siap Pakai (Liquid) */}
      <div className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Dana Siap Pakai</span>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Wallet size={16} />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-bold text-emerald-400">
            <PrivacyValue amount={metrics.liquidBalance} />
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">
            Bank, E-Wallet & Cash
          </p>
        </div>
      </div>

      {/* 3. Total Pemasukan */}
      <div className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Pemasukan</span>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <TrendingUp size={16} />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-bold text-emerald-400">
            <PrivacyValue amount={metrics.totalIncome} prefix="+" />
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">
            Periode terpilih
          </p>
        </div>
      </div>

      {/* 4. Total Pengeluaran */}
      <div className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Pengeluaran</span>
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
            <TrendingDown size={16} />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-bold text-rose-400">
            <PrivacyValue amount={metrics.totalExpense} prefix="-" />
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">
            Periode terpilih
          </p>
        </div>
      </div>

      {/* 5. Net Cashflow */}
      <div className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border shadow-sm flex flex-col justify-between space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Net Cashflow</span>
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Scale size={16} />
          </div>
        </div>
        <div>
          <div className={`text-lg sm:text-xl font-bold ${metrics.netCashflow >= 0 ? 'text-indigo-400' : 'text-rose-400'}`}>
            <PrivacyValue amount={metrics.netCashflow} prefix={metrics.netCashflow >= 0 ? '+' : ''} />
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">
            Surplus / Defisit
          </p>
        </div>
      </div>

      {/* 6. Daily Safe-to-Spend */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-canvas-elevated to-brand/10 border border-brand/30 shadow-sm flex flex-col justify-between space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-light">Aman Belanja</span>
          <div className="p-1.5 rounded-lg bg-brand/20 text-brand">
            <Sparkles size={16} />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-bold text-white">
            <PrivacyValue amount={metrics.dailySafeToSpend} />
            <span className="text-[11px] font-normal text-gray-400 ml-1">/hari</span>
          </div>
          <p className="text-[10px] text-brand-light/80 mt-0.5">
            Sisa {metrics.remainingDays} hari bln ini
          </p>
        </div>
      </div>
    </div>
  );
};
