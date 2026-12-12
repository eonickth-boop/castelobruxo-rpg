import { useState } from 'react'
import MuralComunidade from './MuralComunidadeStandalone'
import ComunidadeSocial from './ComunidadeSocialStandalone'
import ChatPrivado from './ChatPrivadoStandalone'
import Servidores from './ServidoresStandalone'
import Notificacoes from './NotificacoesPresencaStandalone'
import '../styles/central-social-app.css'

const secoes = [
  { id: 'mural', rotulo: 'Mural', icone: '\u2302', Pagina: MuralComunidade },
  { id: 'comunidade', rotulo: 'Pessoas', icone: '\u25ce', Pagina: ComunidadeSocial },
  { id: 'chat', rotulo: 'Mensagens', icone: '\u25cc', Pagina: ChatPrivado },
  { id: 'servidores', rotulo: 'Grupos', icone: '\u25a6', Pagina: Servidores },
  { id: 'notificacoes', rotulo: 'Alertas', icone: '\u25c7', Pagina: Notificacoes },
]

export default function CentralSocialStandalone() {
  const [ativa, setAtiva] = useState(secoes[0])
  const { Pagina } = ativa

  return (
    <div className="cb-social-app">
      <header className="cb-social-app-topo">
        <div className="cb-social-marca">
          <img src="/assets/logo/castelobruxo-logo.png" alt="" />
          <h1>Central Social</h1>
        </div>
        <a className="cb-social-voltar" href="/">
          <span aria-hidden="true">{'\u2190'}</span> Portal
        </a>
      </header>

      <div className="cb-social-app-corpo">
        <nav className="cb-social-app-nav" aria-label="Central Social">
          {secoes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={ativa.id === item.id ? 'true' : undefined}
              onClick={() => setAtiva(item)}
            >
              <span aria-hidden="true">{item.icone}</span>
              <strong>{item.rotulo}</strong>
            </button>
          ))}
          <a href="/?pagina=perfil-publico">
            <span aria-hidden="true">{'\u25c9'}</span>
            <strong>Perfil</strong>
          </a>
        </nav>

        <div className="cb-social-conteudo-direto">
          <Pagina key={ativa.id} />
        </div>
      </div>
    </div>
  )
}
