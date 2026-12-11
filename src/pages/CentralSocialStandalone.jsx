import { useMemo, useState } from 'react'
import MuralComunidade from './MuralComunidadeStandalone'
import ComunidadeSocial from './ComunidadeSocialStandalone'
import ChatPrivado from './ChatPrivadoStandalone'
import Servidores from './ServidoresStandalone'
import Notificacoes from './NotificacoesPresencaStandalone'
import '../styles/central-social-app.css'

const secoes = [
  { id: 'mural', rotulo: 'Início', icone: '⌂', url: '/mural?embutido=1' },
  { id: 'comunidade', rotulo: 'Pessoas', icone: '◎', url: '/comunidade?embutido=1' },
  { id: 'chat', rotulo: 'Mensagens', icone: '◌', url: '/chat?embutido=1' },
  { id: 'servidores', rotulo: 'Grupos', icone: '▦', url: '/servidores?embutido=1' },
  { id: 'notificacoes', rotulo: 'Alertas', icone: '◇', url: '/notificacoes?embutido=1' },
  { id: 'perfil', rotulo: 'Perfil', icone: '◉', url: '/?pagina=perfil-publico&embutido=1' },
]

export default function CentralSocialStandalone() {
  const [ativa, setAtiva] = useState('mural')
  const secao = useMemo(() => secoes.find((item) => item.id === ativa) ?? secoes[0], [ativa])
  const Pagina = { mural: MuralComunidade, comunidade: ComunidadeSocial, chat: ChatPrivado, servidores: Servidores, notificacoes: Notificacoes }[ativa]
  function abrirSecao(item) {
    if (item.id === 'perfil') { window.location.assign('/?pagina=perfil-publico'); return }
    setAtiva(item.id)
  }

  return (
    <main className="cb-social-app">
      <aside className="cb-social-app-lateral">
        <button className="cb-social-marca" type="button" onClick={() => window.location.assign('/')}>
          <span>✦</span>
          <div><strong>Castelobruxo</strong><small>Central Social</small></div>
        </button>

        <nav aria-label="Navegação social">
          {secoes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={ativa === item.id ? 'ativo' : ''}
              onClick={() => abrirSecao(item)}
            >
              <span>{item.icone}</span>
              <strong>{item.rotulo}</strong>
            </button>
          ))}
        </nav>

        <button className="cb-social-voltar" type="button" onClick={() => window.location.assign('/')}>
          ← Voltar ao portal
        </button>
      </aside>

      <section className="cb-social-app-conteudo">
        <header className="cb-social-app-topo">
          <div>
            <small>Central Social</small>
            <h1>{secao.rotulo}</h1>
          </div>
          <div className="cb-social-topo-acoes"><button type="button" onClick={() => window.location.assign('/')}>Portal</button><button type="button" onClick={() => setAtiva('notificacoes')} aria-label="Abrir notificações">◇</button></div>
        </header>

        <div className="cb-social-frame-wrap cb-social-conteudo-direto">
          {Pagina && <Pagina key={ativa}/>}
        </div>
      </section>

      <nav className="cb-social-app-inferior" aria-label="Navegação social móvel">
        {secoes.map((item) => (
          <button
            key={item.id}
            type="button"
            className={ativa === item.id ? 'ativo' : ''}
            onClick={() => abrirSecao(item)}
          >
            <span>{item.icone}</span>
            <small>{item.rotulo}</small>
          </button>
        ))}
      </nav>
    </main>
  )
}
