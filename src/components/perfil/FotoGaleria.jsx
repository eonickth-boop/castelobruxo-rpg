import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase'

export const BUCKET_GALERIA = 'galeria-perfil-privada'

export default function FotoGaleria({ url, alt = '', ...props }) {
  const [resolvida, setResolvida] = useState(null)
  useEffect(() => {
    let ativo = true
    async function carregar() {
      const marcador = `/storage/v1/object/public/${BUCKET_GALERIA}/`
      if (!url?.includes(marcador)) { if (ativo) setResolvida(url || null); return }
      const caminho = decodeURIComponent(url.split(marcador)[1])
      const { data, error } = await supabase.storage.from(BUCKET_GALERIA).createSignedUrl(caminho, 3600)
      if (ativo) setResolvida(error ? null : data?.signedUrl ?? null)
    }
    setResolvida(null)
    carregar().catch(() => { if (ativo) setResolvida(null) })
    return () => { ativo = false }
  }, [url])
  return resolvida ? <img src={resolvida} alt={alt} {...props}/> : <span role="img" aria-label={alt || 'Imagem indisponível'}>✧</span>
}
