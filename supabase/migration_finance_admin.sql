-- ============================================================================
-- PetSanny Tutor - Migração Financeira do Painel Admin
-- Adiciona campo de WhatsApp no perfil e tabela de histórico de pagamentos.
-- Execute este script no SQL Editor do seu projeto Supabase.
-- ============================================================================

-- 1. Campo opcional de WhatsApp do tutor para lembretes de cobrança/renovação
alter table public.profiles
  add column if not exists whatsapp text default '';

drop policy if exists "Admin ou proprio usuario atualiza perfil" on public.profiles;
create policy "Admin ou proprio usuario atualiza perfil"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- 2. Histórico de pagamentos / faturas das assinaturas
create table if not exists public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_name text not null,
  amount numeric(10, 2) not null check (amount >= 0),
  method text not null default 'Pix' check (method in ('Pix', 'Cartão', 'Boleto', 'Dinheiro')),
  paid_at date not null default current_date,
  notes text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_sub_payments_pet_id on public.subscription_payments(pet_id);
create index if not exists idx_sub_payments_paid_at on public.subscription_payments(paid_at desc);

alter table public.subscription_payments enable row level security;

drop policy if exists "Tutor visualiza proprios pagamentos" on public.subscription_payments;
create policy "Tutor visualiza proprios pagamentos"
  on public.subscription_payments for select
  using (auth.uid() = user_id);

drop policy if exists "Admin gerencia todos os pagamentos" on public.subscription_payments;
create policy "Admin gerencia todos os pagamentos"
  on public.subscription_payments for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Define plano único padrão de R$ 47,00/mês para novas assinaturas
alter table public.pets
  alter column plan_name set default 'Plano PetSanny',
  alter column plan_price set default 47.00;
