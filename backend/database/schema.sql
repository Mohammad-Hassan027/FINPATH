-- FINPATH SUPABASE POSTGRESQL DATABASE SCHEMA
-- Zero Black-Box Financial Safety & Fraud Detection Platform

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 1. Lenders Registry
CREATE TABLE IF NOT EXISTS public.lenders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    legal_name TEXT,
    cin_or_registration_no TEXT UNIQUE,
    category TEXT CHECK (category IN ('BANK', 'NBFC', 'UNREGISTERED_APP', 'SUSPECTED_FRAUD')),
    status TEXT DEFAULT 'UNVERIFIED' CHECK (status IN ('VERIFIED', 'UNVERIFIED', 'BLACK-LISTED', 'UNDER_REVIEW')),
    official_domains TEXT[] DEFAULT '{}',
    app_package_names TEXT[] DEFAULT '{}',
    overall_score INT DEFAULT 50 CHECK (overall_score BETWEEN 0 AND 100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigram index for ultra-fast fuzzy searching on lender names
CREATE INDEX IF NOT EXISTS idx_lenders_name_trgm ON public.lenders USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_lenders_domains ON public.lenders USING gin (official_domains);

-- 2. Evidence Timeline (Structured Audits)
CREATE TABLE IF NOT EXISTS public.evidence_timelines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lender_id UUID REFERENCES public.lenders(id) ON DELETE CASCADE,
    stage TEXT NOT NULL CHECK (stage IN ('REGISTRY_CHECK', 'FORENSICS', 'TRANSPARENCY', 'COMMUNITY')),
    status TEXT NOT NULL CHECK (status IN ('PASSED', 'WARNING', 'FAILED', 'INFO')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Score History (Append-Only Time Series)
CREATE TABLE IF NOT EXISTS public.score_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lender_id UUID REFERENCES public.lenders(id) ON DELETE CASCADE,
    score INT NOT NULL CHECK (score BETWEEN 0 AND 100),
    delta INT DEFAULT 0,
    reason TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Community Fraud Reports
CREATE TABLE IF NOT EXISTS public.fraud_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_email TEXT NOT NULL,
    lender_id UUID REFERENCES public.lenders(id) ON DELETE SET NULL,
    claimed_lender_name TEXT NOT NULL,
    domain_or_app_url TEXT,
    contact_number TEXT,
    description TEXT NOT NULL,
    evidence_urls TEXT[] DEFAULT '{}',
    verification_status TEXT DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'APPROVED', 'REJECTED')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) Policies
ALTER TABLE public.lenders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_timelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.score_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fraud_reports ENABLE ROW LEVEL SECURITY;

-- Public Read Access Policies
CREATE POLICY "Allow public read on lenders" ON public.lenders FOR SELECT USING (true);
CREATE POLICY "Allow public read on evidence timelines" ON public.evidence_timelines FOR SELECT USING (true);
CREATE POLICY "Allow public read on score history" ON public.score_history FOR SELECT USING (true);
CREATE POLICY "Allow public read on approved reports" ON public.fraud_reports FOR SELECT WHERE (verification_status = 'APPROVED');
CREATE POLICY "Allow public insert on fraud reports" ON public.fraud_reports FOR INSERT WITH CHECK (true);

-- Admin Full Access Policies (JWT role = admin)
CREATE POLICY "Admin full access on lenders" ON public.lenders FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admin full access on reports" ON public.fraud_reports FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
