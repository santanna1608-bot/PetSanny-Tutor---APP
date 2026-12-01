-- ============================================================================
-- PetSanny Tutor - Migração para Perfil Admin e Gestão de Assinaturas
-- Execute este script no SQL Editor do seu projeto Supabase.
-- ============================================================================

-- 1. Tabela de perfis de usuários (Tutor vs Admin)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'tutor' check (role in ('tutor', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. Garante que usuários já cadastrados antes desta migração tenham perfil
insert into public.profiles (id, email, role)
select id, coalesce(email, ''), 'tutor'
from auth.users
on conflict (id) do nothing;

-- 3. Trigger para criar perfil automaticamente para novos cadastros
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, coalesce(new.email, ''), 'tutor')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Função auxiliar segura para checar se o usuário logado é admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 5. Atualiza constraint de status do plano para permitir Ativo, Pendente e Cancelado
alter table public.pets drop constraint if exists pets_plan_status_check;
alter table public.pets
  add constraint pets_plan_status_check
  check (plan_status in ('Ativo', 'Pendente', 'Cancelado'));

-- 6. RLS na tabela profiles
alter table public.profiles enable row level security;

drop policy if exists "Usuario le proprio perfil" on public.profiles;
create policy "Usuario le proprio perfil"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

-- 7. Permissões do Admin na tabela pets (acompanhar e gerenciar assinaturas)
drop policy if exists "Admin visualiza todas as assinaturas de pets" on public.pets;
create policy "Admin visualiza todas as assinaturas de pets"
  on public.pets for select
  using (public.is_admin());

drop policy if exists "Admin atualiza assinaturas de pets" on public.pets;
create policy "Admin atualiza assinaturas de pets"
  on public.pets for update
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- PASSO FINAL OBRIGATÓRIO:
-- Promova o e-mail que será administrador executando o comando abaixo
-- (substitua pelo e-mail da sua conta cadastrada no Supabase Auth):
--
-- update public.profiles
-- set role = 'admin'
-- where email = 'santanna1608@gmail.com';
-- ============================================================================
