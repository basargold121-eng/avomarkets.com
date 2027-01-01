-- AVO Markets Supabase PostgreSQL Schema
-- Run this entire script once in Supabase Dashboard -> SQL Editor.
-- Safe to re-run: uses IF NOT EXISTS and ON CONFLICT DO NOTHING so existing balances are never overwritten.

create table if not exists public.wallets (
  account_id text primary key check (account_id in ('admin-primary', 'member-secondary', 'member-third')),
  owner_email text not null,
  wallet_balance numeric(14, 2) not null default 0 check (wallet_balance >= 0),
  copy_balance numeric(14, 2) not null default 0 check (copy_balance >= 0),
  copy_active boolean not null default false,
  copy_strategy_name text not null default 'Premium Strategy',
  copy_started_at text not null default '',
  last_settled_cycle_key text,
  total_profit_earned numeric(14, 2) not null default 0 check (total_profit_earned >= 0),
  applied_approvals jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id text primary key,
  account_id text not null references public.wallets(account_id) on delete cascade,
  kind text not null check (kind in ('deposit', 'withdrawal', 'transfer', 'profit')),
  amount numeric(14, 2) not null check (amount > 0),
  network text not null default '' check (network in ('', 'USDT', 'BNB')),
  address text not null default '',
  status text not null check (status in ('Pending', 'Approved', 'Completed', 'Compounded')),
  direction text not null default '' check (direction in ('', 'wallet-to-copy', 'copy-to-wallet')),
  cycle_date text not null default '',
  day_label text not null default '',
  rate_pct numeric(6, 2) not null default 0 check (rate_pct >= 0 and rate_pct <= 100),
  base_balance numeric(14, 2) not null default 0 check (base_balance >= 0),
  new_balance numeric(14, 2) not null default 0 check (new_balance >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_wallet_transactions_account_created
  on public.wallet_transactions (account_id, created_at desc);

-- Lock down both tables with RLS so browsers cannot access data directly.
-- Only server-side API routes using SUPABASE_SERVICE_ROLE_KEY can read or write.
alter table public.wallets enable row level security;
alter table public.wallet_transactions enable row level security;

revoke all on public.wallets from anon, authenticated;
revoke all on public.wallet_transactions from anon, authenticated;
grant usage on schema public to service_role;
grant all on public.wallets to service_role;
grant all on public.wallet_transactions to service_role;

-- Seed all 3 existing accounts without overwriting any existing live rows.
insert into public.wallets (
  account_id,
  owner_email,
  wallet_balance,
  copy_balance,
  copy_active,
  copy_strategy_name,
  copy_started_at,
  last_settled_cycle_key,
  total_profit_earned,
  applied_approvals
) values
  (
    'admin-primary',
    'noobyt84381@gmail.com',
    0.00,
    103.76,
    true,
    'Premium Strategy',
    '2026-12-28T10:05:00.000Z',
    '2026-12-31',
    3.76,
    '["LIVE_SYNC_V1"]'::jsonb
  ),
  (
    'member-secondary',
    'asididk76@gmail.com',
    0.00,
    102.01,
    true,
    'Premium Strategy',
    '2026-12-30T10:00:00.000Z',
    '2026-12-31',
    2.01,
    '["USER2-DEP-100-2026-12-29","LIVE_SYNC_V1"]'::jsonb
  ),
  (
    'member-third',
    'hannah2000hampton@gmail.com',
    0.00,
    200.00,
    false,
    'Premium Strategy',
    '',
    null,
    0.00,
    '["USER3-DEP-200-2026-12-31","LIVE_SYNC_V1"]'::jsonb
  )
on conflict (account_id) do nothing;

-- Seed initial transaction history without duplicating or overwriting existing records.
insert into public.wallet_transactions (
  id,
  account_id,
  kind,
  amount,
  network,
  address,
  status,
  direction,
  cycle_date,
  day_label,
  rate_pct,
  base_balance,
  new_balance,
  created_at
) values
  (
    'TRF-INIT-100',
    'admin-primary',
    'transfer',
    100.00,
    '',
    '',
    'Completed',
    'wallet-to-copy',
    '',
    '',
    0,
    0,
    0,
    '2026-12-28T10:00:00.000Z'
  ),
  (
    'PRF-2026-12-28',
    'admin-primary',
    'profit',
    1.00,
    '',
    '',
    'Compounded',
    '',
    '2026-12-28',
    'Mon',
    1.00,
    100.00,
    101.00,
    '2026-12-28T16:00:00.000Z'
  ),
  (
    'PRF-2026-12-29',
    'admin-primary',
    'profit',
    0.71,
    '',
    '',
    'Compounded',
    '',
    '2026-12-29',
    'Tue',
    0.70,
    101.00,
    101.71,
    '2026-12-29T16:00:00.000Z'
  ),
  (
    'PRF-2026-12-30',
    'admin-primary',
    'profit',
    1.02,
    '',
    '',
    'Compounded',
    '',
    '2026-12-30',
    'Wed',
    1.00,
    101.71,
    102.73,
    '2026-12-30T16:00:00.000Z'
  ),
  (
    'PRF-2026-12-31',
    'admin-primary',
    'profit',
    1.03,
    '',
    '',
    'Compounded',
    '',
    '2026-12-31',
    'Thu',
    1.00,
    102.73,
    103.76,
    '2026-12-31T16:00:00.000Z'
  ),
  (
    'DEP-APPROVED-USER2-DEP-100-2026-12-29',
    'member-secondary',
    'deposit',
    100.00,
    'USDT',
    '0x7935e750b14a1dc42e6613962c45920c5762c998',
    'Approved',
    '',
    '',
    '',
    0,
    0,
    0,
    '2026-12-29T08:57:00.000Z'
  ),
  (
    'TRF-USER2-100',
    'member-secondary',
    'transfer',
    100.00,
    '',
    '',
    'Completed',
    'wallet-to-copy',
    '',
    '',
    0,
    0,
    0,
    '2026-12-30T09:55:00.000Z'
  ),
  (
    'member-secondary-PRF-2026-12-30',
    'member-secondary',
    'profit',
    1.00,
    '',
    '',
    'Compounded',
    '',
    '2026-12-30',
    'Wed',
    1.00,
    100.00,
    101.00,
    '2026-12-30T16:00:00.000Z'
  ),
  (
    'member-secondary-PRF-2026-12-31',
    'member-secondary',
    'profit',
    1.01,
    '',
    '',
    'Compounded',
    '',
    '2026-12-31',
    'Thu',
    1.00,
    101.00,
    102.01,
    '2026-12-31T16:00:00.000Z'
  ),
  (
    'DEP-APPROVED-USER3-DEP-200-2026-12-31',
    'member-third',
    'deposit',
    200.00,
    'USDT',
    '0x7935e750b14a1dc42e6613962c45920c5762c998',
    'Approved',
    '',
    '',
    '',
    0,
    0,
    0,
    '2026-12-31T19:40:00.000Z'
  ),
  (
    'TRF-THIRD-200',
    'member-third',
    'transfer',
    200.00,
    '',
    '',
    'Completed',
    'wallet-to-copy',
    '',
    '',
    0,
    0,
    0,
    '2026-12-31T19:45:00.000Z'
  )
on conflict (id) do nothing;
