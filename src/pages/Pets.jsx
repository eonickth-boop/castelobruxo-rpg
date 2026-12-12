import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../services/supabase'
import '../styles/pets.css'
import '../styles/companheiros-vivos.css'

const falasPorEspecie = {
  'arara azul': [
    'O céu está bonito hoje. Vamos explorar?',
    'Ouvi algo interessante perto da floresta.',
    'Gosto quando você volta para me visitar.',
  ],
  'coruja das matas': [
    'A noite guarda segredos para quem sabe observar.',
    'A biblioteca parece especialmente silenciosa hoje.',
    'Conhecimento também é uma forma de proteção.',
  ],
  'jabuti ancestral': [
    'Nem todo caminho precisa ser percorrido depressa.',
    'As raízes antigas contam histórias importantes.',
    'Descansar também faz parte da jornada.',
  ],
  'lagarto esmeralda': [
    'Senti uma energia diferente perto dos cristais.',
    'Vamos procurar um lugar ensolarado?',
    'Algo brilhou ali. Você viu?',
  ],
  'raposa do mato': [
    'Tenho certeza de que existe um atalho por aqui.',
    'Hoje parece um bom dia para uma aventura.',
    'Eu ouvi passos, mas não eram os seus.',
  ],
  'sapo encantado': [
    'A umidade está perfeita para novos experimentos.',
    'Talvez exista algo raro perto do lago.',
    'Croac... isso significa que senti sua falta.',
  ],
  'tucano amazonico': [
    'A floresta parece diferente hoje.',
    'Ouvi algo perto da biblioteca...',
    'Vamos explorar?',
  ],
}

function normalizar(valor = '') {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function falasDoPet(registro) {
  const especie = normalizar(registro?.pets?.especie || '')
  const chave = Object.keys(falasPorEspecie).find((item) =>
    especie.includes(item),
  )

  return falasPorEspecie[chave] || [
    'Que bom ver você novamente.',
    'Vamos descobrir algo novo hoje?',
    'Estou feliz por estar ao seu lado.',
  ]
}

function formatarData(data) {
  if (!data) return 'Data não informada'

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
  }).format(new Date(data))
}

const selecaoPetUsuario = `
  id,
  usuario_id,
  pet_id,
  nome_personalizado,
  equipado,
  nivel,
  experiencia,
  afinidade,
  fome,
  felicidade,
  energia,
  humor,
  idade,
  personalidade,
  historia,
  ultima_interacao,
  adquirido_em,
  atualizado_em,
  pets (
    id,
    nome,
    especie,
    descricao,
    imagem_url,
    raridade,
    historia_base,
    personalidade_base
  )
`

export default function Pets({
  perfil,
  onVoltar,
  onAbrirPet,
}) {
  const [catalogo, setCatalogo] = useState([])
  const [meusPets, setMeusPets] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [processandoId, setProcessandoId] = useState(null)
  const [mensagem, setMensagem] = useState('')
  const [filtro, setFiltro] = useState(null)
  const [fala, setFala] = useState('')

  useEffect(() => {
    carregarDados()
  }, [perfil?.id])

  async function carregarDados() {
    if (!perfil?.id) return

    setCarregando(true)
    setMensagem('')

    const [respostaCatalogo, respostaUsuario] = await Promise.all([
      supabase
        .from('pets')
        .select(`
          id,
          nome,
          especie,
          descricao,
          imagem_url,
          raridade,
          nivel,
          afinidade,
          ativo,
          historia_base,
          personalidade_base,
          criado_em
        `)
        .eq('ativo', true)
        .order('nome', { ascending: true }),

      supabase
        .from('pets_usuarios')
        .select(selecaoPetUsuario)
        .eq('usuario_id', perfil.id)
        .order('equipado', { ascending: false })
        .order('adquirido_em', { ascending: true }),
    ])

    if (respostaCatalogo.error) {
      console.error(respostaCatalogo.error)
      setMensagem('Não foi possível carregar o catálogo de pets.')
    }

    if (respostaUsuario.error) {
      console.error(respostaUsuario.error)
      setMensagem('Não foi possível carregar seus companheiros.')
    }

    const registros = respostaUsuario.data ?? []

    setCatalogo(respostaCatalogo.data ?? [])
    setMeusPets(registros)

    const ativo = registros.find((registro) => registro.equipado)
    if (ativo) {
      const opcoes = falasDoPet(ativo)
      setFala(opcoes[Math.floor(Math.random() * opcoes.length)])
    }

    setCarregando(false)
  }

  const idsAdotados = useMemo(
    () => new Set(meusPets.map((registro) => registro.pet_id)),
    [meusPets],
  )

  const companheiroAtivo = useMemo(
    () => meusPets.find((registro) => registro.equipado) ?? null,
    [meusPets],
  )

  const aba = filtro ?? (meusPets.length ? 'meus' : 'disponiveis')
  const petsExibidos = aba === 'meus'
    ? meusPets.map((registro) => ({
        pet: registro.pets ?? { id: registro.pet_id, nome: 'Companheiro' },
        registro,
      }))
    : catalogo.filter((pet) => !idsAdotados.has(pet.id)).map((pet) => ({ pet }))

  const cuidado = companheiroAtivo && [
    { valor: companheiroAtivo.energia ?? 100, limite: 25, dica: 'Está com pouca energia. Use Cuidar na ficha para recuperar energia.' },
    { valor: companheiroAtivo.fome ?? 100, limite: 30, dica: 'Está com fome. Use Alimentar na ficha.' },
    { valor: companheiroAtivo.felicidade ?? 100, limite: 35, dica: 'Está desanimado. Use Brincar na ficha.' },
  ].find(({ valor, limite }) => valor < limite)

  async function adotarPet(pet) {
    if (processandoId || idsAdotados.has(pet.id) || !pet.ativo) return
    setProcessandoId(pet.id)
    setMensagem('')

    const deveEquipar = meusPets.length === 0

    const { data, error } = await supabase
      .from('pets_usuarios')
      .insert({
        usuario_id: perfil.id,
        pet_id: pet.id,
        nome_personalizado: pet.nome,
        equipado: deveEquipar,
        nivel: 1,
        experiencia: 0,
        afinidade: 0,
        fome: 100,
        felicidade: 100,
        energia: 100,
        humor: 'curioso',
        ultima_interacao: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      })
      .select(selecaoPetUsuario)
      .single()

    if (error) {
      setMensagem(error.message || 'Não foi possível adotar o pet.')
      setProcessandoId(null)
      return
    }

    setMeusPets((estadoAtual) => [...estadoAtual, data])
    setFiltro('meus')
    if (data.equipado) reagirAoClique(data)
    setMensagem(`${pet.nome} foi adotado com sucesso.`)
    setProcessandoId(null)
  }

  async function equiparPet(registro) {
    if (processandoId || registro.equipado) return
    setProcessandoId(registro.id)
    setMensagem('')

    const { error } = await supabase.rpc('equipar_companheiro', { p_registro_id: registro.id })

    if (error) {
      setMensagem('Não foi possível equipar este pet.')
      setProcessandoId(null)
      return
    }

    const data = { ...registro, equipado: true }
    setMeusPets((estadoAtual) =>
      estadoAtual.map((item) =>
        item.id === data.id
          ? data
          : { ...item, equipado: false },
      ),
    )

    const opcoes = falasDoPet(data)
    setFala(opcoes[Math.floor(Math.random() * opcoes.length)])
    setMensagem(
      `${data.nome_personalizado || data.pets?.nome} agora acompanha você.`,
    )
    setProcessandoId(null)
  }

  function reagirAoClique(registro) {
    const opcoes = falasDoPet(registro)
    const novaFala = opcoes[Math.floor(Math.random() * opcoes.length)]
    setFala(novaFala)
  }

  return (
    <main className="pets-page">
      <button type="button" className="pets-voltar" onClick={onVoltar}>
        ← Voltar
      </button>

      <header className="pets-hero">
        <h1>Companheiros</h1>
        <span>
          Adote, cuide e crie vínculos com as criaturas de Castelobruxo.
        </span>

        <div className="pets-resumo">
          <article>
            <small>Companheiros</small>
            <strong>{meusPets.length}</strong>
          </article>

          <article>
            <small>Catálogo</small>
            <strong>{catalogo.length}</strong>
          </article>

          <article>
            <small>Companheiro ativo</small>
            <strong className="pets-resumo-nome">
              {companheiroAtivo
                ? companheiroAtivo.nome_personalizado ||
                  companheiroAtivo.pets?.nome
                : 'Nenhum'}
            </strong>
          </article>
        </div>
      </header>

      {mensagem && <p className="pets-mensagem" role="status">{mensagem}</p>}

      {companheiroAtivo && (
        <section className="pet-ativo pet-ativo-vivo">
          <button
            type="button"
            className="pet-vivo-imagem pet-movimento-respirar"
            onClick={() => reagirAoClique(companheiroAtivo)}
            aria-label="Interagir com o companheiro"
          >
            {companheiroAtivo.pets?.imagem_url ? (
              <img
                src={companheiroAtivo.pets.imagem_url}
                alt={
                  companheiroAtivo.nome_personalizado ||
                  companheiroAtivo.pets?.nome
                }
              />
            ) : (
              <span>🐾</span>
            )}
          </button>

          <div className="pet-ativo-dados">
            <p>Companheiro ativo</p>
            <h2>
              {companheiroAtivo.nome_personalizado ||
                companheiroAtivo.pets?.nome}
            </h2>

            <span>
              {companheiroAtivo.pets?.especie} ·{' '}
              {companheiroAtivo.pets?.raridade || 'Comum'} ·{' '}
              Humor: {companheiroAtivo.humor || 'curioso'}
            </span>

            {fala && (
              <blockquote className="pet-fala">
                “{fala}”
              </blockquote>
            )}

            <div className="pet-barras">
              <Barra titulo="Afinidade" valor={companheiroAtivo.afinidade} />
              <Barra titulo="Energia" valor={companheiroAtivo.energia ?? 100} />
              <Barra titulo="Saciedade" valor={companheiroAtivo.fome} />
              <Barra titulo="Felicidade" valor={companheiroAtivo.felicidade} />
            </div>

            {cuidado && <p className="pet-cuidado-dica">{cuidado.dica}</p>}
            <div className="pet-ativo-acoes">
              <button
                type="button"
                onClick={() => onAbrirPet(companheiroAtivo)}
              >
                Cuidados e ficha
              </button>

              <button
                type="button"
                onClick={() => reagirAoClique(companheiroAtivo)}
              >
                Conversar
              </button>
            </div>
          </div>
        </section>
      )}

      <section className="pets-controles">
        <div>
          <h2>{aba === 'meus' ? 'Meus companheiros' : 'Adoção'}</h2>
        </div>

        <div className="pets-filtros">
          {[
            ['meus', 'Meus companheiros'],
            ['disponiveis', 'Adoção'],
          ].map(([id, rotulo]) => (
            <button
              key={id}
              type="button"
              className={aba === id ? 'pets-filtro-ativo' : ''}
              aria-pressed={aba === id}
              onClick={() => setFiltro(id)}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </section>

      {carregando ? (
        <p className="pets-vazio">Carregando companheiros...</p>
      ) : petsExibidos.length === 0 ? (
        <p className="pets-vazio">
          {aba === 'meus' ? 'Você ainda não adotou um companheiro.' : 'Nenhum companheiro disponível para adoção.'}
        </p>
      ) : (
        <section className="pets-grade">
          {petsExibidos.map(({ pet, registro }) => {

            return (
              <article
                key={pet.id}
                className={`pet-card ${
                  registro?.equipado ? 'pet-card-ativo' : ''
                }`}
              >
                <div className="pet-card-icone pet-card-imagem pet-movimento-suave">
                  {pet.imagem_url ? (
                    <img src={pet.imagem_url} alt={pet.nome} />
                  ) : (
                    <span>🐾</span>
                  )}
                </div>

                <div className="pet-card-conteudo">
                  <small>{pet.especie}</small>
                  <h3>
                    {registro?.nome_personalizado || pet.nome}
                  </h3>
                  <p>
                    {pet.descricao ||
                      'Companheiro de Castelobruxo.'}
                  </p>

                  {registro ? (
                    <div className="pet-card-estatisticas">
                      <span>Nível {registro.nivel}</span>
                      <span>Afinidade {registro.afinidade}%</span>
                      <span>
                        Adotado em{' '}
                        {formatarData(registro.adquirido_em)}
                      </span>
                    </div>
                  ) : (
                    <div className="pet-card-estatisticas">
                      <span>{pet.raridade || 'Comum'}</span>
                      <span>Disponível para adoção</span>
                    </div>
                  )}
                </div>

                <div className="pet-card-acoes">
                  {!registro ? (
                    <button
                      type="button"
                      onClick={() => adotarPet(pet)}
                      disabled={Boolean(processandoId)}
                    >
                      {processandoId === pet.id
                        ? 'Adotando...'
                        : 'Adotar'}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onAbrirPet(registro)}
                      >
                        Ver ficha
                      </button>

                      {!registro.equipado && (
                        <button
                          type="button"
                          onClick={() => equiparPet(registro)}
                          disabled={Boolean(processandoId)}
                        >
                          Escolher como ativo
                        </button>
                      )}
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      )}
    </main>
  )
}

function Barra({ titulo, valor }) {
  const numero = Math.max(0, Math.min(100, Number(valor || 0)))

  return (
    <div className="pet-barra">
      <div>
        <span>{titulo}</span>
        <strong>{numero}%</strong>
      </div>
      <div className="pet-barra-trilho">
        <span style={{ width: `${numero}%` }} />
      </div>
    </div>
  )
}
