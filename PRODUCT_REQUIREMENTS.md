# Product Requirements Document (PRD): Personal Finance Management System & High-Density Visual Dashboard

## 1. Executive Summary & Objective
- **Problem Statement**: Aplikasi Cashflow Tracker lama memiliki arsitektur over-engineered berbasis custom mini-framework PHP dengan view engine rusak, modul SaaS/Multi-tenant yang tidak dibutuhkan, dan alur pencatatan kaku yang tidak optimal untuk penggunaan cepat di perangkat mobile (HP).
- **Target User**: Single User (Pribadi/Personal Finance - Daily Driver).
- **Proposed Solution**: 
  1. **Mobile-First Zero-Friction Input**: Antarmuka mobile super cepat untuk pencatatan harian di HP. Pengguna hanya perlu mengetik **Nominal Uang** dan **Deskripsi/Catatan**, sedangkan field lainnya (Tipe, Dompet, Kategori, Subkategori, Tanggal/Waktu) dipilih melalui tombol chip/pill yang saling terelasi dinamis.
  2. **Smart Repeat & Inline Math**: Quick repeat chip untuk transaksi favorit, autocomplete saran deskripsi, dan kalkulator inline pada input nominal (misal: `25000+5000`).
  3. **Real-Life Financial Operations**:
     - Mode Transfer dengan opsi Biaya Admin Otomatis.
     - Penyesuaian Saldo Cepat (Balance Reconciliation) untuk mengoreksi selisih kas fisik tanpa ribet.
     - Manajemen Utang / Piutang & Talangan Teman (Debt & Loan tracker).
     - Tagihan Rutin & Langganan Bulanan (Recurring Subscriptions reminder).
  4. **High-Density Visual Dashboard**: Dashboard analitik bento-grid di desktop/laptop untuk mengevaluasi kesehatan finansial, tren cashflow, distribusi pengeluaran, progress budget, Daily Safe-to-Spend, dan pertumbuhan total kekayaan (Net Worth).
  5. **Privacy & Security**: Mode Privasi (Toggle Sembunyikan Saldo `Rp ••••••••`), auto local backup, export CSV, dan import/restore data JSON.
- **Success Metrics**: 
  - Waktu pencatatan transaksi harian di HP < 3-5 detik (1 detik dengan Quick Repeat chip).
  - Tampilan visual dashboard memuat KPI, chart tren, dan rincian donat tanpa lag.
  - Bebas dari dependensi multi-tenant atau billing SaaS.

---

## 2. User Stories & Acceptance Criteria

### User Story 1: Pencatatan Transaksi Harian Super Cepat (Mobile-First)
- **As a** Pengguna aktif harian di HP,
- **I want to** mencatat pengeluaran/pemasukan dengan sesedikit mungkin pengetikan (hanya nominal & deskripsi) atau mengulang transaksi favorit dengan 1 tap,
- **So that** saya dapat mendokumentasikan setiap transaksi seketika tanpa merasa terbebani.

#### Acceptance Criteria:
- **Given**: Pengguna membuka aplikasi di smartphone.
- **When**: Pengguna menekan tombol Floating Action Button (+) atau Quick Bar.
- **Then**: 
  1. Modal input (Bottom Sheet) muncul dengan animasi smooth.
  2. Bagian atas modal menampilkan **Smart Quick-Repeat Chips** dari transaksi sering/terakhir (misal: "Kopi 25k", "Bensin 50k", "Makan Siang 30k") yang jika di-tap langsung mengisi seluruh field otomatis.
  3. Input nominal mendukung operasi matematika dasar (misal `20000+15000` otomatis terhitung menjadi `35000`).
  4. Pilihan tipe transaksi (`Pengeluaran`, `Pemasukan`, `Transfer`) langsung memfilter daftar kategori dan dompet yang relevan.
  5. Pengguna hanya perlu mengetik nominal dan deskripsi, memilih kategori & dompet dengan 1 tap, lalu menekan simpan.
  6. Setelah simpan, muncul toast notifikasi dengan opsi **"Batalkan (Undo)"** selama 5 detik jika terjadi salah ketik.
  7. Saldo dompet dan grafik dashboard langsung ter-update secara reaktif.

### User Story 2: Fitur Operasional Nyata (Admin Fee, Reconciliation, Utang/Piutang, Tagihan Rutin)
- **As a** Pengguna yang sering transfer antar bank, menalangi teman, dan memiliki tagihan bulanan,
- **I want to** mencatat biaya admin transfer, menyesuaikan selisih saldo riil dengan mudah, serta memantau piutang/utang dan tagihan rutin,
- **So that** pencatatan keuangan mencerminkan kondisi riil di lapangan.

#### Acceptance Criteria:
- **Given**: Pengguna ingin melakukan transfer saldo atau memeriksa dompet.
- **When**:
  - Pada transaksi transfer: Pengguna mencentang opsi "Biaya Admin" dan memasukkan nominal fee (misal Rp 1.000). Saldo dompet asal berkurang `(Nominal + Fee)`, saldo dompet tujuan bertambah `(Nominal)`.
  - Pada kartu dompet: Pengguna memilih opsi "Sesuaikan Saldo" -> memasukkan saldo fisik riil -> sistem membuat mutasi "Penyesuaian Saldo" otomatis.
  - Pada menu Utang & Piutang: Pengguna dapat mencatat talangan teman, dan menandai "Lunas" saat uang diterima kembali.
  - Pada Tagihan Rutin: Pengguna melihat checklist langganan/tagihan bulan ini dan menandainya sebagai "Sudah Dibayar".

### User Story 3: Analisis Performa Keuangan & High-Density Visual Review (Desktop)
- **As a** Pengguna yang ingin meninjau kondisi keuangan mingguan/bulanan di Laptop,
- **I want to** melihat visualisasi data yang padat, informatif, dan interaktif (Bento-Grid Dashboard),
- **So that** saya memiliki gambaran jelas tentang cashflow, safe-to-spend harian, dan kesehatan anggaran.

#### Acceptance Criteria:
- **Given**: Pengguna membuka dashboard di layar desktop.
- **When**: Dashboard dimuat.
- **Then**:
  1. Header menampilkan KPI Strip: Total Net Worth, Liquid Funds (Siap Pakai), Dana Terkunci/Investasi, Pemasukan Bulan Ini, Pengeluaran Bulan Ini, Net Cashflow, dan Daily Safe-to-Spend (Batas aman belanja harian).
  2. Toggle Privacy (👁️) dapat menyamarkan seluruh angka saldo menjadi tanda titik saat di tempat umum.
  3. Area Chart menampilkan tren arus kas (Pemasukan vs Pengeluaran) per hari/minggu dengan gradien halus.
  4. Donut Chart menampilkan distribusi pengeluaran per kategori beserta persentasenya.
  5. Budget Health bar menampilkan status sisa budget per kategori dengan indikator visual (Hijau < 70%, Kuning 70-90%, Merah > 90%).

### User Story 4: Eksplorasi Data, Filter/Sorting, dan Keamanan Data
- **As a** Pengguna yang mencari riwayat transaksi tertentu,
- **I want to** memfilter data berdasarkan rentang waktu, dompet, kategori, mengurutkannya, serta mengekspor/mencadangkan data,
- **So that** data saya aman dan mudah dianalisis lebih lanjut.

#### Acceptance Criteria:
- **Given**: Daftar transaksi pada halaman Riwayat/Ledger.
- **When**: Pengguna memilih preset waktu "Bulan Ini", memilih dompet "BCA", dan mengurutkan "Nominal Terbesar".
- **Then**:
  1. Tabel/list transaksi langsung memfilter dan mengurutkan data secara instan tanpa reload halaman.
  2. Pengguna dapat mengekspor hasil filter tersebut ke file CSV/Excel atau melakukan backup/restore file JSON 1-klik.

---

## 3. Scope Boundaries

### In Scope:
1. **Core Financial Engine**: Transaksi (Income, Expense, Transfer dengan Admin Fee), Dompet/Akun (Likuid vs Investasi/Terkunci), Kategori Berjenjang, Budgeting, Savings Goals, Debt & Loan Tracker, Recurring Bills.
2. **Mobile-First UX**: Responsive mobile layout, bottom navigation, quick-add bottom sheet, smart quick-repeat chips, inline calculator pad, undo action, relational chip selectors.
3. **High-Density Desktop Dashboard**: Multi-widget bento grid, interactive charts (Chart.js / SVG Canvas), KPI stats strip, Daily Safe-to-Spend meter, Privacy Mode toggle.
4. **Data Persistence & Safety**: Penyimpanan data lokal browser (LocalStorage / IndexedDB) + Full Data Export/Import (JSON & CSV) + Balance Reconciliation.
5. **Dark Mode & Design System**: Sleek Dark Slate Palette (`#0B0F19`), Emerald Green (`#10B981`), Crimson Rose (`#F43F5E`), JetBrains Mono for numbers.

### Out of Scope:
1. Skema SaaS Multi-Tenant & Subscription Plans.
2. Integrasi Payment Gateway (Midtrans, Xendit, Stripe).
3. Email notification queue & multi-user role management.

---

## 4. Priority & Dependency Matrix

| Priority | Feature / Module | Dependency |
|---|---|---|
| **P0 (Critical)** | Core Data Model & State Engine (Tx, Wallets, Categories, Debts, Bills) | None |
| **P0 (Critical)** | Mobile Quick-Add Modal (Smart Repeat Chips, Inline Math, Relational Selectors) | Core Engine |
| **P0 (Critical)** | High-Density Bento Grid Dashboard (KPIs, Cashflow Chart, Donut, Safe-to-Spend) | Core Engine, Quick-Add |
| **P1 (High)** | Multi-Wallet Transfer with Admin Fee & Balance Reconciliation | Core Engine |
| **P1 (High)** | Debt & Loan Tracker + Recurring Bills Checklist | Core Engine |
| **P1 (High)** | Smart Filter (Presets, Wallet, Category) & Multi-column Sorting | Core Engine |
| **P2 (Medium)** | CSV Export & Backup/Restore JSON Utility + Privacy Toggle (👁️) | Core Engine |
