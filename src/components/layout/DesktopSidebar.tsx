import React from 'react';
import { LayoutDashboard, ReceiptText, Wallet, CalendarClock, LineChart, ShieldCheck } from 'lucide-react';
import { NavTab } from './MobileBottomNav';
import { useFinance } from '../../context/FinanceContext';
import { calculateFinancialMetrics } from '../../utils/calculations';
import { PrivacyValue } from '../ui/PrivacyValue';

interface DesktopSidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ activeTab, setActiveTab }) => {
  const { wallets, transactions, budgets, filters } = useFinance();
  const metrics = calculateFinancialMetrics(wallets, transactions, budgets, filters.timeRange);

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Bento Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'transactions', label: 'Riwayat Transaksi', icon: <ReceiptText size={18} />, badge: `${metrics.filteredCount}` },
    { id: 'wallets', label: 'Dompet & Tabungan', icon: <Wallet size={18} />, badge: `${wallets.length}` },
    { id: 'recurring_debts', label: 'Utang & Tagihan', icon: <CalendarClock size={18} /> },
    { id: 'analytics', label: 'Review & Analytics', icon: <LineChart size={18} /> },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-canvas-border bg-canvas-elevated/50 p-4 shrink-0 min-h-[calc(100vh-61px)]">
      {/* Navigation List */}
      <nav className="space-y-1.5 flex-1">
        <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Navigasi Utama</p>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === item.id
                ? 'bg-brand text-white shadow-sm shadow-brand/30'
                : 'text-gray-400 hover:text-gray-100 hover:bg-canvas-surface'
            }`}
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span>{item.label}</span>
            </div>
            {item.badge && (
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono ${
                activeTab === item.id ? 'bg-white/20 text-white' : 'bg-canvas-surface text-gray-400'
              }`}>
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Financial Health Mini Card */}
      <div className="mt-auto p-4 rounded-2xl bg-canvas-surface/80 border border-canvas-border/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>Kesehatan Finansial</span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {metrics.savingsRate.toFixed(0)}% Saved
          </span>
        </div>

        <div>
          <p className="text-[10px] text-gray-400">Aman Belanja Hari Ini:</p>
          <div className="text-base font-bold text-emerald-400 mt-0.5">
            <PrivacyValue amount={metrics.dailySafeToSpend} />
            <span className="text-[10px] text-gray-500 font-normal ml-1">/ hari</span>
          </div>
        </div>

        <div className="pt-2 border-t border-canvas-border/60 flex items-center justify-between text-[10px]">
          <span className="text-gray-400">Total Kekayaan:</span>
          <PrivacyValue amount={metrics.totalNetWorth} format="compact" className="font-bold text-gray-200" />
        </div>
      </div>
    </aside>
  );
};
