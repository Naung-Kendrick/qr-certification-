-- Run this in Supabase SQL Editor to prevent direct public queries to the certificates table.
-- All verification reads go through the Next.js server after validating the signed QR token.
alter table public.certificates enable row level security;
drop policy if exists "Public read certificates" on public.certificates;
