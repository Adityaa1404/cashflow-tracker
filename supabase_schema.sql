-- ==============================================================================
-- CASHFLOW TRACKER PRO - SUPABASE DATABASE SCHEMA
-- Jalankan script SQL ini di Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Wallets Table
CREATE TABLE IF NOT EXISTS public.wallets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    category_group TEXT NOT NULL DEFAULT 'liquid',
    balance NUMERIC NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'IDR',
    color TEXT NOT NULL DEFAULT '#3B82F6',
    icon TEXT NOT NULL DEFAULT 'Wallet',
    account_number TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'Tag',
    color TEXT NOT NULL DEFAULT '#94A3B8',
    subcategories JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    admin_fee NUMERIC DEFAULT 0,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    subcategory TEXT,
    wallet_id TEXT NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
    to_wallet_id TEXT REFERENCES public.wallets(id) ON DELETE SET NULL,
    date TIMESTAMPTZ NOT NULL,
    notes TEXT,
    tags JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Budgets Table
CREATE TABLE IF NOT EXISTS public.budgets (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    monthly_limit NUMERIC NOT NULL,
    period TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Savings Goals Table
CREATE TABLE IF NOT EXISTS public.savings_goals (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    target_amount NUMERIC NOT NULL,
    current_amount NUMERIC NOT NULL DEFAULT 0,
    target_date DATE,
    color TEXT NOT NULL DEFAULT '#10B981',
    icon TEXT NOT NULL DEFAULT 'Target',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Debts & Loans Table
CREATE TABLE IF NOT EXISTS public.debts_loans (
    id TEXT PRIMARY KEY,
    person_name TEXT NOT NULL,
    type TEXT NOT NULL, -- 'debt' / 'loan'
    amount NUMERIC NOT NULL,
    paid_amount NUMERIC NOT NULL DEFAULT 0,
    due_date DATE,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    wallet_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Recurring Bills Table
CREATE TABLE IF NOT EXISTS public.recurring_bills (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    due_day INT NOT NULL,
    category TEXT NOT NULL,
    wallet_id TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'Receipt',
    is_paid_this_month BOOLEAN NOT NULL DEFAULT FALSE,
    last_paid_period TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Quick Templates Table
CREATE TABLE IF NOT EXISTS public.quick_templates (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    type TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    description TEXT NOT NULL,
    category TEXT,
    wallet_id TEXT,
    icon TEXT NOT NULL DEFAULT 'Sparkles',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Enable Realtime Publications for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.wallets;
ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.budgets;
ALTER PUBLICATION supabase_realtime ADD TABLE public.savings_goals;
ALTER PUBLICATION supabase_realtime ADD TABLE public.debts_loans;
ALTER PUBLICATION supabase_realtime ADD TABLE public.recurring_bills;
ALTER PUBLICATION supabase_realtime ADD TABLE public.quick_templates;

-- 11. Disable RLS for single user personal finance mode (or enable public full access for anon key)
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.debts_loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring_bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quick_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon all on wallets" ON public.wallets FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on categories" ON public.categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on transactions" ON public.transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on budgets" ON public.budgets FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on savings_goals" ON public.savings_goals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on debts_loans" ON public.debts_loans FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on recurring_bills" ON public.recurring_bills FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon all on quick_templates" ON public.quick_templates FOR ALL USING (true) WITH CHECK (true);
