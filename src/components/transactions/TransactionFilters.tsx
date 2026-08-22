import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Search, Filter, ArrowUpDown, X } from 'lucide-react';
import { TimeRangeFilter, TransactionType } from '../../types';

export const TransactionFilters: React.FC = () => {
  const { filters, setFilters, wallets, categories } = useFinance();

  const timeRanges: { id: TimeRangeFilter; label: string }[] = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'this_week', label: 'Minggu Ini' },
    { id: 'this_month', label: 'Bulan Ini' },
    { id: 'last_month', label: 'Bulan Lalu' },
    { id: 'this_year', label: 'Tahun Ini' },
    { id: 'all', label: 'Semua' },
  ];

  const types: { id: TransactionType | 'all'; label: string }[] = [
    { id: 'all', label: 'Semua Tipe' },
    { id: 'expense', label: 'Pengeluaran' },
    { id: 'income', label: 'Pemasukan' },
    { id: 'transfer', label: 'Transfer' },
  ];

  const hasActiveFilters =
    filters.search ||
    filters.type !== 'all' ||
    filters.walletId !== 'all' ||
    filters.categoryId !== 'all';

  const clearAllFilters = () => {
    setFilters((prev) => ({
      ...prev,
      search: '',
      type: 'all',
      walletId: 'all',
      categoryId: 'all',
    }));
  };

  return (
    <div className="p-4 rounded-2xl bg-canvas-elevated border border-canvas-border space-y-3">
      {/* Top Row: Search & Sort */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            placeholder="Cari deskripsi, kategori, atau catatan..."
            className="w-full pl-10 pr-4 py-2 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-brand transition-colors"
          />
          {filters.search && (
            <button
              onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-canvas border border-canvas-border rounded-xl px-3 py-1.5 text-xs text-gray-300">
            <ArrowUpDown size={14} className="text-gray-500" />
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value as any }))}
              className="bg-transparent text-xs text-gray-200 focus:outline-none cursor-pointer"
            >
              <option value="date" className="bg-canvas-elevated text-gray-200">Tanggal</option>
              <option value="amount" className="bg-canvas-elevated text-gray-200">Nominal</option>
              <option value="description" className="bg-canvas-elevated text-gray-200">Deskripsi</option>
            </select>
          </div>

          <button
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc',
              }))
            }
            className="px-3 py-1.5 bg-canvas border border-canvas-border rounded-xl text-xs font-mono text-gray-300 hover:bg-canvas-surface transition-colors"
            title="Ubah Urutan"
          >
            {filters.sortOrder === 'desc' ? 'Terbesar/Terbaru' : 'Terkecil/Terlama'}
          </button>
        </div>
      </div>

      {/* Filter Selectors */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        {/* Time Preset */}
        <div>
          <select
            value={filters.timeRange}
            onChange={(e) => setFilters((prev) => ({ ...prev, timeRange: e.target.value as any }))}
            className="w-full px-3 py-1.5 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand cursor-pointer"
          >
            {timeRanges.map((tr) => (
              <option key={tr.id} value={tr.id} className="bg-canvas-elevated text-gray-200">
                {tr.label}
              </option>
            ))}
          </select>
        </div>

        {/* Type Filter */}
        <div>
          <select
            value={filters.type}
            onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value as any }))}
            className="w-full px-3 py-1.5 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand cursor-pointer"
          >
            {types.map((t) => (
              <option key={t.id} value={t.id} className="bg-canvas-elevated text-gray-200">
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {/* Wallet Filter */}
        <div>
          <select
            value={filters.walletId}
            onChange={(e) => setFilters((prev) => ({ ...prev, walletId: e.target.value }))}
            className="w-full px-3 py-1.5 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand cursor-pointer"
          >
            <option value="all" className="bg-canvas-elevated text-gray-200">Semua Dompet</option>
            {wallets.map((w) => (
              <option key={w.id} value={w.id} className="bg-canvas-elevated text-gray-200">
                {w.name}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <select
            value={filters.categoryId}
            onChange={(e) => setFilters((prev) => ({ ...prev, categoryId: e.target.value }))}
            className="w-full px-3 py-1.5 bg-canvas rounded-xl border border-canvas-border text-xs text-gray-200 focus:outline-none focus:border-brand cursor-pointer"
          >
            <option value="all" className="bg-canvas-elevated text-gray-200">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name} className="bg-canvas-elevated text-gray-200">
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Clear Filters indicator */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
          <span>Filter aktif diterapkan</span>
          <button
            onClick={clearAllFilters}
            className="text-brand hover:text-brand-light font-semibold"
          >
            Hapus Semua Filter
          </button>
        </div>
      )}
    </div>
  );
};
