-- Run this 1-line migration in Supabase SQL Editor to add the rank column to your existing certificates table
alter table public.certificates
add column if not exists rank text not null default '';
