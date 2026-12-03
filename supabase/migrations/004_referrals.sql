-- Referral codes: admin creates codes, applicants enter one for a discount,
-- and the code's owner earns a reward for each applicant who pays.
-- Run once in Supabase → SQL Editor → New query → paste → Run.

create table if not exists public.referral_codes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Stored in capitals, e.g. "RAHUL49"; applicants can type it in any case
  code text not null unique check (code ~ '^[A-Z0-9-]{3,30}$'),
  owner_name text not null check (char_length(owner_name) between 1 and 100),
  note text check (char_length(note) <= 300),
  -- Rupees off the program price for anyone who applies with this code
  discount integer not null default 49 check (discount >= 0),
  -- Rupees the owner earns for each applicant who pays
  reward integer not null default 0 check (reward >= 0)
);

-- Only the server (secret key) reads or writes codes; no public policies.
alter table public.referral_codes enable row level security;

-- Which code an applicant used, and the discount they were promised when they
-- applied (kept even if the code's discount is changed later).
alter table public.applications
  add column if not exists referral_code text
    references public.referral_codes (code) on update cascade on delete set null;
alter table public.applications
  add column if not exists discount integer not null default 0 check (discount >= 0);

create index if not exists applications_referral_code_idx on public.applications (referral_code);
