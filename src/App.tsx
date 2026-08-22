import React, { useState } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Navbar } from './components/layout/Navbar';
import { DesktopSidebar } from './components/layout/DesktopSidebar';
import { MobileBottomNav, NavTab } from './components/layout/MobileBottomNav';
import { Toast } from './components/ui/Toast';

// Dashboard Bento Widgets
import { HeaderStatsStrip } from './components/dashboard/HeaderStatsStrip';
import { CashflowAreaChart } from './components/dashboard/CashflowAreaChart';
import { CategoryDonutChart } from './components/dashboard/CategoryDonutChart';
import { BudgetHealthWidget } from './components/dashboard/BudgetHealthWidget';
import { WalletsWidget } from './components/dashboard/WalletsWidget';
import { GoalsWidget } from './components/dashboard/GoalsWidget';
import { DebtsWidget } from './components/dashboard/DebtsWidget';
import { RecurringBillsWidget } from './components/dashboard/RecurringBillsWidget';

// Views
import { TransactionFilters } from './components/transactions/TransactionFilters';
import { TransactionList } from './components/transactions/TransactionList';
import { WalletManager } from './components/wallets/WalletManager';
import { DebtLoanManager } from './components/debts/DebtLoanManager';
import { RecurringBillsManager } from './components/recurring/RecurringBillsManager';
import { BudgetManager } from './components/budgets/BudgetManager';
import { DeepAnalyticsView } from './components/analytics/DeepAnalyticsView';

// Modals
import { QuickAddModal } from './components/transactions/QuickAddModal';
import { filterTransactions, sortTransactions } from './utils/calculations';
import { TransactionType } from './types';

const MainApp: React.FC = () => {
  const { transactions, filters, payRecurringBill } = useFinance();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [quickAddOpen, setQuickAddOpen] = useState<boolean>(false);
  const [quickAddType, setQuickAddType] = useState<TransactionType>('expense');
  const [debtsSubTab, setDebtsSubTab] = useState<'debts' | 'recurring'>('debts');

  // Filtered & Sorted Transactions for Ledger tab
  const filteredTxs = filterTransactions(transactions, filters);
  const sortedTxs = sortTransactions(filteredTxs, filters.sortBy, filters.sortOrder);

  const handleOpenQuickAdd = (initialType: TransactionType = 'expense') => {
    setQuickAddType(initialType);
    setQuickAddOpen(true);
  };

  return (
    <div className="min-h-screen bg-canvas text-gray-100 flex flex-col antialiased">
      {/* Top Navbar */}
      <Navbar onOpenQuickAdd={() => handleOpenQuickAdd('expense')} />

      {/* Main Layout Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto pb-24 lg:pb-8">
        {/* Desktop Left Sidebar */}
        <DesktopSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Content View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
          
          {/* TAB 1: BENTO DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* KPI Strip */}
              <HeaderStatsStrip />

              {/* Bento Grid Layer 1: Core Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7">
                  <CashflowAreaChart />
                </div>
                <div className="lg:col-span-5">
                  <CategoryDonutChart />
                </div>
              </div>

              {/* Bento Grid Layer 2: Wallets, Budget Health & Goals */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <WalletsWidget
                  onOpenTransfer={() => handleOpenQuickAdd('transfer')}
                  onOpenReconcile={() => setActiveTab('wallets')}
                  onManageWallets={() => setActiveTab('wallets')}
                />
                <BudgetHealthWidget onManageBudgets={() => setActiveTab('analytics')} />
                <GoalsWidget
                  onOpenDeposit={() => setActiveTab('wallets')}
                  onManageGoals={() => setActiveTab('wallets')}
                />
              </div>

              {/* Bento Grid Layer 3: Debts/Talangan & Recurring Bills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DebtsWidget
                  onOpenSettle={() => setActiveTab('recurring_debts')}
                  onManageDebts={() => setActiveTab('recurring_debts')}
                />
                <RecurringBillsWidget
                  onPayBill={(billId) => payRecurringBill(billId)}
                  onManageBills={() => setActiveTab('recurring_debts')}
                />
              </div>

              {/* Bento Grid Layer 4: Recent Transactions Quick View */}
              <div className="p-4 sm:p-5 rounded-2xl bg-canvas-elevated border border-canvas-border space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-100">Riwayat Transaksi Terbaru</h3>
                  <button
                    onClick={() => setActiveTab('transactions')}
                    className="text-xs text-brand hover:text-brand-light font-semibold"
                  >
                    Lihat Semua Transaksi ({transactions.length}) →
                  </button>
                </div>

                <TransactionList
                  transactions={transactions.slice(0, 5)}
                  onOpenQuickAdd={() => handleOpenQuickAdd('expense')}
                />
              </div>
            </div>
          )}

          {/* TAB 2: TRANSACTIONS / LEDGER */}
          {activeTab === 'transactions' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-100">Riwayat & Jurnal Transaksi</h2>
                  <p className="text-xs text-gray-400">Total {sortedTxs.length} transaksi sesuai kriteria</p>
                </div>
                <button
                  onClick={() => handleOpenQuickAdd('expense')}
                  className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-glow-income"
                >
                  + Catat Transaksi
                </button>
              </div>

              {/* Filters Bar */}
              <TransactionFilters />

              {/* List */}
              <TransactionList
                transactions={sortedTxs}
                onOpenQuickAdd={() => handleOpenQuickAdd('expense')}
              />
            </div>
          )}

          {/* TAB 3: WALLETS & SAVINGS GOALS */}
          {activeTab === 'wallets' && (
            <div className="animate-in fade-in duration-200">
              <WalletManager onOpenQuickAdd={() => handleOpenQuickAdd('transfer')} />
            </div>
          )}

          {/* TAB 4: DEBTS & RECURRING BILLS */}
          {activeTab === 'recurring_debts' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Subtabs Switcher */}
              <div className="flex bg-canvas-elevated p-1 rounded-2xl border border-canvas-border gap-1 max-w-md">
                <button
                  onClick={() => setDebtsSubTab('debts')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                    debtsSubTab === 'debts' ? 'bg-brand text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  Utang & Piutang (Talangan)
                </button>
                <button
                  onClick={() => setDebtsSubTab('recurring')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                    debtsSubTab === 'recurring' ? 'bg-brand text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  Tagihan Rutin & Langganan
                </button>
              </div>

              {debtsSubTab === 'debts' ? <DebtLoanManager /> : <RecurringBillsManager />}
            </div>
          )}

          {/* TAB 5: DEEP ANALYTICS REVIEW */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <DeepAnalyticsView />
              <BudgetManager />
            </div>
          )}

        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickAdd={() => handleOpenQuickAdd('expense')}
      />

      {/* Core Quick Add Bottom Sheet / Modal */}
      <QuickAddModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        initialType={quickAddType}
      />

      {/* Toast Notification with Undo */}
      <Toast />
    </div>
  );
};

export function App() {
  return (
    <FinanceProvider>
      <MainApp />
    </FinanceProvider>
  );
}

export default App;
