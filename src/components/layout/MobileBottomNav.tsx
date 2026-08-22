import React from 'react';
import { LayoutDashboard, ReceiptText, Wallet, CalendarClock, Plus } from 'lucide-react';

export type NavTab = 'dashboard' | 'transactions' | 'wallets' | 'recurring_debts' | 'analytics';

interface MobileBottomNavProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  onOpenQuickAdd: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenQuickAdd,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-canvas-elevated/95 backdrop-blur-lg border-t border-canvas-border pb-safe select-none">
      <div className="flex items-center justify-around px-2 py-1 relative h-16">
        {/* Tab: Dashboard */}
        <button
          type="button"
          id="btn-nav-dashboard"
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-3 min-w-[56px] rounded-xl transition-all cursor-pointer ${
            activeTab === 'dashboard' ? 'text-emerald-400 font-bold' : 'text-gray-400 hover:text-gray-200 font-medium'
          }`}
        >
          <LayoutDashboard size={20} />
          <span className="text-[10px]">Dashboard</span>
        </button>

        {/* Tab: Transactions */}
        <button
          type="button"
          id="btn-nav-transactions"
          onClick={() => setActiveTab('transactions')}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-3 min-w-[56px] rounded-xl transition-all cursor-pointer ${
            activeTab === 'transactions' ? 'text-emerald-400 font-bold' : 'text-gray-400 hover:text-gray-200 font-medium'
          }`}
        >
          <ReceiptText size={20} />
          <span className="text-[10px]">Transaksi</span>
        </button>

        {/* Center Floating Action Button (FAB +) */}
        <div className="relative -top-5 flex flex-col items-center shrink-0">
          <button
            type="button"
            id="btn-nav-fab"
            onClick={onOpenQuickAdd}
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/40 active:scale-95 transition-transform border-4 border-canvas cursor-pointer"
            title="Catat Transaksi Cepat"
          >
            <Plus size={28} strokeWidth={2.5} />
          </button>
          <span className="text-[9px] font-bold text-emerald-400 -mt-0.5">Catat</span>
        </div>

        {/* Tab: Wallets & Goals */}
        <button
          type="button"
          id="btn-nav-wallets"
          onClick={() => setActiveTab('wallets')}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-3 min-w-[56px] rounded-xl transition-all cursor-pointer ${
            activeTab === 'wallets' ? 'text-emerald-400 font-bold' : 'text-gray-400 hover:text-gray-200 font-medium'
          }`}
        >
          <Wallet size={20} />
          <span className="text-[10px]">Dompet</span>
        </button>

        {/* Tab: Debts & Bills */}
        <button
          type="button"
          id="btn-nav-debts"
          onClick={() => setActiveTab('recurring_debts')}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-3 min-w-[56px] rounded-xl transition-all cursor-pointer ${
            activeTab === 'recurring_debts' ? 'text-emerald-400 font-bold' : 'text-gray-400 hover:text-gray-200 font-medium'
          }`}
        >
          <CalendarClock size={20} />
          <span className="text-[10px]">Tagihan</span>
        </button>
      </div>
    </nav>
  );
};
