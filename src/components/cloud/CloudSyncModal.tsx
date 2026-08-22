import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  getStoredSupabaseConfig,
  saveStoredSupabaseConfig,
  resetSupabaseClient,
  fetchAllCloudData,
  pushAllLocalToCloud,
} from '../../lib/supabase';
import { Cloud, CheckCircle2, AlertCircle, UploadCloud, DownloadCloud, Key, Globe, X, RefreshCw, Database } from 'lucide-react';

interface CloudSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({ isOpen, onClose }) => {
  const {
    wallets,
    categories,
    transactions,
    budgets,
    savingsGoals,
    debtsLoans,
    recurringBills,
    quickTemplates,
    importFullData,
    showToast,
  } = useFinance();

  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<'status' | 'setup'>('status');

  useEffect(() => {
    if (isOpen) {
      const config = getStoredSupabaseConfig();
      if (config) {
        setUrl(config.url);
        setAnonKey(config.anonKey);
        setIsConnected(Boolean(config.url && config.anonKey));
      } else {
        setIsConnected(false);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      saveStoredSupabaseConfig(null);
      resetSupabaseClient();
      setIsConnected(false);
      showToast('Konfigurasi cloud dihapus (Kembali ke Local-Only)', 'info');
      return;
    }

    saveStoredSupabaseConfig({ url: url.trim(), anonKey: anonKey.trim() });
    resetSupabaseClient();
    setIsConnected(true);
    showToast('Kredensial Supabase disimpan!', 'success');
  };

  const handlePushToCloud = async () => {
    setIsSyncing(true);
    try {
      await pushAllLocalToCloud({
        wallets,
        categories,
        transactions,
        budgets,
        savingsGoals,
        debtsLoans,
        recurringBills,
        quickTemplates,
      });
      showToast('Semua data lokal berhasil diunggah ke Supabase Cloud!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Gagal mengunggah data ke cloud', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePullFromCloud = async () => {
    setIsSyncing(true);
    try {
      const cloudData = await fetchAllCloudData();
      if (!cloudData) {
        throw new Error('Gagal mengambil data dari Supabase. Pastikan URL dan Key benar serta tabel sudah dibuat.');
      }

      importFullData({
        version: '2.0.0',
        exportedAt: new Date().toISOString(),
        ...cloudData,
      });
      showToast('Data dari cloud berhasil disinkronkan ke perangkat ini!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Gagal sinkronisasi data dari cloud', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-canvas-elevated border border-canvas-border rounded-3xl p-6 shadow-2xl space-y-5 relative">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Cloud size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-100 flex items-center gap-2">
                Sinkronisasi Cloud & Multi-Device
                {isConnected ? (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 size={11} /> Online
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-gray-400 px-2 py-0.5 rounded-full bg-canvas-surface border border-canvas-border">
                    Lokal (Offline)
                  </span>
                )}
              </h2>
              <p className="text-xs text-gray-400">PostgreSQL Cloud Database (Supabase)</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-canvas-surface text-gray-400 hover:text-gray-200 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-canvas p-1 rounded-xl border border-canvas-border gap-1 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('status')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              activeTab === 'status' ? 'bg-brand text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Status & Sinkronisasi Data
          </button>
          <button
            onClick={() => setActiveTab('setup')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              activeTab === 'setup' ? 'bg-brand text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Koneksi Database (Supabase)
          </button>
        </div>

        {/* Tab 1: Sync Actions */}
        {activeTab === 'status' && (
          <div className="space-y-4">
            {isConnected ? (
              <div className="p-4 rounded-2xl bg-canvas border border-canvas-border space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Status Server:</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 size={13} /> Terhubung ke Supabase
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Target Endpoint:</span>
                  <span className="text-gray-300 font-mono truncate max-w-[200px]">{url}</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle size={15} />
                  <span>Mode Penyimpanan Lokal Aktif</span>
                </div>
                <p className="text-amber-200/80 text-[11px]">
                  Data saat ini tersimpan di browser perangkat ini. Untuk melakukan sinkronisasi otomatis antar HP dan Laptop, masukkan URL dan API Key Supabase Anda di tab <strong>Koneksi Database</strong>.
                </p>
              </div>
            )}

            {/* Sync Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                onClick={handlePushToCloud}
                disabled={!isConnected || isSyncing}
                className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold shadow-sm shadow-emerald-500/20 transition-all"
              >
                <UploadCloud size={18} />
                <span>{isSyncing ? 'Mengunggah...' : 'Upload Lokal ke Cloud'}</span>
              </button>

              <button
                onClick={handlePullFromCloud}
                disabled={!isConnected || isSyncing}
                className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-brand hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold shadow-sm shadow-brand/20 transition-all"
              >
                <DownloadCloud size={18} />
                <span>{isSyncing ? 'Mengunduh...' : 'Tarik Data dari Cloud'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Setup Supabase Credentials */}
        {activeTab === 'setup' && (
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-400 flex items-center gap-1.5">
                <Globe size={14} className="text-brand" />
                <span>Supabase Project URL</span>
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full px-3.5 py-2.5 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 placeholder:text-gray-600 focus:outline-none focus:border-brand"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-400 flex items-center gap-1.5">
                <Key size={14} className="text-amber-400" />
                <span>Supabase Anon Public API Key</span>
              </label>
              <input
                type="password"
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3.5 py-2.5 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 placeholder:text-gray-600 focus:outline-none focus:border-brand"
              />
            </div>

            <div className="p-3 bg-canvas rounded-xl border border-canvas-border text-[11px] text-gray-400 space-y-1">
              <p className="font-semibold text-gray-300">Cara Setup Database Supabase Gratis (1 Menit):</p>
              <ol className="list-decimal list-inside space-y-0.5 text-gray-400">
                <li>Buka <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-brand hover:underline">supabase.com</a> dan buat project baru (Free).</li>
                <li>Buka menu <strong>SQL Editor</strong> di dashboard Supabase.</li>
                <li>Copy & paste script dari file <code className="text-emerald-400 bg-canvas-surface px-1 py-0.5 rounded">supabase_schema.sql</code> di folder project ini lalu klik <strong>Run</strong>.</li>
                <li>Salin <strong>Project URL</strong> & <strong>Anon Key</strong> dari menu Settings → API ke form di atas!</li>
              </ol>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="submit"
                className="w-full py-3 bg-brand hover:bg-brand-dark text-white rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                Simpan & Hubungkan Database
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
