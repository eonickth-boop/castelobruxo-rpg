import FotoGaleria from '../perfil/FotoGaleria'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../services/supabase'
import '../../styles/layout/sidebarGlobal.css'

const gruposBase=[
  {titulo:'Principal',itens:[{id:'inicio',icone:'🏠',rotulo:'Início'},{id:'guia',icone:'🧭',rotulo:'Como Jogar',href:'/guia'},{id:'perfil',icone:'👤',rotulo:'Meu Perfil'},{id:'central-social',icone:'◎',rotulo:'Central Social',href:'/social'},{id:'diario-personagem',icone:'📖',rotulo:'Diário'},{id:'pets',icone:'🐾',rotulo:'Companheiros'}]},
  {titulo:'Escola',itens:[{id:'tribos-completas',icone:'🛡️',rotulo:'Tribos',href:'/tribos'},{id:'rotina-escolar',icone:'🗓️',rotulo:'Rotina Escolar',href:'/rotina'},{id:'aulas',icone:'🎓',rotulo:'Sistema Acadêmico'},{id:'biblioteca',icone:'📚',rotulo:'Biblioteca'},{id:'profissoes',icone:'🧰',rotulo:'Profissões',href:'/profissoes'},{id:'jornal',icone:'📰',rotulo:'Jornal',href:'/jornal'},{id:'temporadas',icone:'🍃',rotulo:'Temporadas',href:'/temporadas'},{id:'quadro-avisos',icone:'📜',rotulo:'Quadro de Avisos'}]},
  {titulo:'Interpretação',itens:[{id:'rpg-textual',icone:'🪶',rotulo:'RPG Textual',href:'/rpg'}]},
  {titulo:'Exploração',itens:[{id:'exploracao',icone:'🗺️',rotulo:'Explorar Castelobruxo',href:'/exploracao'},{id:'colecoes',icone:'🗝️',rotulo:'Coleções e Códice',href:'/colecoes'},{id:'missoes',icone:'🧭',rotulo:'Missões'},{id:'eventos',icone:'📅',rotulo:'Eventos'}]},
  {titulo:'Economia',itens:[{id:'banco',icone:'🏦',rotulo:'Banco'},{id:'mercado',icone:'🛒',rotulo:'Mercado'},{id:'inventario',icone:'🎒',rotulo:'Inventário'}]},
  {titulo:'Registros',itens:[{id:'correio-magico',icone:'✉️',rotulo:'Correio Mágico'},{id:'conquistas',icone:'🏆',rotulo:'Conquistas'},{id:'certificados',icone:'📜',rotulo:'Certificados'}]}
]
function navegar(item){if(item.href){window.location.assign(item.href);return}if(window.location.pathname!=='/'){window.location.assign('/?pagina='+encodeURIComponent(item.id));return}window.dispatchEvent(new CustomEvent('castelobruxo:navegar',{detail:{pagina:item.id}}))}
export default function SidebarGlobal({ perfilAtivo }) {
  return perfilAtivo ? <MenuSidebar perfil={perfilAtivo} /> : <SidebarComSessao />
}

function SidebarComSessao() {
  const [sessao, setSessao] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const usuarioId = sessao?.user.id

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, session) => setSessao(session))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!usuarioId) return
    let ativo = true
    async function carregarPerfil() {
      const { data, error } = await supabase
        .from('perfis')
        .select('id,usuario,nome_personagem,avatar_url,cargo,tribo,nivel')
        .eq('id', usuarioId)
        .maybeSingle()
      if (ativo) setPerfil(error ? null : data)
    }
    carregarPerfil()
    return () => { ativo = false }
  }, [usuarioId])

  return usuarioId && perfil?.id === usuarioId ? <MenuSidebar perfil={perfil} /> : null
}

function MenuSidebar({ perfil }) {
  const [aberta, setAberta] = useState(false)
  const [paginaAtual,setPaginaAtual]=useState(()=>{const p=location.pathname;if(p.startsWith('/guia'))return'guia';if(p.startsWith('/admin-profissoes'))return'admin-profissoes';if(p.startsWith('/temporadas'))return'temporadas';if(p.startsWith('/jornal'))return'jornal';if(p.startsWith('/rpg'))return'rpg-textual';if(p.startsWith('/rotina'))return'rotina-escolar';if(p.startsWith('/tribos'))return'tribos-completas';if(p.startsWith('/social'))return'central-social';if(p.startsWith('/comunidade'))return'central-social';if(p.startsWith('/mural'))return'central-social';if(p.startsWith('/chat'))return'central-social';if(p.startsWith('/servidores'))return'central-social';if(p.startsWith('/notificacoes'))return'central-social';if(p.startsWith('/moderacao-social'))return'moderacao-social';if(p.startsWith('/colecoes'))return'colecoes';if(p.startsWith('/exploracao'))return'exploracao';if(p.startsWith('/profissoes'))return'profissoes';return new URLSearchParams(location.search).get('pagina')||'inicio'})

  useEffect(() => {
    function ouvir(evento) {
      if (!evento.detail?.pagina) return
      setPaginaAtual(evento.detail.pagina)
      setAberta(false)
    }
    window.addEventListener('castelobruxo:pagina-alterada', ouvir)
    document.body.classList.add('cb-com-sidebar')
    return () => {
      window.removeEventListener('castelobruxo:pagina-alterada', ouvir)
      document.body.classList.remove('cb-com-sidebar')
    }
  }, [])
  useEffect(()=>{document.body.classList.toggle('cb-sidebar-mobile-aberta',aberta);return()=>document.body.classList.remove('cb-sidebar-mobile-aberta')},[aberta])
  const grupos=useMemo(()=>{if(!perfil||!['professor','administrador'].includes(perfil.cargo))return gruposBase;const itens=[{id:'painel-professor',icone:'👨‍🏫',rotulo:'Painel do Professor'},{id:'painel-administrativo',icone:'🛡️',rotulo:'Painel Administrativo'},{id:'cms-conteudo',icone:'🧰',rotulo:'CMS de Conteúdo'},{id:'moderacao-social',icone:'⚖️',rotulo:'Moderação Social',href:'/moderacao-social'},{id:'jornal-editorial',icone:'🗞️',rotulo:'Redação do Jornal',href:'/jornal'}];if(perfil.cargo==='administrador'){itens.push({id:'admin-profissoes',icone:'💼',rotulo:'Gestão de Profissões',href:'/admin-profissoes'});itens.push({id:'admin-temporadas',icone:'🍂',rotulo:'Gestão de Temporadas',href:'/temporadas'})}return[...gruposBase,{titulo:'Gestão',itens}]},[perfil])
  function abrirItem(item){setAberta(false);window.setTimeout(()=>navegar(item),50)}
  const nome=perfil.nome_personagem||perfil.usuario
  return <><button type="button" className="cb-sidebar-toggle" onClick={()=>setAberta(v=>!v)} aria-label={aberta?'Fechar menu':'Abrir menu'} aria-expanded={aberta}>{aberta?'✕':'☰'}</button>{aberta&&<div className="cb-sidebar-overlay" onClick={()=>setAberta(false)} role="presentation"/>}<aside className={`cb-sidebar-global ${aberta?'cb-sidebar-aberta':''}`} aria-hidden={!aberta&&window.innerWidth<=900}><header className="cb-sidebar-perfil"><div className="cb-sidebar-avatar">{perfil.avatar_url?<FotoGaleria url={perfil.avatar_url} alt={nome}/>:<span>👤</span>}</div><div><small>Estudante</small><strong>{nome}</strong><span>{perfil.tribo||'Sem tribo'} · Nível {perfil.nivel||1}</span></div></header><nav className="cb-sidebar-nav">{grupos.map(g=><section key={g.titulo}><h3>{g.titulo}</h3>{g.itens.map(i=><button key={i.id} type="button" className={paginaAtual===i.id?'cb-sidebar-item cb-sidebar-item-ativo':'cb-sidebar-item'} onClick={()=>abrirItem(i)}><span>{i.icone}</span><strong>{i.rotulo}</strong></button>)}</section>)}</nav><footer className="cb-sidebar-footer"><span>Castelobruxo</span><small>Conhecer · Respeitar · Proteger</small></footer></aside></>
}
