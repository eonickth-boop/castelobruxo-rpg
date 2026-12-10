-- Proposta: executar somente após aprovação e revisão de permissões.
-- O frontend ativo apenas lê progresso_aulas; corrigir_atividade_aula
-- (SECURITY DEFINER, postgres) é o caminho legítimo de escrita.
begin;

revoke insert, update on table public.progresso_aulas from public, anon, authenticated;

-- Todas as missões atuais calculam o progresso no servidor. A função de
-- cálculo aceita um usuário arbitrário e é um detalhe interno das RPCs.
revoke execute on function public.calcular_progresso_missao(uuid, uuid)
  from public, anon, authenticated;
revoke execute on function public.atualizar_progresso_missao(uuid, integer)
  from public, anon, authenticated;

-- Mantém as operações legítimas disponíveis somente para jogadores logados.
revoke execute on function public.corrigir_atividade_aula(uuid, jsonb) from public, anon;
grant execute on function public.corrigir_atividade_aula(uuid, jsonb) to authenticated;

do $$
begin
  if has_table_privilege('authenticated', 'public.progresso_aulas', 'INSERT')
     or has_table_privilege('authenticated', 'public.progresso_aulas', 'UPDATE')
     or has_function_privilege('authenticated', 'public.calcular_progresso_missao(uuid,uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.atualizar_progresso_missao(uuid,integer)', 'execute') then
    raise exception 'Permissões diretas ainda estão disponíveis';
  end if;
  if not has_function_privilege('authenticated', 'public.corrigir_atividade_aula(uuid,jsonb)', 'execute') then
    raise exception 'Fluxo legítimo de correção ficou indisponível';
  end if;
end $$;

commit;
