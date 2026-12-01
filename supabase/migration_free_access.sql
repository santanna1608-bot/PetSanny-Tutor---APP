-- ============================================================================
-- PetSanny Tutor - Migração para Concessão de Acesso Livre (Cortesia / VIP)
-- Execute este script no SQL Editor do seu projeto Supabase.
-- ============================================================================

-- 1. Flag de acesso livre no perfil do tutor
alter table public.profiles
  add column if not exists free_access boolean not null default false;

-- 2. Lista de e-mails pré-autorizados com acesso livre
-- (Funciona mesmo se a pessoa ainda não criou a conta no app)
create table if not exists public.free_access_emails (
  email text primary key,
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.free_access_emails enable row level security;

drop policy if exists "Admin gerencia acessos livres" on public.free_access_emails;
create policy "Admin gerencia acessos livres"
  on public.free_access_emails for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Impede que um usuário comum altere o próprio role ou free_access
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and auth.uid() is not null then
    new.role := old.role;
    new.free_access := old.free_access;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileges on public.profiles;
create trigger trg_protect_profile_privileges
  before update on public.profiles
  for each row execute function public.protect_profile_privileges();

-- 4. Atualiza trigger de novo usuário para aplicar acesso livre automaticamente
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_has_free boolean;
begin
  v_email := lower(coalesce(new.email, ''));
  select exists (
    select 1 from public.free_access_emails where lower(email) = v_email
  ) into v_has_free;

  insert into public.profiles (id, email, role, free_access)
  values (new.id, coalesce(new.email, ''), 'tutor', coalesce(v_has_free, false))
  on conflict (id) do update
    set email = excluded.email,
        free_access = public.profiles.free_access or excluded.free_access;

  return new;
end;
$$;

-- 5. Aplica automaticamente o plano Acesso Livre (R$ 0,00) ao cadastrar pet
-- quando o tutor possui free_access = true
create or replace function public.apply_free_access_to_new_pet()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_has_free boolean;
begin
  select coalesce(free_access, false)
  into v_has_free
  from public.profiles
  where id = new.user_id;

  if v_has_free then
    new.plan_name := 'Acesso Livre';
    new.plan_status := 'Ativo';
    new.plan_price := 0.00;
    new.next_renewal := date '2099-12-31';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_apply_free_access_to_new_pet on public.pets;
create trigger trg_apply_free_access_to_new_pet
  before insert on public.pets
  for each row execute function public.apply_free_access_to_new_pet();
