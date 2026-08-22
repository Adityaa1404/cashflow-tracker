# Deployment & Online Database Guide (DEPLOYMENT_PLAN.md)

Panduan lengkap untuk menghubungkan **Database Cloud (Supabase PostgreSQL)** dan melakukan **Hosting Online (Vercel / Netlify)** agar aplikasi dapat diakses dan tersinkronisasi di seluruh perangkat (HP, Laptop, Tablet).

---

## 1. Setup Database Cloud (Supabase PostgreSQL) — *100% Gratis*

1. **Daftar / Login ke Supabase**:
   * Buka [supabase.com](https://supabase.com) dan buat akun gratis (bisa login dengan GitHub).
   * Klik **"New Project"**, beri nama (misal: `cashflow-tracker-db`), pilih lokasi server terdekat (contoh: *Singapore*), dan buat database password.
2. **Eksekusi SQL Schema**:
   * Buka menu **SQL Editor** di dashboard Supabase Anda.
   * Klik **"New Query"**.
   * Buka file [supabase_schema.sql](file:///c:/laragon/www/Cashflow%20Tracker/supabase_schema.sql) di project ini, salin seluruh kodenya, paste ke SQL Editor Supabase, lalu klik tombol **Run**.
   * Seluruh tabel (`wallets`, `transactions`, `categories`, `budgets`, `savings_goals`, `debts_loans`, `recurring_bills`, `quick_templates`) akan otomatis terbuat beserta realtime publication-nya.
3. **Dapatkan URL & API Key**:
   * Buka menu **Project Settings → API**.
   * Salin nilai **Project URL** (contoh: `https://xyz.supabase.co`) dan **Project API Keys (`anon` / `public`)**.
4. **Hubungkan ke Aplikasi**:
   * Buka aplikasi Cashflow Tracker di browser.
   * Klik tombol **"Database Cloud"** di navbar atas (atau ikon awan).
   * Masukkan **Supabase URL** dan **Anon Key**, lalu klik **Simpan & Hubungkan Database**.
   * Klik tombol **"Upload Lokal ke Cloud"** untuk mengunggah data awal Anda ke database online.

---

## 2. Deploy ke Cloud Hosting (Vercel) — *100% Gratis & Otomatis*

### Metode A: Deploy via GitHub (Paling Mudah)
1. Buat repository baru di akun GitHub Anda (misal: `cashflow-tracker`).
2. Push project ini ke GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit Cashflow Tracker PRO v2.0"
   git remote add origin https://github.com/username/cashflow-tracker.git
   git branch -M main
   git push -u origin main
   ```
3. Buka [vercel.com](https://vercel.com) dan login dengan akun GitHub Anda.
4. Klik **"Add New Project"** dan import repository `cashflow-tracker` Anda.
5. Pada bagian **Environment Variables** di Vercel, tambahkan (opsional jika ingin terhubung otomatis):
   * `VITE_SUPABASE_URL`: (URL Supabase Anda)
   * `VITE_SUPABASE_ANON_KEY`: (Anon Key Supabase Anda)
6. Klik **"Deploy"**.
7. Dalam 30 detik, Anda akan mendapatkan URL publik resmi dengan HTTPS (contoh: `https://cashflow-tracker.vercel.app`).

### Metode B: Deploy Langsung via Vercel CLI (Tanpa GitHub)
```bash
# Install Vercel CLI
npm install -g vercel

# Jalankan deploy
vercel
```

---

## 3. Cara Penggunaan Multi-Device Sehari-Hari

1. **Di Smartphone (HP)**:
   * Buka link Vercel Anda di Chrome/Safari HP (misal: `https://cashflow-tracker.vercel.app`).
   * Tekan menu browser → pilih **"Add to Home Screen" / "Tambahkan ke Layar Utama"**.
   * Aplikasi akan terpasang di HP seperti aplikasi native. Setiap Anda mencatat transaksi di luar rumah, data otomatis terunggah ke database cloud.
2. **Di Laptop / PC Kantor**:
   * Buka link Vercel Anda di browser laptop.
   * Seluruh transaksi yang Anda catat dari HP otomatis sinkron dan muncul di layar Bento Dashboard Anda!
