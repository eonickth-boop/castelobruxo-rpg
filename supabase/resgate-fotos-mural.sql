create or replace function public.validar_foto_mural()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.imagem_url is not null and not exists (
    select 1 from public.midias_perfil m
    where m.usuario_id=new.autor_id and m.tipo='galeria' and m.status='aprovado'
      and m.url_arquivo=new.imagem_url and m.url_arquivo like '%/storage/v1/object/public/galeria-perfil-privada/%'
  ) then
    raise exception 'Escolha uma foto aprovada do seu álbum.';
  end if;
  return new;
end;
$$;
revoke execute on function public.validar_foto_mural() from public,anon,authenticated;
create trigger validar_foto_mural before insert or update of imagem_url,autor_id
on public.social_publicacoes for each row execute function public.validar_foto_mural();
