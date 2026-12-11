-- Proposta de proteção contra empréstimos concorrentes. Não altera registros existentes.
begin;
create or replace function public.emprestar_livro(p_livro_id uuid)
returns public.biblioteca_emprestimos
language plpgsql security definer set search_path = '' as $$
declare
  v_usuario uuid := auth.uid();
  v_registro public.biblioteca_emprestimos;
  v_ativos integer;
begin
  if v_usuario is null then raise exception 'Faça login para emprestar livros.'; end if;
  -- Serializa empréstimos do mesmo estudante, inclusive de dispositivos diferentes.
  perform id from public.perfis where id = v_usuario for update;
  if not found then raise exception 'Perfil não encontrado.'; end if;
  if not exists (select 1 from public.livros where id=p_livro_id and ativo=true) then raise exception 'Livro indisponível.'; end if;
  select count(*) into v_ativos from public.biblioteca_emprestimos where usuario_id=v_usuario and devolvido_em is null;
  if v_ativos >= 10 then raise exception 'Seu cartão já possui 10 empréstimos ativos.'; end if;
  if exists (select 1 from public.biblioteca_emprestimos where livro_id=p_livro_id and devolvido_em is null) then raise exception 'Este livro já está emprestado.'; end if;
  insert into public.biblioteca_emprestimos(usuario_id,livro_id) values(v_usuario,p_livro_id) returning * into v_registro;
  return v_registro;
end;
$$;
revoke execute on function public.emprestar_livro(uuid) from public,anon;
revoke execute on function public.devolver_livro(uuid) from public,anon;
grant execute on function public.emprestar_livro(uuid),public.devolver_livro(uuid) to authenticated;
commit;
