-- Narrativas continuam abertas a todos; recompensas econômicas são oficiais.
begin;
create or replace function public.validar_narrador_recompensa()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or new.concedida_por is distinct from auth.uid()
     or not exists (select 1 from public.perfis where id=auth.uid()
       and ativo=true and cargo in ('professor', 'administrador')) then
    raise exception 'Somente professores e administradores podem conceder recompensas.';
  end if;
  return new;
end;
$$;
revoke execute on function public.validar_narrador_recompensa() from public, anon, authenticated;
create trigger resgate_validar_narrador_recompensa before insert on public.rpg_recompensas
for each row execute function public.validar_narrador_recompensa();
revoke execute on function public.rpg_conceder_recompensa(uuid,uuid,integer,integer,text,integer,text) from public, anon;
grant execute on function public.rpg_conceder_recompensa(uuid,uuid,integer,integer,text,integer,text) to authenticated;
commit;
