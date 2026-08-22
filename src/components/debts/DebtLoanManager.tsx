import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { DebtLoan } from '../../types';
import { PrivacyValue } from '../ui/PrivacyValue';
import { formatDateIndo } from '../../utils/formatters';
import { HandCoins, Plus, CheckCircle, Trash2, UserCheck, X } from 'lucide-react';

export const DebtLoanManager: React.FC = () => {
  const { debtsLoans, addDebtLoan, settleDebtLoan, deleteDebtLoan, wallets } = useFinance();

  const [activeTypeTab, setActiveTypeTab] = useState<'all' | 'loan' | 'debt'>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [settleOpen, setSettleOpen] = useState(false);
  const [selectedDebtId, setSelectedDebtId] = useState<string>('');
  const [settleAmountInput, setSettleAmountInput] = useState<string>('');
  const [settleWalletId, setSettleWalletId] = useState<string>('');

  // Add Form State
  const [personName, setPersonName] = useState('');
  const [type, setType] = useState<'loan' | 'debt'>('loan');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [sourceWalletId, setSourceWalletId] = useState('');

  const selectedDebt = debtsLoans.find((d) => d.id === selectedDebtId);

  const filteredList = debtsLoans.filter((d) => {
    if (activeTypeTab === 'all') return true;
    return d.type === activeTypeTab;
  });

  const totalPiutang = debtsLoans
    .filter((d) => d.type === 'loan' && d.status === 'active')
    .reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);

  const totalUtang = debtsLoans
    .filter((d) => d.type === 'debt' && d.status === 'active')
    .reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) return;

    const numAmount = Number(amount.replace(/[^0-9]/g, '')) || 0;
    if (numAmount <= 0) return;

    const targetWallet = sourceWalletId || (wallets[0]?.id ?? '');

    addDebtLoan({
      personName: personName.trim(),
      type,
      amount: numAmount,
      dueDate: dueDate || undefined,
      notes: notes.trim() || undefined,
      walletId: targetWallet,
    });

    setAddOpen(false);
    setPersonName('');
    setAmount('');
    setNotes('');
    setDueDate('');
  };

  const handleSaveSettle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebtId || !settleWalletId) return;

    const numPaid = Number(settleAmountInput.replace(/[^0-9]/g, '')) || 0;
    if (numPaid <= 0) return;

    settleDebtLoan(selectedDebtId, numPaid, settleWalletId);
    setSettleOpen(false);
    setSettleAmountInput('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Piutang (Talangan Teman) */}
        <div className="p-5 rounded-2xl bg-canvas-elevated border border-canvas-border flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Piutang (Uang di Teman)</span>
            <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
              <PrivacyValue amount={totalPiutang} />
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">Uang yang akan masuk ke dompet Anda saat dilunasi</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <HandCoins size={24} />
          </div>
        </div>

        {/* Utang Saya */}
        <div className="p-5 rounded-2xl bg-canvas-elevated border border-canvas-border flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Utang Saya</span>
            <div className="text-2xl font-bold font-mono text-rose-400 mt-1">
              <PrivacyValue amount={totalUtang} />
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">Kewajiban pembayaran ke pihak lain</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <HandCoins size={24} />
          </div>
        </div>
      </div>

      {/* Controls & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Type Tabs */}
        <div className="flex bg-canvas-elevated rounded-xl p-1 border border-canvas-border gap-1">
          <button
            onClick={() => setActiveTypeTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTypeTab === 'all' ? 'bg-brand text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Semua Catatan
          </button>
          <button
            onClick={() => setActiveTypeTab('loan')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTypeTab === 'loan' ? 'bg-emerald-500 text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Piutang / Talangan
          </button>
          <button
            onClick={() => setActiveTypeTab('debt')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTypeTab === 'debt' ? 'bg-rose-500 text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Utang Saya
          </button>
        </div>

        <button
          onClick={() => {
            if (wallets.length > 0) setSourceWalletId(wallets[0].id);
            setAddOpen(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-brand hover:bg-brand-dark text-white rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          <Plus size={15} />
          <span>Tambah Utang / Talangan</span>
        </button>
      </div>

      {/* List Grid */}
      {filteredList.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-canvas-elevated border border-canvas-border space-y-2">
          <CheckCircle size={32} className="text-emerald-400 mx-auto" />
          <h3 className="text-sm font-bold text-gray-200">Tidak ada catatan aktif</h3>
          <p className="text-xs text-gray-500">Semua utang & piutang telah diselesaikan dengan rapi.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredList.map((d) => {
            const isSettled = d.status === 'settled';
            const remaining = Math.max(0, d.amount - d.paidAmount);

            return (
              <div
                key={d.id}
                className={`p-4 rounded-2xl border space-y-3 transition-all ${
                  isSettled
                    ? 'bg-canvas/40 border-canvas-border/40 opacity-70'
                    : 'bg-canvas-elevated border-canvas-border hover:border-brand/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase font-bold ${
                        d.type === 'loan'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {d.type === 'loan' ? 'Piutang (Uang di Teman)' : 'Utang Saya'}
                    </span>
                    {isSettled && (
                      <span className="text-[10px] text-emerald-400 font-bold px-1.5 py-0.2 rounded bg-emerald-500/10">
                        ✓ Lunas
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      if (window.confirm(`Hapus catatan "${d.personName}"?`)) deleteDebtLoan(d.id);
                    }}
                    className="p-1 text-gray-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-100">{d.personName}</h3>
                  {d.notes && <p className="text-xs text-gray-400 mt-0.5">{d.notes}</p>}
                </div>

                <div className="p-3 bg-canvas rounded-xl border border-canvas-border/60 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-gray-400">Total Nominal:</span>
                    <div className="text-xs font-mono font-semibold text-gray-300">
                      <PrivacyValue amount={d.amount} />
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400">Telah Dibayar:</span>
                    <div className="text-xs font-mono font-semibold text-emerald-400">
                      <PrivacyValue amount={d.paidAmount} />
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400">Sisa Belum Lunas:</span>
                    <div className="text-sm font-mono font-bold text-gray-100">
                      <PrivacyValue amount={remaining} />
                    </div>
                  </div>
                </div>

                {!isSettled && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-gray-400 font-mono">
                      {d.dueDate ? `Jatuh Tempo: ${d.dueDate}` : 'Tanpa batas waktu'}
                    </span>
                    <button
                      onClick={() => {
                        setSelectedDebtId(d.id);
                        setSettleAmountInput(String(remaining));
                        if (wallets.length > 0) setSettleWalletId(wallets[0].id);
                        setSettleOpen(true);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                    >
                      <UserCheck size={14} />
                      <span>Catat Pembayaran / Pelunasan</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Add Debt/Loan */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <HandCoins size={16} className="text-brand" />
                Catat Utang / Talangan Teman
              </h3>
              <button onClick={() => setAddOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-3">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 p-1 bg-canvas rounded-xl border border-canvas-border gap-1">
                <button
                  type="button"
                  onClick={() => setType('loan')}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                    type === 'loan' ? 'bg-emerald-500 text-white' : 'text-gray-400'
                  }`}
                >
                  Piutang (Talangan Teman)
                </button>
                <button
                  type="button"
                  onClick={() => setType('debt')}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                    type === 'debt' ? 'bg-rose-500 text-white' : 'text-gray-400'
                  }`}
                >
                  Utang Saya ke Orang
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nama Orang / Pihak</label>
                <input
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="Contoh: Rian, Budi, Toko X..."
                  required
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nominal (Rp)</label>
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="150000"
                  required
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              {type === 'loan' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Potong dari Dompet Sumber Saat Ditalangi</label>
                  <select
                    value={sourceWalletId}
                    onChange={(e) => setSourceWalletId(e.target.value)}
                    className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} (Saldo: Rp {w.balance.toLocaleString('id-ID')})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Target Tanggal Pelunasan (Opsional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Catatan Tambahan</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Talangan makan siang di resto"
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-100 focus:outline-none focus:border-brand"
                />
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
                  Simpan Catatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Settle Debt/Loan */}
      {settleOpen && selectedDebt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-canvas-elevated border border-canvas-border rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <UserCheck size={16} className="text-emerald-400" />
                Catat Pembayaran ({selectedDebt.personName})
              </h3>
              <button onClick={() => setSettleOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSettle} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  {selectedDebt.type === 'loan' ? 'Masuk ke Dompet Penerima' : 'Bayar dari Dompet'}
                </label>
                <select
                  value={settleWalletId}
                  onChange={(e) => setSettleWalletId(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} (Saldo: Rp {w.balance.toLocaleString('id-ID')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Nominal yang Dibayar / Dilunasi (Rp)</label>
                <input
                  type="text"
                  value={settleAmountInput}
                  onChange={(e) => setSettleAmountInput(e.target.value)}
                  placeholder="Rp..."
                  required
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSettleOpen(false)}
                  className="px-4 py-2 rounded-xl bg-canvas-surface text-gray-300 text-xs font-semibold hover:bg-canvas-border"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm"
                >
                  Simpan Pelunasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
