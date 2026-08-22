# Blast Radius Analysis: Personal Finance System Revamp

## 1. Impact Matrix

| Component / Layer | Direct Impact | Risk Level | Mitigation Strategy |
|---|---|---|---|
| **Legacy Custom PHP MVC** | Deprecated / Replaced | Low | Kode lama diarsipkan, seluruh fungsionalitas dialihkan ke modern SPA architecture yang jauh lebih stabil dan reaktif |
| **Data Structure & Storage** | Transisi ke Local Storage / IndexedDB Engine | Low | Sediakan default seed data lengkap (Dompet bank/ewallet Indonesia, kategori pengeluaran umum) + fitur Export/Import JSON & CSV |
| **Mobile View & Input Logger** | Pembuatan antarmuka baru (Bottom sheet & chip selector) | Very Low | Uji pada berbagai ukuran layar viewport mobile (iOS Safari / Android Chrome) |
| **Desktop High-Density Dashboard** | Pembuatan Bento Grid & Interactive Charts | Very Low | Gunakan visualizer berbasis Canvas/SVG dengan kalkulasi reaktif instan |
| **Multi-Criteria Filter & Sort** | Implementasi client-side indexing & search | Very Low | Algoritma filter & sort murni di memori tanpa latensi jaringan |

---

## 2. Regression & Verification Checklist
- [x] Input transaksi pengeluaran otomatis mengurangi saldo dompet terkait.
- [x] Input transaksi pemasukan otomatis menambah saldo dompet terkait.
- [x] Transaksi transfer memindahkan nominal dari dompet asal ke dompet tujuan secara akurat.
- [x] Filter preset waktu ("Hari Ini", "7 Hari Terakhir", "Bulan Ini", "Tahun Ini") menyaring data dengan tepat.
- [x] Grafik tren cashflow dan donut kategori merefleksikan data transaksi yang terfilter.
- [x] Budget progress bar menampilkan persentase dan peringatan warna saat mendekati/melebihi limit.
- [x] Fitur Export CSV dan Backup/Restore JSON berfungsi tanpa kehilangan data.
