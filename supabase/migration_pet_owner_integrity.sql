-- Impede que um registro de saúde, despesa, documento ou pagamento aponte
-- para um pet pertencente a outro usuário. Execute após schema.sql.

do $$
begin
  if exists (
    select 1 from public.health_records h
    join public.pets p on p.id = h.pet_id
    where h.user_id <> p.user_id
  ) or exists (
    select 1 from public.expenses e
    join public.pets p on p.id = e.pet_id
    where e.user_id <> p.user_id
  ) or exists (
    select 1 from public.documents d
    join public.pets p on p.id = d.pet_id
    where d.user_id <> p.user_id
  ) or exists (
    select 1 from public.subscription_payments s
    join public.pets p on p.id = s.pet_id
    where s.user_id <> p.user_id
  ) then
    raise exception 'Há registros cujo user_id diverge do tutor do pet. Corrija esses vínculos antes de executar esta migração.';
  end if;
end;
$$;

create unique index if not exists idx_pets_id_user_id
  on public.pets(id, user_id);

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.health_records'::regclass and conname = 'health_records_pet_owner_fkey') then
    alter table public.health_records
      add constraint health_records_pet_owner_fkey
      foreign key (pet_id, user_id) references public.pets(id, user_id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.expenses'::regclass and conname = 'expenses_pet_owner_fkey') then
    alter table public.expenses
      add constraint expenses_pet_owner_fkey
      foreign key (pet_id, user_id) references public.pets(id, user_id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.documents'::regclass and conname = 'documents_pet_owner_fkey') then
    alter table public.documents
      add constraint documents_pet_owner_fkey
      foreign key (pet_id, user_id) references public.pets(id, user_id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.subscription_payments'::regclass and conname = 'subscription_payments_pet_owner_fkey') then
    alter table public.subscription_payments
      add constraint subscription_payments_pet_owner_fkey
      foreign key (pet_id, user_id) references public.pets(id, user_id) on delete cascade;
  end if;
end;
$$;

-- Tabelas novas podem não receber acesso automático pela Data API.
grant select, insert, update, delete on public.pets to authenticated;
grant select, insert, update, delete on public.health_records to authenticated;
grant select, insert, update, delete on public.expenses to authenticated;
grant select, insert, update, delete on public.documents to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.free_access_emails to authenticated;
grant select, insert, update, delete on public.subscription_payments to authenticated;

