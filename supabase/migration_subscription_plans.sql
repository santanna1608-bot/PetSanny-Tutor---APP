-- Atualiza os valores padrão para novas assinaturas.
-- Não altera planos nem preços de assinaturas existentes.
alter table public.pets
  alter column plan_name set default 'Plano Mensal',
  alter column plan_price set default 19.90;
