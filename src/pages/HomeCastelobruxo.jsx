import FotoGaleria from '../components/perfil/FotoGaleria'
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import StudentDesk from '../components/studentDesk/StudentDesk'
import PainelAlunoVivo from '../components/home/PainelAlunoVivo'
import '../styles/homeCastelobruxo.css'
import '../styles/homeFinalAdjustments.css'
import '../styles/painel-escola.css'

export default function HomeCastelobruxo({
  perfil,
  carregando,
  mensagem,
  saldo,
  sair,
  carregarCarteira,
  carregarMercado,
  carregarInventario,
  setPagina,
  setMensagem,
}) {
  const [saldoAtual, setSaldoAtual] = useState(saldo)

  const nome = perfil.nome_personagem || perfil.usuario
  const cargo = perfil.cargo
    ? perfil.cargo.charAt(0).toUpperCase() + perfil.cargo.slice(1)
    : 'Aluno'

  const tribo = perfil.tribo || 'Sem tribo'

  useEffect(() => {
    let ativo = true

    async function buscarSaldo() {
      const { data, error } = await supabase
        .from('carteiras')
        .select('saldo')
        .eq('usuario_id', perfil.id)
        .maybeSingle()

      if (error) {
        console.error('Erro ao carregar saldo da Home:', error)
        return
      }

      if (ativo) setSaldoAtual(data?.saldo ?? 0)
    }

    buscarSaldo()

    return () => {
      ativo = false
    }
  }, [perfil.id])

  useEffect(() => {
    if (saldo !== null && saldo !== undefined) {
      setSaldoAtual(saldo)
    }
  }, [saldo])

  function navegar(pagina) {
    setPagina(pagina)
    setMensagem('')
  }

  const atalhosEscola = [
    ['Aulas', 'Disciplinas e atividades', '✦', 'aulas'],
    ['Mapa', 'Locais de Castelobruxo', '⌖', 'mapa-interativo'],
    ['Biblioteca', 'Leituras e empréstimos', '▤', 'biblioteca'],
    ['Missões', 'Objetivos e recompensas', '◇', 'missoes'],
  ]

  return (
    <main className="cb-home cb-painel-escola">
      <section className="cb-painel-capa" aria-labelledby="cb-painel-nome">
        <div className="cb-painel-marca">
          <img src="/assets/logo/castelobruxo-logo.png" alt="" />
          <span>Castelobruxo</span>
        </div>
        <div className="cb-painel-identidade">
          <div className="cb-painel-avatar">
            {perfil.avatar_url ? (
              <FotoGaleria url={perfil.avatar_url} alt={nome} />
            ) : (
              <span aria-hidden="true">{nome.slice(0, 1).toUpperCase()}</span>
            )}
          </div>

          <div>
            <p className="cb-painel-rotulo">Bem-vindo de volta</p>
            <h1 id="cb-painel-nome">{nome}</h1>
            <strong>{cargo} · {tribo}</strong>
          </div>
        </div>
      </section>

      <nav className="cb-painel-atalhos" aria-label="Atalhos da escola">
        {atalhosEscola.map(([titulo, descricao, simbolo, destino]) => (
          <button key={destino} type="button" onClick={() => navegar(destino)}>
            <span aria-hidden="true">{simbolo}</span>
            <div><strong>{titulo}</strong><small>{descricao}</small></div>
          </button>
        ))}
      </nav>

      <PainelAlunoVivo
        perfil={perfil}
        saldo={saldoAtual}
        navegar={navegar}
      />

      <section className="cb-home-mesa-area">
        <header className="cb-home-secao-cabecalho">
          <div>
            <h2>Mesa do estudante</h2>
          </div>
        </header>

        <div className="cb-home-mesa-moldura">
          <StudentDesk
            carregando={carregando}
            onBanco={carregarCarteira}
            onMercado={carregarMercado}
            onInventario={carregarInventario}
            onBiblioteca={() => navegar('biblioteca')}
            onDiario={() => navegar('diario-personagem')}
            onAvisos={() => navegar('quadro-avisos')}
            onPerfil={() => navegar('perfil-publico')}
            onAcademico={() => navegar('aulas')}
            onPets={() => navegar('pets')}
            onMapa={() => navegar('mapa-interativo')}
            onMissoes={() => navegar('missoes')}
            onEventos={() => navegar('eventos')}
            onCorreio={() => navegar('correio-magico')}
            usuarioId={perfil.id}
          />
        </div>
      </section>

      <footer className="cb-painel-rodape">
        <button type="button" onClick={() => navegar('quadro-avisos')}>Quadro de avisos</button>
        {mensagem && (
          <p className="cb-home-mensagem">{mensagem}</p>
        )}

        <button
          type="button"
          className="cb-home-sair"
          onClick={sair}
        >
          Sair
        </button>
      </footer>
    </main>
  )
}
