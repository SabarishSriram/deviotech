-- Payment record: when a student's fee was recorded as paid, how much they
-- paid, and the UPI reference from your bank or UPI app (useful for refunds
-- and disputes).
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to run more than once.

alter table public.applications
  add column if not exists paid_at timestamptz;

alter table public.applications
  add column if not exists amount_paid integer check (amount_paid >= 0);

alter table public.applications
  add column if not exists upi_transaction_id text
    check (upi_transaction_id is null or char_length(upi_transaction_id) between 4 and 60);
