import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Wallet, WalletType, WalletCategoryGroup } from '../../types';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Icon } from '../ui/Icon';
import { formatRupiah } from '../../utils/formatters';
import {
  Wallet as WalletIcon,
  Plus,
  ArrowRightLeft,
  SlidersHorizontal,
  Trash2,
  Edit2,
  X,
  ShieldCheck,
  Building2,
  TrendingUp,
} from 'lucide-react';

interface WalletManagerProps {
  onOpenQuickAdd: () => void;
}

export const WalletManager: React.FC<WalletManagerProps> = ({ onOpenQuickAdd }) => {
  const {
    wallets,
    addWallet,
    updateWallet,
    deleteWallet,
    reconcileWalletBalance,
    savingsGoals,
    addGoal,
    depositToGoal,
    deleteGoal,
  } = useFinance();

  // Modals state
  const [addWalletOpen, setAddWalletOpen] = useState(false);
  const [reconcileOpen, setReconcileOpen] = useState(false);
  const [selectedWalletId, setSelectedWalletId] = useState<string>('');
  const [realBalanceInput, setRealBalanceInput] = useState<string>('');
  const [reconcileNotes, setReconcileNotes] = useState<string>('');

  // Add Wallet Form State
  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('bank');
  const [categoryGroup, setCategoryGroup] = useState<WalletCategoryGroup>('liquid');
  const [initialBalance, setInitialBalance] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [icon, setIcon] = useState('Building2');
  const [accountNumber, setAccountNumber] = useState('');

  // Deposit Goal Modal State
  const [depositOpen, setDepositOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string>('');
  const [depositAmount, setDepositAmount] = useState<string>('');
  const [depositSourceWalletId, setDepositSourceWalletId] = useState<string>('');

  // Add Goal Modal State
  const [addGoalOpen, setAddGoalOpen] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTargetAmount, setGoalTargetAmount] = useState('');
  const [goalCurrentAmount, setGoalCurrentAmount] = useState('');
  const [goalTargetDate, setGoalTargetDate] = useState('');
  const [goalColor, setGoalColor] = useState('#10B981');

  const selectedWallet = wallets.find((w) => w.id === selectedWalletId);
  const selectedGoal = savingsGoals.find((g) => g.id === selectedGoalId);

  // Submit Add Wallet
  const handleSaveWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addWallet({
      name: name.trim(),
      type,
      categoryGroup,
      balance: Number(initialBalance.replace(/[^0-9]/g, '')) || 0,
      currency: 'IDR',
      color,
      icon,
      accountNumber: accountNumber.trim() || undefined,
    });

    setAddWalletOpen(false);
    setName('');
    setInitialBalance('');
    setAccountNumber('');
  };

  // Submit Reconcile
  const handleSaveReconcile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWalletId) return;

    const real = Number(realBalanceInput.replace(/[^0-9]/g, '')) || 0;
    reconcileWalletBalance(selectedWalletId, real, reconcileNotes);
    setReconcileOpen(false);
    setRealBalanceInput('');
    setReconcileNotes('');
  };

  // Submit Deposit to Goal
  const handleSaveDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId || !depositSourceWalletId) return;

    const amt = Number(depositAmount.replace(/[^0-9]/g, '')) || 0;
    if (amt <= 0) return;

    depositToGoal(selectedGoalId, depositSourceWalletId, amt);
    setDepositOpen(false);
    setDepositAmount('');
  };

  // Submit Add Goal
  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName.trim()) return;

    addGoal({
      name: goalName.trim(),
      targetAmount: Number(goalTargetAmount.replace(/[^0-9]/g, '')) || 0,
      currentAmount: Number(goalCurrentAmount.replace(/[^0-9]/g, '')) || 0,
      targetDate: goalTargetDate || '2026-12-31',
      color: goalColor,
      icon: 'ShieldCheck',
    });

    setAddGoalOpen(false);
    setGoalName('');
    setGoalTargetAmount('');
    setGoalCurrentAmount('');
    setGoalTargetDate('');
  };

  const liquidWallets = wallets.filter((w) => w.categoryGroup === 'liquid');
  const lockedWallets = wallets.filter((w) => w.categoryGroup === 'locked');

  return (
    <div className="space-y-8">
      {/* 1. Liquid Wallets Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-100 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Dompet & Rekening Harian (Dana Likuid)
            </h2>
            <p className="text-xs text-gray-400">Siap dipakai untuk belanja dan kebutuhan operasional</p>
          </div>

          <button
            onClick={() => {
              setCategoryGroup('liquid');
              setAddWalletOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            <Plus size={15} />
            <span>Tambah Dompet</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {liquidWallets.map((w) => (
            <div
              key={w.id}
              className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border hover:border-brand/40 transition-all space-y-3 relative group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${w.color}20` }}
                  >
                    <Icon name={w.icon} size={20} color={w.color} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-100">{w.name}</h3>
                    <p className="text-[11px] text-gray-400 uppercase tracking-wider">{w.type}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setSelectedWalletId(w.id);
                      setRealBalanceInput(String(w.balance));
                      setReconcileOpen(true);
                    }}
                    title="Sesuaikan Saldo Fisik"
                    className="p-1.5 rounded-lg bg-canvas-surface hover:bg-canvas-border text-gray-400 hover:text-gray-200 transition-colors"
                  >
                    <SlidersHorizontal size={14} />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Hapus dompet "${w.name}"?`)) deleteWallet(w.id);
                    }}
                    title="Hapus Dompet"
                    className="p-1.5 rounded-lg bg-canvas-surface hover:bg-rose-500/20 text-gray-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-gray-400">Saldo Saat Ini:</span>
                <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
                  <PrivacyValue amount={w.balance} />
                </div>
                {w.accountNumber && (
                  <p className="text-[11px] font-mono text-gray-500 mt-1">No. Rek: {w.accountNumber}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Locked Wallets / Investments */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-100 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
              Tabungan & Investasi (Dana Terkunci)
            </h2>
            <p className="text-xs text-gray-400">Dana yang dialokasikan khusus untuk masa depan & darurat</p>
          </div>

          <button
            onClick={() => {
              setCategoryGroup('locked');
              setAddWalletOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            <Plus size={15} />
            <span>Tambah Investasi</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {lockedWallets.map((w) => (
            <div
              key={w.id}
              className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border hover:border-brand/40 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${w.color}20` }}
                  >
                    <Icon name={w.icon} size={20} color={w.color} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-100">{w.name}</h3>
                    <p className="text-[11px] text-gray-400 uppercase tracking-wider">{w.type}</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedWalletId(w.id);
                    setRealBalanceInput(String(w.balance));
                    setReconcileOpen(true);
                  }}
                  title="Sesuaikan Saldo Riil"
                  className="p-1.5 rounded-lg bg-canvas-surface hover:bg-canvas-border text-gray-400 hover:text-gray-200 transition-colors"
                >
                  <SlidersHorizontal size={14} />
                </button>
              </div>

              <div>
                <span className="text-[10px] text-gray-400">Total Nilai Portofolio:</span>
                <div className="text-xl font-bold font-mono text-indigo-400 mt-0.5">
                  <PrivacyValue amount={w.balance} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Savings Goals Section */}
      <div className="space-y-4 pt-4 border-t border-canvas-border/60">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-100 flex items-center gap-2">
              <ShieldCheck className="text-emerald-400" size={20} />
              Target Tabungan & Rencana Masa Depan (Goals)
            </h2>
            <p className="text-xs text-gray-400">Pantau progres capaian tabungan impian Anda</p>
          </div>

          <button
            onClick={() => setAddGoalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand hover:bg-brand-dark text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            <Plus size={15} />
            <span>Target Baru</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {savingsGoals.map((g) => {
            const percent = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));

            return (
              <div
                key={g.id}
                className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${g.color}20` }}
                    >
                      <Icon name={g.icon || 'ShieldCheck'} size={20} color={g.color} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-gray-100 truncate">{g.name}</h3>
                      <p className="text-[11px] text-gray-400">Target: {g.targetDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setSelectedGoalId(g.id);
                        if (liquidWallets.length > 0) setDepositSourceWalletId(liquidWallets[0].id);
                        setDepositOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-colors shadow-sm"
                    >
                      Nabung
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Hapus target "${g.name}"?`)) deleteGoal(g.id);
                      }}
                      className="p-1 text-gray-500 hover:text-rose-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="w-full h-2.5 bg-canvas-surface rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%`, backgroundColor: g.color }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-300 font-bold">
                      <PrivacyValue amount={g.currentAmount} />
                    </span>
                    <span className="text-gray-500">
                      Target: <PrivacyValue amount={g.targetAmount} format="compact" /> ({percent}%)
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* Modal: Reconcile Balance */}
      {reconcileOpen && selectedWallet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-brand" />
                Sesuaikan Saldo Fisik ({selectedWallet.name})
              </h3>
              <button onClick={() => setReconcileOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-400">
              Saldo di aplikasi: <span className="font-bold text-gray-200 font-mono">Rp {selectedWallet.balance.toLocaleString('id-ID')}</span>. Masukkan saldo riil sebenarnya jika ada selisih uang receh / lupa catat.
            </p>

            <form onSubmit={handleSaveReconcile} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Saldo Riil Saat Ini (Rp)</label>
                <input
                  type="text"
                  value={realBalanceInput}
                  onChange={(e) => setRealBalanceInput(e.target.value)}
                  placeholder="Rp..."
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-sm font-mono text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Catatan Penyesuaian</label>
                <input
                  type="text"
                  value={reconcileNotes}
                  onChange={(e) => setReconcileNotes(e.target.value)}
                  placeholder="Contoh: Koreksi selisih uang parkir mingguan"
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReconcileOpen(false)}
                  className="px-4 py-2 rounded-xl bg-canvas-surface text-gray-300 text-xs font-semibold hover:bg-canvas-border"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold shadow-sm"
                >
                  Simpan Penyesuaian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Deposit to Goal */}
      {depositOpen && selectedGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-400" />
                Sisihkan Tabungan: {selectedGoal.name}
              </h3>
              <button onClick={() => setDepositOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveDeposit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Ambil dari Dompet Sumber</label>
                <select
                  value={depositSourceWalletId}
                  onChange={(e) => setDepositSourceWalletId(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                >
                  {liquidWallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} (Saldo: Rp {w.balance.toLocaleString('id-ID')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nominal yang Disisihkan (Rp)</label>
                <input
                  type="text"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="Contoh: 500000"
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-sm font-mono text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDepositOpen(false)}
                  className="px-4 py-2 rounded-xl bg-canvas-surface text-gray-300 text-xs font-semibold hover:bg-canvas-border"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm"
                >
                  Nabung Sekarang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New Wallet */}
      {addWalletOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <WalletIcon size={16} className="text-brand" />
                Tambah Dompet / Akun Baru
              </h3>
              <button onClick={() => setAddWalletOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveWallet} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nama Dompet / Bank</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: BCA Tabungan, GoPay, Dompet Tunai..."
                  required
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Tipe Akun</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                  >
                    <option value="bank">Bank</option>
                    <option value="ewallet">E-Wallet</option>
                    <option value="cash">Uang Tunai</option>
                    <option value="savings">Tabungan</option>
                    <option value="investment">Investasi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Kelompok Dana</label>
                  <select
                    value={categoryGroup}
                    onChange={(e) => setCategoryGroup(e.target.value as any)}
                    className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                  >
                    <option value="liquid">Likuid (Harian)</option>
                    <option value="locked">Terkunci (Investasi)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Saldo Awal (Rp)</label>
                <input
                  type="text"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nomor Rekening / HP (Opsional)</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Contoh: 1234567890"
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddWalletOpen(false)}
                  className="px-4 py-2 rounded-xl bg-canvas-surface text-gray-300 text-xs font-semibold hover:bg-canvas-border"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold shadow-sm"
                >
                  Simpan Dompet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Goal */}
      {addGoalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <ShieldCheck size={16} className="text-brand" />
                Buat Target Tabungan Baru
              </h3>
              <button onClick={() => setAddGoalOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveGoal} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nama Target</label>
                <input
                  type="text"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="Contoh: Liburan ke Bali, Beli Motor..."
                  required
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Target Nominal (Rp)</label>
                  <input
                    type="text"
                    value={goalTargetAmount}
                    onChange={(e) => setGoalTargetAmount(e.target.value)}
                    placeholder="10000000"
                    required
                    className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Terkumpul Awal (Rp)</label>
                  <input
                    type="text"
                    value={goalCurrentAmount}
                    onChange={(e) => setGoalCurrentAmount(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Target Tanggal Tercapai</label>
                <input
                  type="date"
                  value={goalTargetDate}
                  onChange={(e) => setGoalTargetDate(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddGoalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-canvas-surface text-gray-300 text-xs font-semibold hover:bg-canvas-border"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold shadow-sm"
                >
                  Simpan Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
