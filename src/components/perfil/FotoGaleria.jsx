import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase'

export const BUCKET_GALERIA = 'galeria-perfil-privada'
export const BUCKET_PERFIL = 'midias-perfis'

export function useMidiaModerada(url) {
  const [resolvida, setResolvida] = useState({ origem: null, url: null })
  const bucket = [BUCKET_GALERIA, BUCKET_PERFIL].find(b=>url?.includes(`/storage/v1/object/public/${b}/`))
  useEffect(() => {
    let ativo = true
    if (!bucket) return undefined
    async function carregar() {
      const marcador = `/storage/v1/object/public/${bucket}/`
      const caminho = decodeURIComponent(url.split(marcador)[1])
      const { data, error } = await supabase.storage.from(bucket).createSignedUrl(caminho, 300)
      if (ativo) setResolvida({ origem:url, url:error ? null : data?.signedUrl ?? null })
    }
    const atualizar=()=>carregar().catch(()=>{if(ativo)setResolvida({origem:url,url:null})})
    atualizar()
    const timer=window.setInterval(atualizar,240000)
    return () => { ativo = false; window.clearInterval(timer) }
  }, [url,bucket])
  return bucket ? (resolvida.origem===url ? resolvida.url : null) : (url || null)
}

export default function FotoGaleria({ url, alt = '', ...props }) {
  const resolvida = useMidiaModerada(url)
  return resolvida ? <img src={resolvida} alt={alt} {...props}/> : <span role="img" aria-label={alt || 'Imagem indisponível'}>✧</span>
}
