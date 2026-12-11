-- Protege arquivos existentes sem remover ou mover nenhum objeto.
begin;
update storage.buckets set public=false, allowed_mime_types=array['image/jpeg','image/png','image/webp']
where id='midias-perfis';

drop policy if exists "Mídias públicas podem ser lidas" on storage.objects;
create policy midias_perfis_leitura_moderada on storage.objects for select to authenticated
using(bucket_id='midias-perfis' and (
  (storage.foldername(name))[1]=auth.uid()::text
  or public.pode_moderar_midias()
  or exists(select 1 from public.midias_perfil m where m.caminho_arquivo=storage.objects.name and m.tipo in ('avatar','banner','galeria') and m.status='aprovado' and m.url_arquivo like '%/storage/v1/object/public/midias-perfis/%')
));

-- A regra restritiva garante que outras políticas permissivas não exponham o bucket.
create policy midias_perfis_privacidade on storage.objects as restrictive for select to authenticated
using(bucket_id<>'midias-perfis' or (auth.uid() is not null and (
  (storage.foldername(name))[1]=auth.uid()::text
  or public.pode_moderar_midias()
  or exists(select 1 from public.midias_perfil m where m.caminho_arquivo=storage.objects.name and m.tipo in ('avatar','banner','galeria') and m.status='aprovado' and m.url_arquivo like '%/storage/v1/object/public/midias-perfis/%')
)));
create policy midias_perfis_sem_leitura_anonima on storage.objects as restrictive for select to anon
using(bucket_id<>'midias-perfis');

create policy midias_perfis_registro_proprio on public.midias_perfil as restrictive for insert to authenticated
with check(tipo not in ('avatar','banner') or (
  (storage.foldername(caminho_arquivo))[1]=auth.uid()::text
  and url_arquivo like '%/storage/v1/object/public/midias-perfis/' || caminho_arquivo
  and exists(select 1 from storage.objects o where o.bucket_id='midias-perfis' and o.name=caminho_arquivo)
));
commit;
