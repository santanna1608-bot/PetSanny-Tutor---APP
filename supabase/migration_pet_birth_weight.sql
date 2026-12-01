-- ============================================================================
-- PetSanny Tutor - Adiciona Data de Nascimento (birth_date) nos perfis de pets
-- Execute este script no SQL Editor do seu projeto Supabase.
-- ============================================================================

alter table public.pets
  add column if not exists birth_date date;
