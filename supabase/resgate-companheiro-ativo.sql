-- Proposta: garante um único companheiro equipado e troca atômica.
begin;
create unique index pets_usuarios_um_equipado_uidx
  on public.pets_usuarios(usuario_id) where equipado = true;

create or replace function public.equipar_companheiro(p_registro_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_usuario uuid := auth.uid();
begin
  if v_usuario is null then raise exception 'Sessão inválida.'; end if;
  perform id from public.perfis where id = v_usuario for update;
  if not exists(select 1 from public.pets_usuarios where id=p_registro_id and usuario_id=v_usuario) then
    raise exception 'Companheiro não encontrado.';
  end if;
  update public.pets_usuarios set equipado=false where usuario_id=v_usuario and equipado=true and id<>p_registro_id;
  update public.pets_usuarios set equipado=true, ultima_interacao=now(), atualizado_em=now()
    where id=p_registro_id and usuario_id=v_usuario;
end;
$$;
revoke execute on function public.equipar_companheiro(uuid) from public,anon;
grant execute on function public.equipar_companheiro(uuid) to authenticated;
commit;
