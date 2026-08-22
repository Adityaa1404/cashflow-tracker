# System Architecture Document (ARCHITECTURE.md): Personal Finance & High-Density Visual Engine

## 1. Architectural Blueprint & Component Overview

Sistem dirancang sebagai **Single-Page Application (SPA) / Progressive Web App (PWA)** dengan arsitektur modular berbasis komponen, reaktif, dan berorientasi pada kecepatan eksekusi.

```mermaid
graph TD
    User([User (Mobile / Desktop)]) --> UI[Presentation Layer (React + Tailwind CSS)]
    
    subgraph Presentation Layer
        UI --> MobileView[Mobile View (Bottom Sheet, FAB, Quick Chips, Inline Math)]
        UI --> DesktopView[Desktop View (Bento Grid, Analytics, Ledger, Safe-to-Spend)]
        UI --> DesignTokens[Design System Tokens (Dark Slate, Emerald, Rose, Mono)]
        UI --> PrivacyEngine[Privacy Mode (Hide Balance 👁️)]
    end
    
    subgraph State & Business Logic Layer
        MobileView & DesktopView --> Context[FinanceStateContext]
        Context --> TxManager[Transaction Engine (Income, Expense, Transfer, Admin Fee)]
        Context --> WalletManager[Wallet Engine (Liquid vs Locked, Balance Reconciliation)]
        Context --> BudgetManager[Budget & Daily Safe-to-Spend Evaluator]
        Context --> GoalManager[Savings Goals Progress Engine]
        Context --> DebtManager[Debt & Loan Tracker]
        Context --> RecurringManager[Recurring Bills & Subscriptions]
        Context --> FilterEngine[Multi-Criteria Filter & Sort Engine]
    end
    
    subgraph Data & Storage Layer
        Context --> LocalEngine[Local Storage / IndexedDB Storage Adapter]
        LocalEngine --> Exporter[CSV / JSON Export & Backup System]
    end
```

---

## 2. Technical Stack Decisions & Rationale

| Layer | Chosen Technology | Rationale & Alternatives Considered |
|---|---|---|
| **Runtime & Build** | **Vite + React 18+ (TypeScript)** | Memungkinkan reload instan, type safety penuh, ekosistem visualisasi yang kaya. Jauh lebih responsif dan bebas bug dibanding template PHP heredoc kaku lama. |
| **Styling & UI** | **Tailwind CSS + shadcn/ui patterns** | Utility-first, zero runtime CSS overhead, mendukung responsive mobile-first dan desktop bento-grid. |
| **Design System** | **UI-UX Pro Max Tokens** | Dark Slate Canvas (`#0B0F19`), Surface `#111827`, Emerald Green (`#10B981`), Crimson Rose (`#F43F5E`), Electric Indigo (`#6366F1`), Vivid Amber (`#F59E0B`), JetBrains Mono for numbers. |
| **Charts & Data Viz** | **Canvas / Chart.js / SVG Visualizers** | Menghasilkan grafik halus dengan gradien fill, area chart, donut breakdown interaktif, dan performa tinggi di mobile maupun desktop. |
| **Storage & Persistence** | **Browser Storage Engine + JSON/CSV Adapter** | Cepat, mandiri, tidak memerlukan konfigurasi server database rumit untuk pemakaian personal, serta portabel. |

---

## 3. Data Models & Entity Contracts

```typescript
// Core Data Contracts

export type TransactionType = 'income' | 'expense' | 'transfer' | 'adjustment';

export interface Wallet {
  id: string;
  name: string;
  type: 'bank' | 'ewallet' | 'cash' | 'credit' | 'savings' | 'investment';
  categoryGroup: 'liquid' | 'locked'; // Liquid = siap pakai harian, Locked = tabungan/investasi
  balance: number;
  currency: string; // 'IDR'
  color: string;
  icon: string;
  accountNumber?: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  subcategories?: string[];
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  adminFee?: number; // Khusus transfer antar bank / e-wallet
  description: string;
  category: string;
  subcategory?: string;
  walletId: string;
  toWalletId?: string; // Khusus tipe transfer
  date: string; // YYYY-MM-DDTHH:mm:ss
  notes?: string;
  tags?: string[];
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  monthlyLimit: number;
  period: string; // 'YYYY-MM'
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  color: string;
  icon: string;
}

export interface DebtLoan {
  id: string;
  personName: string;
  type: 'debt' | 'loan'; // debt = utang saya, loan = piutang (talangan saya ke teman)
  amount: number;
  paidAmount: number;
  dueDate?: string;
  notes?: string;
  status: 'active' | 'settled';
  createdAt: string;
}

export interface RecurringBill {
  id: string;
  name: string;
  amount: number;
  dueDay: number; // Tanggal jatuh tempo (1-31)
  category: string;
  walletId: string;
  icon: string;
  isPaidThisMonth: boolean;
  lastPaidPeriod?: string; // 'YYYY-MM'
}

export interface QuickRepeatTemplate {
  id: string;
  label: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: string;
  walletId: string;
  icon: string;
}
```

---

## 4. Mobile & Desktop Interaction Patterns

### A. Mobile-First Quick Transaction Flow (HP)
1. **Trigger**: Tekan FAB (+) di bilah bawah atau tombol quick log.
2. **Sheet Open**: Form bottom-sheet terbuka dengan animasi smooth.
3. **Quick Repeat Row**: Di bagian atas form, muncul chip transaksi favorit (misal: "Kopi 25k", "Bensin 50k", "Makan 30k") yang jika di-tap langsung mengisikan seluruh data.
4. **Inline Math Input**: Input nominal mendukung pengetikan langsung operasi matematika (`25000+5000` = `30000`).
5. **Pill Selectors**:
   * Tipe Transaksi: `[ 🔴 Pengeluaran | 🟢 Pemasukan | 🔵 Transfer ]`.
   * Dompet: Horizontal scrollable pills dengan icon & sisa saldo.
   * Kategori: Pill badges warna-warni yang reaktif sesuai tipe transaksi.
6. **Submit**: 1-tap Simpan -> Muncul Toast Notifikasi "Transaksi Disimpan [Undo]" selama 5 detik -> Saldo dan grafik langsung ter-update seketika.

### B. High-Density Bento Grid Analytics (Desktop)
1. **Top Row KPI Strip**: Total Net Worth, Liquid Funds (Siap Pakai), Dana Terkunci/Investasi, Monthly Inflow, Monthly Outflow, Net Cashflow, dan Daily Safe-to-Spend meter.
2. **Main Grid (2/3 Width)**:
   * Smooth Cashflow Area Chart (Inflow vs Outflow harian/mingguan).
   * Filterable Transaction Ledger dengan search & multi-sort.
3. **Side Grid (1/3 Width)**:
   * Category Expense Donut Chart dengan hover tooltip & breakdown %.
   * Budget Health Progress Bars (Warna dinamis: Hijau < 70%, Kuning 70-90%, Merah > 90%).
   * Savings Goals, Debt/Loan Summary, & Recurring Bills.
4. **Privacy Toggle (👁️)**: 1-klik menyembunyikan/menyamarkan seluruh nominal angka.
