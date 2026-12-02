-- ============================================================================
-- PetSanny Tutor - Schema SQL & Políticas RLS para Supabase
-- Execute este script no SQL Editor do painel do seu projeto Supabase.
-- ============================================================================

-- 1. Tabela de Perfis de Pets + Assinatura
create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  species text not null default 'Cão',
  breed text not null default 'SRD',
  age text not null default '1 ano',
  birth_date date,
  weight text not null default '5,0 kg',
  accent_theme text not null default 'moss',
  avatar_path text,
  plan_name text not null default 'Plano PetSanny',
  plan_status text not null default 'Ativo',
  plan_price numeric(10, 2) not null default 47.00,
  next_renewal date not null default (current_date + interval '30 days')::date,
  plan_perks jsonb not null default '["Prontuário digital do pet", "Lembretes de vacinas e remédios", "Repositório de exames e receitas"]'::jsonb,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_pets_id_user_id
  on public.pets(id, user_id);

-- 2. Tabela da Central de Saúde (Vacinas, Medicamentos e Vermífugos)
create table if not exists public.health_records (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  type text not null default 'Vacina',
  date date not null,
  status text not null default 'Pendente' check (status in ('Pendente', 'Concluído')),
  notes text default '',
  created_at timestamptz not null default now(),
  constraint health_records_pet_owner_fkey
    foreign key (pet_id, user_id) references public.pets(id, user_id) on delete cascade
);

-- 3. Tabela de Gestão Financeira (Despesas)
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  description text not null,
  amount numeric(10, 2) not null check (amount > 0),
  date date not null,
  created_at timestamptz not null default now(),
  constraint expenses_pet_owner_fkey
    foreign key (pet_id, user_id) references public.pets(id, user_id) on delete cascade
);

-- 4. Tabela do Repositório de Documentos
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'Exame',
  date date not null,
  size text not null default '240 KB',
  mime_type text not null default 'application/pdf',
  storage_path text,
  created_at timestamptz not null default now(),
  constraint documents_pet_owner_fkey
    foreign key (pet_id, user_id) references public.pets(id, user_id) on delete cascade
);

-- Índices para consultas rápidas por tutor e pet
create index if not exists idx_pets_user_id on public.pets(user_id);
create index if not exists idx_health_pet_id on public.health_records(pet_id);
create index if not exists idx_expenses_pet_id on public.expenses(pet_id);
create index if not exists idx_documents_pet_id on public.documents(pet_id);

-- Perfis e função de autorização precisam existir antes das políticas de Storage.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'tutor' check (role in ('tutor', 'admin')),
  whatsapp text default '',
  free_access boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.free_access_emails (
  email text primary key,
  notes text default '',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Habilitar Row Level Security (RLS)
alter table public.pets enable row level security;
alter table public.health_records enable row level security;
alter table public.expenses enable row level security;
alter table public.documents enable row level security;

-- Políticas RLS: cada tutor acessa apenas os próprios dados
drop policy if exists "Tutor gerencia seus proprios pets" on public.pets;
create policy "Tutor gerencia seus proprios pets"
  on public.pets for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Tutor gerencia saude dos proprios pets" on public.health_records;
create policy "Tutor gerencia saude dos proprios pets"
  on public.health_records for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Tutor gerencia despesas dos proprios pets" on public.expenses;
create policy "Tutor gerencia despesas dos proprios pets"
  on public.expenses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Tutor gerencia documentos dos proprios pets" on public.documents;
create policy "Tutor gerencia documentos dos proprios pets"
  on public.documents for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- Storage Bucket privado para documentos (exames/receitas) e fotos dos pets
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('pet-files', 'pet-files', false)
on conflict (id) do nothing;

drop policy if exists "Tutor le seus arquivos" on storage.objects;
create policy "Tutor le seus arquivos"
  on storage.objects for select
  using (
    bucket_id = 'pet-files'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

drop policy if exists "Tutor envia seus arquivos" on storage.objects;
create policy "Tutor envia seus arquivos"
  on storage.objects for insert
  with check (
    bucket_id = 'pet-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Tutor remove seus arquivos" on storage.objects;
create policy "Tutor remove seus arquivos"
  on storage.objects for delete
  using (
    bucket_id = 'pet-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- Perfis (Tutor / Admin) e gestão de assinaturas
-- ============================================================================
alter table public.free_access_emails enable row level security;

drop policy if exists "Admin gerencia acessos livres" on public.free_access_emails;
create policy "Admin gerencia acessos livres"
  on public.free_access_emails for all
  using (public.is_admin())
  with check (public.is_admin());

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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Usuario le proprio perfil" on public.profiles;
create policy "Usuario le proprio perfil"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Admin visualiza todas as assinaturas de pets" on public.pets;
create policy "Admin visualiza todas as assinaturas de pets"
  on public.pets for select
  using (public.is_admin());

drop policy if exists "Admin atualiza assinaturas de pets" on public.pets;
create policy "Admin atualiza assinaturas de pets"
  on public.pets for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin ou proprio usuario atualiza perfil" on public.profiles;
create policy "Admin ou proprio usuario atualiza perfil"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

create table if not exists public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_name text not null,
  amount numeric(10, 2) not null check (amount >= 0),
  method text not null default 'Pix' check (method in ('Pix', 'Cartão', 'Boleto', 'Dinheiro')),
  paid_at date not null default current_date,
  notes text default '',
  created_at timestamptz not null default now(),
  constraint subscription_payments_pet_owner_fkey
    foreign key (pet_id, user_id) references public.pets(id, user_id) on delete cascade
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

-- Acesso ao Data API para usuários autenticados; RLS continua controlando as linhas.
grant select, insert, update, delete on public.pets to authenticated;
grant select, insert, update, delete on public.health_records to authenticated;
grant select, insert, update, delete on public.expenses to authenticated;
grant select, insert, update, delete on public.documents to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.free_access_emails to authenticated;
grant select, insert, update, delete on public.subscription_payments to authenticated;

