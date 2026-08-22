import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { RecurringBill } from '../../types';
import { PrivacyValue } from '../ui/PrivacyValue';
import { Icon } from '../ui/Icon';
import { CalendarClock, Plus, CheckCircle, CreditCard, Trash2, X, AlertCircle } from 'lucide-react';

export const RecurringBillsManager: React.FC = () => {
  const { recurringBills, addRecurringBill, payRecurringBill, deleteRecurringBill, wallets, categories } =
    useFinance();

  const [addOpen, setAddOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedBillId, setSelectedBillId] = useState<string>('');
  const [payWalletId, setPayWalletId] = useState<string>('');

  // Add Form State
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDay, setDueDay] = useState('1');
  const [category, setCategory] = useState('Tagihan & Utilitas');
  const [walletId, setWalletId] = useState('');
  const [icon, setIcon] = useState('Receipt');

  const selectedBill = recurringBills.find((b) => b.id === selectedBillId);

  const unpaidBills = recurringBills.filter((b) => !b.isPaidThisMonth);
  const paidBills = recurringBills.filter((b) => b.isPaidThisMonth);

  const totalMonthlyCommitment = recurringBills.reduce((s, b) => s + b.amount, 0);
  const totalUnpaid = unpaidBills.reduce((s, b) => s + b.amount, 0);

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const numAmount = Number(amount.replace(/[^0-9]/g, '')) || 0;
    if (numAmount <= 0) return;

    addRecurringBill({
      name: name.trim(),
      amount: numAmount,
      dueDay: Math.min(31, Math.max(1, Number(dueDay) || 1)),
      category: category || 'Tagihan & Utilitas',
      walletId: walletId || (wallets[0]?.id ?? ''),
      icon: icon || 'Receipt',
    });

    setAddOpen(false);
    setName('');
    setAmount('');
    setDueDay('1');
  };

  const handleConfirmPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBillId) return;

    payRecurringBill(selectedBillId, payWalletId);
    setPayModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-canvas-elevated border border-canvas-border flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Komitmen Bulanan</span>
            <div className="text-2xl font-bold font-mono text-gray-100 mt-1">
              <PrivacyValue amount={totalMonthlyCommitment} />
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">{recurringBills.length} Tagihan & Langganan terdaftar</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center">
            <CalendarClock size={24} />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-canvas-elevated border border-canvas-border flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Belum Dibayar Bulan Ini</span>
            <div className="text-2xl font-bold font-mono text-rose-400 mt-1">
              <PrivacyValue amount={totalUnpaid} />
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">{unpaidBills.length} Tagihan menunggu pelunasan</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <AlertCircle size={24} />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-100">Daftar Tagihan & Langganan Rutin</h2>
          <p className="text-xs text-gray-400">Bayar dengan 1 klik untuk langsung tercatat ke mutasi pengeluaran</p>
        </div>

        <button
          onClick={() => {
            if (wallets.length > 0) setWalletId(wallets[0].id);
            setAddOpen(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          <Plus size={15} />
          <span>Tambah Tagihan Baru</span>
        </button>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {recurringBills.map((b) => {
          const wallet = wallets.find((w) => w.id === b.walletId);

          return (
            <div
              key={b.id}
              className={`p-4 rounded-2xl border space-y-3 transition-all ${
                b.isPaidThisMonth
                  ? 'bg-canvas/40 border-canvas-border/40 opacity-75'
                  : 'bg-canvas-elevated border-canvas-border hover:border-brand/40 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-canvas-surface flex items-center justify-center text-gray-300 shrink-0">
                    <Icon name={b.icon || 'Receipt'} size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-gray-100 truncate">{b.name}</h3>
                    <div className="flex items-center gap-2 text-[11px] text-gray-400">
                      <span>Jatuh Tempo: Setiap tgl {b.dueDay}</span>
                      <span>•</span>
                      <span>{wallet?.name || 'Dompet'}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (window.confirm(`Hapus tagihan "${b.name}"?`)) deleteRecurringBill(b.id);
                  }}
                  className="p-1.5 text-gray-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-canvas-border/50">
                <div>
                  <span className="text-[10px] text-gray-400">Nominal Tagihan:</span>
                  <div className="text-base font-bold font-mono text-gray-100">
                    <PrivacyValue amount={b.amount} />
                  </div>
                </div>

                {b.isPaidThisMonth ? (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400">
                    <CheckCircle size={15} />
                    <span>Lunas Bulan Ini</span>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setSelectedBillId(b.id);
                      setPayWalletId(b.walletId || wallets[0]?.id || '');
                      setPayModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm shadow-emerald-500/20 transition-all active:scale-95"
                  >
                    <CreditCard size={15} />
                    <span>Bayar Sekarang</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add Recurring Bill */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <CalendarClock size={16} className="text-brand" />
                Tambah Tagihan Rutin Bulanan
              </h3>
              <button onClick={() => setAddOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nama Tagihan / Langganan</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: WiFi Indihome, Spotify, Listrik PLN..."
                  required
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Nominal per Bulan (Rp)</label>
                  <input
                    type="text"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="350000"
                    required
                    className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Tanggal Jatuh Tempo (1-31)</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Kategori Pengeluaran</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                >
                  {categories
                    .filter((c) => c.type === 'expense')
                    .map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Dompet Pembayaran Default</label>
                <select
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} (Saldo: Rp {w.balance.toLocaleString('id-ID')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded-xl bg-canvas-surface text-gray-300 text-xs font-semibold hover:bg-canvas-border"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-bold shadow-sm"
                >
                  Simpan Tagihan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirm Pay */}
      {payModalOpen && selectedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <CreditCard size={16} className="text-emerald-400" />
                Bayar Tagihan: {selectedBill.name}
              </h3>
              <button onClick={() => setPayModalOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-400">
              Akan mencatat pengeluaran sebesar <span className="font-bold text-gray-100 font-mono">Rp {selectedBill.amount.toLocaleString('id-ID')}</span> untuk tagihan bulan ini.
            </p>

            <form onSubmit={handleConfirmPay} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Pilih Dompet Sumber Pembayaran</label>
                <select
                  value={payWalletId}
                  onChange={(e) => setPayWalletId(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} (Saldo: Rp {w.balance.toLocaleString('id-ID')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-canvas-surface text-gray-300 text-xs font-semibold hover:bg-canvas-border"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm"
                >
                  Konfirmasi Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
