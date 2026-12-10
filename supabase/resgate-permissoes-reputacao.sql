-- Proposta de correção para revisão. Não executar automaticamente em produção.
-- A função interna é chamada por seis triggers SECURITY DEFINER de propriedade
-- de postgres. O cliente não deve poder conceder reputação diretamente.
begin;

revoke execute on function public.conceder_reputacao_sistema(uuid, text, integer, text, text, uuid)
  from public, anon, authenticated;

-- Preserva os painéis para usuários autenticados; as funções continuam
-- verificando a autorização administrativa internamente.
revoke execute on function public.admin_ajustar_reputacao(uuid, text, integer, text)
  from public, anon;
revoke execute on function public.admin_atualizar_profissao(uuid, boolean, integer, integer, integer, text, integer)
  from public, anon;
revoke execute on function public.admin_listar_profissoes() from public, anon;
revoke execute on function public.admin_listar_trabalhadores() from public, anon;

grant execute on function public.admin_ajustar_reputacao(uuid, text, integer, text) to authenticated;
grant execute on function public.admin_atualizar_profissao(uuid, boolean, integer, integer, integer, text, integer) to authenticated;
grant execute on function public.admin_listar_profissoes() to authenticated;
grant execute on function public.admin_listar_trabalhadores() to authenticated;

-- Falhar antes do commit caso permissões herdadas ainda exponham a função.
do $$
begin
  if has_function_privilege('anon', 'public.conceder_reputacao_sistema(uuid,text,integer,text,text,uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.conceder_reputacao_sistema(uuid,text,integer,text,text,uuid)', 'execute') then
    raise exception 'A função interna ainda está exposta';
  end if;
end $$;

commit;
