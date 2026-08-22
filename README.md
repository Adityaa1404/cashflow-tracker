# Cashflow Tracker PRO (Personal Finance v2.0)

Aplikasi pencatatan keuangan pribadi modern (**Personal Finance Daily Driver**) dengan arsitektur **Mobile-First Quick Logging** dan **High-Density Desktop Bento Grid Dashboard**.

---

## ✨ Fitur Unggulan

### 1. 📱 Mobile-First Daily Logging (HP)
* **1-Tap Quick Add**: Floating Action Button (FAB +) dan modal bottom sheet.
* **Smart Quick-Repeat Chips**: 1 tap untuk mencatat transaksi favorit (*Kopi 25k, Bensin 50k, Makan 35k, Parkir 5k*).
* **Inline Math Input**: Mendukung kalkulasi langsung pada form nominal (misal: `25000+5000` = `30000`).
* **Pills Selector Berelasi**: Otomatis memfilter kategori dan dompet berdasarkan tipe transaksi.
* **Instant Undo (Toast 5 Detik)**: Batalkan transaksi instan jika salah ketik.

### 2. 📊 High-Density Desktop Bento Dashboard (Laptop Review)
* **KPI Strip**: Net Worth, Liquid Funds (Siap Pakai), Dana Terkunci/Investasi, Pemasukan, Pengeluaran, Net Cashflow, dan Daily Safe-to-Spend.
* **Interactive Cashflow Area Chart**: Grafik tren arus kas harian kurva Bézier halus dengan tooltip interaktif.
* **Category Donut Chart**: Distribusi pengeluaran per kategori dengan persentase real-time.
* **Budget Health Meters**: Bar & ring visual batas anggaran per kategori.
* **Mode Privasi (👁️ Toggle)**: Menyamarkan seluruh angka saldo menjadi `••••••••` di tempat umum.

### 3. 💼 Real-Life Cashflow Operations
* **Dompet Likuid vs Terkunci/Investasi**: Pemisahan dana belanja harian dengan tabungan masa depan.
* **Sesuaikan Saldo (Reconciliation)**: Koreksi saldo fisik dompet kas dengan 1 klik.
* **Transfer dengan Biaya Admin Otomatis**.
* **Utang / Piutang (Talangan Teman)**: Catatan talangan makan bareng teman dengan status pelunasan bertahap.
* **Tagihan Rutin & Langganan**: Checklist tagihan bulanan (WiFi, Spotify, Listrik, BPJS).
* **Ekspor & Cadangan Data**: Ekspor ke CSV / Excel dan Backup/Restore JSON 1-klik.

---

## 🛠️ Tech Stack

* **Framework**: React 18+ (TypeScript), Vite
* **Styling**: Tailwind CSS, shadcn/ui design patterns
* **Icons**: Lucide Icons
* **Data Engine**: Web LocalStorage / IndexedDB (Client-Side Reactive State Engine)

---

## 🚀 Menjalankan Aplikasi

```bash
# 1. Install dependensi
npm install

# 2. Jalankan development server
npm run dev

# 3. Build untuk produksi (siap deploy ke Vercel / Netlify / Hosting)
npm run build
```