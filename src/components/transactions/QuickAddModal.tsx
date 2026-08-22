import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { TransactionType } from '../../types';
import { evaluateMathInput, getCurrentDateTimeInputString } from '../../utils/formatters';
import { Icon } from '../ui/Icon';
import { X, Sparkles, Plus, Calculator, ArrowRightLeft, Calendar, Tag } from 'lucide-react';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: TransactionType;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  initialType = 'expense',
}) => {
  const { wallets, categories, quickTemplates, addTransaction, transactions } = useFinance();

  const [type, setType] = useState<TransactionType>(initialType);
  const [rawAmount, setRawAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedWalletId, setSelectedWalletId] = useState<string>('');
  const [toWalletId, setToWalletId] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [dateTime, setDateTime] = useState<string>(getCurrentDateTimeInputString());
  const [adminFee, setAdminFee] = useState<string>('');
  const [hasAdminFee, setHasAdminFee] = useState<boolean>(false);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Set default wallet and category
  useEffect(() => {
    if (wallets.length > 0 && !selectedWalletId) {
      const defaultW = wallets.find((w) => w.categoryGroup === 'liquid') || wallets[0];
      setSelectedWalletId(defaultW.id);
      if (wallets.length > 1) {
        const secondW = wallets.find((w) => w.id !== defaultW.id);
        if (secondW) setToWalletId(secondW.id);
      }
    }
  }, [wallets, selectedWalletId]);

  useEffect(() => {
    const availableCats = categories.filter((c) => c.type === (type === 'income' ? 'income' : 'expense'));
    if (availableCats.length > 0) {
      setSelectedCategory(availableCats[0].name);
      setSelectedSubcategory(availableCats[0].subcategories?.[0] || '');
    }
  }, [type, categories]);

  // Reset or initialize on open
  useEffect(() => {
    if (isOpen) {
      setType(initialType);
      setRawAmount('');
      setDescription('');
      setDateTime(getCurrentDateTimeInputString());
      setHasAdminFee(false);
      setAdminFee('');
      setShowAdvanced(false);
    }
  }, [isOpen, initialType]);

  if (!isOpen) return null;

  // Active Category details
  const activeCategoryObj = categories.find((c) => c.name === selectedCategory);
  const filteredCategories = categories.filter((c) => c.type === (type === 'income' ? 'income' : 'expense'));

  // Recent descriptions for predictive chips
  const recentDescriptions = Array.from(
    new Set(
      transactions
        .filter((t) => t.type === type && t.description)
        .slice(0, 15)
        .map((t) => t.description)
    )
  ).slice(0, 4);

  // Evaluate math input
  const evaluatedAmount = evaluateMathInput(rawAmount);

  // Quick Amount Addition
  const handleAddQuickAmount = (val: number) => {
    const current = evaluatedAmount || 0;
    setRawAmount(String(current + val));
  };

  // Quick Template Click
  const handleApplyTemplate = (tmpl: any) => {
    setType(tmpl.type);
    setRawAmount(String(tmpl.amount));
    setDescription(tmpl.description);
    if (tmpl.category) setSelectedCategory(tmpl.category);
    if (tmpl.walletId) setSelectedWalletId(tmpl.walletId);
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = evaluatedAmount;

    if (!finalAmount || finalAmount <= 0) {
      alert('Masukkan nominal uang yang valid!');
      return;
    }

    if (!description.trim() && type !== 'transfer') {
      alert('Masukkan deskripsi transaksi!');
      return;
    }

    const fee = hasAdminFee && adminFee ? evaluateMathInput(adminFee) || 0 : 0;

    addTransaction({
      type,
      amount: finalAmount,
      adminFee: type === 'transfer' ? fee : undefined,
      description: description.trim() || (type === 'transfer' ? 'Transfer Antar Dompet' : 'Transaksi'),
      category: type === 'transfer' ? 'Transfer Antar Dompet' : selectedCategory,
      subcategory: selectedSubcategory || undefined,
      walletId: selectedWalletId,
      toWalletId: type === 'transfer' ? toWalletId : undefined,
      date: new Date(dateTime).toISOString(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Background Click dismiss */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal / Bottom Sheet Container */}
      <div className="relative w-full sm:max-w-lg bg-canvas-elevated border-t sm:border border-canvas-border rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 sm:p-6 z-10 max-h-[92vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
        
        {/* Header with drag pill on mobile */}
        <div className="flex flex-col items-center sm:items-stretch mb-3">
          <div className="w-12 h-1.5 bg-canvas-border rounded-full mb-3 sm:hidden" />
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-brand/10 text-brand">
                <Sparkles size={18} />
              </span>
              <h2 className="text-base font-bold text-gray-100">Catat Transaksi</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-canvas-surface text-gray-400 hover:text-gray-200 rounded-xl transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
          
          {/* 1. Quick Repeat Chips (1-tap fill) */}
          {quickTemplates.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1.5 font-medium">
                <span>⚡ Cepat (1-Tap):</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {quickTemplates.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tmpl)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-canvas-surface hover:bg-canvas-border border border-canvas-border text-xs font-semibold text-gray-300 whitespace-nowrap active:scale-95 transition-all"
                  >
                    <Icon name={tmpl.icon || 'Sparkles'} size={14} className="text-brand" />
                    <span>{tmpl.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. Transaction Type Segmented Toggle */}
          <div className="grid grid-cols-3 p-1 bg-canvas-surface rounded-2xl border border-canvas-border gap-1">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                type === 'expense'
                  ? 'bg-rose-500 text-white shadow-glow-expense'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-white/80" />
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                type === 'income'
                  ? 'bg-emerald-500 text-white shadow-glow-income'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-white/80" />
              Pemasukan
            </button>
            <button
              type="button"
              onClick={() => setType('transfer')}
              className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                type === 'transfer'
                  ? 'bg-indigo-500 text-white shadow-glow-brand'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <ArrowRightLeft size={13} />
              Transfer
            </button>
          </div>

          {/* 3. Large Formatted Nominal Input */}
          <div className="p-4 bg-canvas rounded-2xl border border-canvas-border/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span className="font-semibold">Nominal Transaksi (Rp)</span>
              {rawAmount && evaluatedAmount !== null && (
                <span className="text-emerald-400 font-mono text-xs flex items-center gap-1">
                  <Calculator size={13} />
                  = Rp {evaluatedAmount.toLocaleString('id-ID')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-gray-500 font-mono">Rp</span>
              <input
                type="text"
                inputMode="text"
                autoFocus
                value={rawAmount}
                onChange={(e) => setRawAmount(e.target.value)}
                placeholder="0 (misal: 25000+5000)"
                className="w-full bg-transparent text-2xl sm:text-3xl font-bold text-gray-100 font-mono focus:outline-none placeholder:text-gray-600"
              />
            </div>

            {/* Quick Amount Chips */}
            <div className="flex items-center gap-1.5 pt-1 overflow-x-auto no-scrollbar">
              {[10000, 20000, 50000, 100000, 500000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddQuickAmount(val)}
                  className="px-2.5 py-1 rounded-lg bg-canvas-elevated hover:bg-canvas-surface border border-canvas-border text-[11px] font-mono text-gray-300 font-semibold whitespace-nowrap active:scale-95 transition-all"
                >
                  +{val >= 1000000 ? `${val / 1000000}jt` : `${val / 1000}rb`}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Description Input with Predictive Chips */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-400">Deskripsi / Keterangan</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={type === 'transfer' ? 'Catatan transfer...' : 'Contoh: Nasi Goreng, Bensin, Gaji...'}
              className="w-full px-4 py-2.5 bg-canvas rounded-xl border border-canvas-border text-sm text-gray-100 placeholder:text-gray-500 focus:outline-none focus:border-brand transition-colors"
            />
            {recentDescriptions.length > 0 && !description && (
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar">
                {recentDescriptions.map((desc) => (
                  <button
                    key={desc}
                    type="button"
                    onClick={() => setDescription(desc)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-canvas-surface hover:bg-canvas-border text-gray-400 hover:text-gray-200 truncate max-w-[140px]"
                  >
                    {desc}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 5. Relational Wallet / Account Selector */}
          {type === 'transfer' ? (
            <div className="grid grid-cols-2 gap-2">
              {/* Dari Dompet */}
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-gray-400">Dari Dompet Asal</label>
                <select
                  value={selectedWalletId}
                  onChange={(e) => setSelectedWalletId(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} (Rp {w.balance.toLocaleString('id-ID')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Ke Dompet */}
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-gray-400">Ke Dompet Tujuan</label>
                <select
                  value={toWalletId}
                  onChange={(e) => setToWalletId(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                >
                  {wallets
                    .filter((w) => w.id !== selectedWalletId)
                    .map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} (Rp {w.balance.toLocaleString('id-ID')})
                      </option>
                    ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-400">Pilih Dompet / Akun</label>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {wallets.map((w) => {
                  const isSelected = selectedWalletId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedWalletId(w.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap transition-all ${
                        isSelected
                          ? 'bg-brand/20 border-brand text-white shadow-sm'
                          : 'bg-canvas border-canvas-border text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <Icon name={w.icon} size={15} color={w.color} />
                      <span>{w.name}</span>
                      <span className="text-[10px] opacity-70 font-mono">
                        (Rp {(w.balance / 1000).toFixed(0)}k)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. Admin Fee Toggle (For Transfer only) */}
          {type === 'transfer' && (
            <div className="p-3 bg-canvas rounded-xl border border-canvas-border space-y-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-gray-300 font-medium">
                <input
                  type="checkbox"
                  checked={hasAdminFee}
                  onChange={(e) => setHasAdminFee(e.target.checked)}
                  className="rounded bg-canvas-surface border-canvas-border text-brand focus:ring-0"
                />
                <span>Termasuk Biaya Admin Transfer (misal: Rp 1.000 / Rp 2.500)</span>
              </label>

              {hasAdminFee && (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-gray-400 font-mono">Fee: Rp</span>
                  <input
                    type="text"
                    value={adminFee}
                    onChange={(e) => setAdminFee(e.target.value)}
                    placeholder="1000"
                    className="w-32 px-3 py-1 bg-canvas-surface rounded-lg border border-canvas-border text-xs font-mono text-gray-100 focus:outline-none focus:border-brand"
                  />
                  <div className="flex gap-1">
                    {[1000, 2500, 6500].map((feeVal) => (
                      <button
                        key={feeVal}
                        type="button"
                        onClick={() => setAdminFee(String(feeVal))}
                        className="px-2 py-0.5 rounded bg-canvas-elevated hover:bg-canvas-border text-[10px] text-gray-400"
                      >
                        {feeVal}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. Category Pill Selector (For Income & Expense) */}
          {type !== 'transfer' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-400">Kategori</label>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {filteredCategories.map((cat) => {
                  const isSelected = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.name);
                        setSelectedSubcategory(cat.subcategories?.[0] || '');
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                        isSelected
                          ? 'bg-white/10 border-white/30 text-white font-semibold shadow-sm'
                          : 'bg-canvas border-canvas-border text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <Icon name={cat.icon} size={14} color={cat.color} />
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Subcategories (if available) */}
              {activeCategoryObj?.subcategories && activeCategoryObj.subcategories.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar">
                  <span className="text-[10px] text-gray-500 shrink-0">Sub:</span>
                  {activeCategoryObj.subcategories.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setSelectedSubcategory(sub)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors ${
                        selectedSubcategory === sub
                          ? 'bg-brand/20 border-brand/50 text-brand-light font-semibold'
                          : 'bg-canvas-surface border-canvas-border text-gray-400 hover:text-gray-300'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 8. Date & Time Collapsible */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1 font-medium"
            >
              <Calendar size={13} />
              <span>{showAdvanced ? 'Tutup Waktu Transaksi' : 'Ubah Tanggal / Waktu Transaksi'}</span>
            </button>

            {showAdvanced && (
              <div className="mt-2 p-3 bg-canvas rounded-xl border border-canvas-border space-y-2">
                <label className="block text-[11px] font-semibold text-gray-400">Tanggal & Jam</label>
                <input
                  type="datetime-local"
                  value={dateTime}
                  onChange={(e) => setDateTime(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas-surface rounded-lg border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand"
                />
              </div>
            )}
          </div>

          {/* 9. Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className={`w-full py-3.5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-all ${
                type === 'expense'
                  ? 'bg-rose-500 hover:bg-rose-600 shadow-glow-expense'
                  : type === 'income'
                  ? 'bg-emerald-500 hover:bg-emerald-600 shadow-glow-income'
                  : 'bg-indigo-500 hover:bg-indigo-600 shadow-glow-brand'
              }`}
            >
              <Plus size={18} strokeWidth={2.5} />
              <span>Simpan Transaksi</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
