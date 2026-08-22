import React, { useState, useRef } from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  Eye,
  EyeOff,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  FileSpreadsheet,
  Database,
  Plus,
  Cloud,
  CheckCircle2,
} from 'lucide-react';
import { TimeRangeFilter } from '../../types';
import { exportTransactionsToCSV, exportFullBackupJSON, readBackupJSONFile } from '../../utils/exporter';
import { getStoredSupabaseConfig } from '../../lib/supabase';
import { CloudSyncModal } from '../cloud/CloudSyncModal';

interface NavbarProps {
  onOpenQuickAdd: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenQuickAdd }) => {
  const {
    privacyMode,
    togglePrivacyMode,
    filters,
    setFilters,
    transactions,
    wallets,
    categories,
    budgets,
    savingsGoals,
    debtsLoans,
    recurringBills,
    quickTemplates,
    importFullData,
    resetToDefaults,
    showToast,
  } = useFinance();

  const [menuOpen, setMenuOpen] = useState(false);
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supabaseConfig = getStoredSupabaseConfig();
  const isCloudConnected = Boolean(supabaseConfig?.url && supabaseConfig?.anonKey);

  const timeRanges: { id: TimeRangeFilter; label: string }[] = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'this_week', label: 'Minggu Ini' },
    { id: 'this_month', label: 'Bulan Ini' },
    { id: 'this_year', label: 'Tahun Ini' },
    { id: 'all', label: 'Semua' },
  ];

  const handleExportCSV = () => {
    exportTransactionsToCSV(transactions, wallets);
    showToast('Data berhasil diekspor ke file CSV', 'success');
    setMenuOpen(false);
  };

  const handleExportJSON = () => {
    exportFullBackupJSON({
      wallets,
      categories,
      transactions,
      budgets,
      savingsGoals,
      debtsLoans,
      recurringBills,
      quickTemplates,
    });
    showToast('Backup database JSON berhasil diunduh', 'success');
    setMenuOpen(false);
  };

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await readBackupJSONFile(file);
      importFullData(data);
    } catch (err: any) {
      showToast(err.message || 'Gagal memulihkan backup', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
      setMenuOpen(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Yakin ingin mereset seluruh data kembali ke pengaturan awal contoh?')) {
      resetToDefaults();
      setMenuOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-canvas/80 backdrop-blur-md border-b border-canvas-border px-4 lg:px-8 py-3.5 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand to-emerald-400 flex items-center justify-center shadow-glow-brand">
            <Sparkles className="text-white" size={18} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-100 tracking-tight flex items-center gap-2">
              Cashflow Tracker <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-brand/20 text-brand border border-brand/30">PRO</span>
            </h1>
            <p className="text-xs text-gray-400 hidden sm:block">Personal Finance & Daily Driver</p>
          </div>
        </div>

        {/* Center: Time Range Selector (Desktop) */}
        <div className="hidden md:flex items-center bg-canvas-elevated border border-canvas-border rounded-xl p-1 gap-1">
          {timeRanges.map((range) => (
            <button
              key={range.id}
              onClick={() => setFilters((prev) => ({ ...prev, timeRange: range.id }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filters.timeRange === range.id
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-canvas-surface'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Add Button (Desktop) */}
          <button
            onClick={onOpenQuickAdd}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-glow-income"
          >
            <Plus size={16} />
            Catat Transaksi
          </button>

          {/* Cloud Sync Status Button */}
          <button
            onClick={() => setCloudModalOpen(true)}
            title={isCloudConnected ? 'Cloud Sync Online (Supabase)' : 'Setup Cloud Database (Multi-Device)'}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${
              isCloudConnected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-canvas-elevated border-canvas-border text-gray-400 hover:text-gray-200 hover:bg-canvas-surface'
            }`}
          >
            <Cloud size={16} />
            <span className="hidden sm:inline-block">
              {isCloudConnected ? 'Cloud Sync' : 'Database Cloud'}
            </span>
            {isCloudConnected && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />}
          </button>

          {/* Privacy Toggle Button */}
          <button
            onClick={togglePrivacyMode}
            title={privacyMode ? 'Tampilkan Saldo' : 'Sembunyikan Saldo (Privacy Mode)'}
            className={`p-2 rounded-xl border transition-all ${
              privacyMode
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-canvas-elevated border-canvas-border text-gray-400 hover:text-gray-200 hover:bg-canvas-surface'
            }`}
          >
            {privacyMode ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>

          {/* Data & Backup Menu Button */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-xl bg-canvas-elevated border border-canvas-border text-gray-400 hover:text-gray-200 hover:bg-canvas-surface transition-all"
              title="Kelola Data & Backup"
            >
              <Database size={18} />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-56 bg-canvas-elevated border border-canvas-border rounded-xl shadow-2xl py-2 z-50 text-xs text-gray-200 divide-y divide-canvas-border/50">
                  <div className="px-3 py-1.5 text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
                    Ekspor & Cadangan Data
                  </div>

                  <div className="py-1">
                    <button
                      onClick={handleExportCSV}
                      className="w-full px-3 py-2 text-left hover:bg-canvas-surface flex items-center gap-2.5 transition-colors"
                    >
                      <FileSpreadsheet className="text-emerald-400" size={16} />
                      Ekspor Transaksi (.CSV)
                    </button>
                    <button
                      onClick={handleExportJSON}
                      className="w-full px-3 py-2 text-left hover:bg-canvas-surface flex items-center gap-2.5 transition-colors"
                    >
                      <Download className="text-indigo-400" size={16} />
                      Download Backup (.JSON)
                    </button>
                    <label className="w-full px-3 py-2 text-left hover:bg-canvas-surface flex items-center gap-2.5 transition-colors cursor-pointer">
                      <Upload className="text-amber-400" size={16} />
                      Pulihkan Backup (.JSON)
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json"
                        onChange={handleImportJSON}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={handleReset}
                      className="w-full px-3 py-2 text-left hover:bg-rose-500/10 text-rose-400 flex items-center gap-2.5 transition-colors"
                    >
                      <RotateCcw size={16} />
                      Reset ke Data Default
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Cloud Sync Modal */}
      <CloudSyncModal isOpen={cloudModalOpen} onClose={() => setCloudModalOpen(false)} />
    </>
  );
};
