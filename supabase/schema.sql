-- 1. Run this first in your Supabase SQL Editor (https://supabase.com/dashboard)
create table if not exists public.certificates (
  id uuid primary key,
  code text unique not null,
  student_name text not null,
  student_id text not null default '',
  program text not null,
  institution text not null default 'Ta’ang Land Immigration Department',
  issue_date text not null,
  rank text not null default '',
  photo_url text not null default '',
  approval_status text not null default 'approved' check (approval_status in ('approved', 'pending', 'revoked')),
  approved_by text not null default '',
  approved_at text not null default '',
  evidence_note text not null default '',
  evidence_image_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security so only your server's Secret / service_role key can write
alter table public.certificates enable row level security;

drop policy if exists "Public read certificates" on public.certificates;
create policy "Public read certificates"
  on public.certificates
  for select
  using (true);

-- 2. Create a public storage bucket for student ID photos
insert into storage.buckets (id, name, public)
values ('certificate-assets', 'certificate-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read certificate assets" on storage.objects;
create policy "Public read certificate assets"
  on storage.objects
  for select
  using (bucket_id = 'certificate-assets');
