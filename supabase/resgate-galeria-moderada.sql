-- Galeria privada: arquivos pendentes só podem ser lidos pelo autor e pela moderação.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('galeria-perfil-privada','galeria-perfil-privada',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;

create or replace function public.pode_moderar_midias()
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.perfis where id=auth.uid() and ativo=true and cargo in ('professor','administrador'));
$$;
revoke execute on function public.pode_moderar_midias() from public,anon;
grant execute on function public.pode_moderar_midias() to authenticated;

create policy galeria_perfil_envio_proprio on storage.objects for insert to authenticated
with check(bucket_id='galeria-perfil-privada' and (storage.foldername(name))[1]=auth.uid()::text);
create policy galeria_perfil_leitura_moderada on storage.objects for select to authenticated
using(bucket_id='galeria-perfil-privada' and ((storage.foldername(name))[1]=auth.uid()::text or public.pode_moderar_midias() or exists(select 1 from public.midias_perfil m where m.tipo='galeria' and m.caminho_arquivo=name and m.status='aprovado')));

-- Impede registros de galeria que apontem para URLs externas ou para outro autor.
create policy galeria_perfil_registro_privado on public.midias_perfil as restrictive for insert to authenticated
with check(tipo <> 'galeria' or ((storage.foldername(caminho_arquivo))[1]=auth.uid()::text and url_arquivo like '%/storage/v1/object/public/galeria-perfil-privada/' || caminho_arquivo and exists(select 1 from storage.objects o where o.bucket_id='galeria-perfil-privada' and o.name=caminho_arquivo)));

create or replace function public.listar_midias_pendentes_administracao()
returns table(id uuid,usuario_id uuid,usuario text,nome_personagem text,tipo text,url_arquivo text,status text,criado_em timestamptz)
language plpgsql security definer set search_path='' as $$
begin
  if not public.pode_moderar_midias() then raise exception 'Acesso restrito à moderação.'; end if;
  return query select m.id,m.usuario_id,p.usuario,p.nome_personagem,m.tipo,m.url_arquivo,m.status,m.criado_em from public.midias_perfil m join public.perfis p on p.id=m.usuario_id order by case when m.status='pendente' then 0 else 1 end,m.criado_em desc;
end;
$$;

create or replace function public.moderar_midia_perfil_administracao(midia_alvo uuid,novo_status text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare registro public.midias_perfil%rowtype;
begin
  if not public.pode_moderar_midias() then raise exception 'Acesso restrito à moderação.'; end if;
  if novo_status not in ('aprovado','rejeitado') then raise exception 'Status inválido.'; end if;
  update public.midias_perfil set status=novo_status,moderado_por=auth.uid(),moderado_em=now() where id=midia_alvo returning * into registro;
  if not found then raise exception 'Mídia não encontrada.'; end if;
  if novo_status='aprovado' and registro.tipo='avatar' then
    update public.perfis set avatar_url=registro.url_arquivo where id=registro.usuario_id;
  elsif novo_status='aprovado' and registro.tipo='banner' then
    update public.perfis set banner_url=registro.url_arquivo where id=registro.usuario_id;
    insert into public.config_perfil_publico(usuario_id,banner_url,atualizado_em) values(registro.usuario_id,registro.url_arquivo,now()) on conflict(usuario_id) do update set banner_url=excluded.banner_url,atualizado_em=now();
  elsif novo_status='rejeitado' and registro.tipo='avatar' then
    update public.perfis set avatar_url=null where id=registro.usuario_id and avatar_url=registro.url_arquivo;
  elsif novo_status='rejeitado' and registro.tipo='banner' then
    update public.perfis set banner_url=null where id=registro.usuario_id and banner_url=registro.url_arquivo;
    update public.config_perfil_publico set banner_url='',atualizado_em=now() where usuario_id=registro.usuario_id and banner_url=registro.url_arquivo;
  end if;
  return jsonb_build_object('atualizado',true,'status',novo_status);
end;
$$;
revoke execute on function public.listar_midias_pendentes_administracao(),public.moderar_midia_perfil_administracao(uuid,text) from public,anon;
grant execute on function public.listar_midias_pendentes_administracao(),public.moderar_midia_perfil_administracao(uuid,text) to authenticated;
commit;
