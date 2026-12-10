// Busca o conteúdo na Sanity durante a construção do site.
// Se a Sanity ainda estiver vazia (ou fora do ar), usa o conteúdo de reserva em src/data,
// para o site nunca sair do ar sem conteúdo.
import {createClient} from '@sanity/client'
import {createImageUrlBuilder} from '@sanity/image-url'
import * as reserva from '../data/reserva'

export type Eixo = 'arquetipos' | 'mitos-ciclos' | 'psique-sombra'
export type Formato = 'ensaio' | 'nota' | 'visual' | 'video'
export interface Termo { nome: string; slug: string; simboliza?: string; descricao?: string; resumo?: string; tradicao?: string }
export interface Imagem { url: string; alt: string; legenda?: string; credito?: string }
export interface Conteudo {
  id: string; slug: string; formato: Formato; titulo: string; resumo: string; eixo: Eixo
  capa?: Imagem; videoCapa?: string; video?: {url: string; legenda?: string}; galeria?: Imagem[]
  palavras: Termo[]; personagens: Termo[]; data: string; corpo?: any[]; perguntaFinal?: string
  proximoPasso: 'questionario' | 'codigo-arcana' | 'whatsapp' | 'newsletter'; destaqueHome?: boolean
  instagram?: string[]; relacionadosIds?: string[]; minutos?: number
}

export const EIXO: Record<Eixo, string> = {arquetipos: 'Arquétipos', 'mitos-ciclos': 'Mitos & Símbolos', 'psique-sombra': 'Psique & Sombra'}
export const FORMATO: Record<Formato, string> = {ensaio: 'Ensaio', nota: 'Nota', visual: 'Ensaio visual', video: 'Vídeo'}

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || '9l6j8whf'
const client = createClient({projectId, dataset: 'production', apiVersion: '2026-11-01', useCdn: false})
const builder = createImageUrlBuilder(client)

function imagem(src: any, w = 1200): Imagem | undefined {
  if (!src?.asset) return undefined
  return {url: builder.image(src).width(w).auto('format').fit('max').url(), alt: src.alt || '', legenda: src.legenda, credito: src.credito}
}

function minutos(corpo: any[] = []) {
  const palavras = corpo.flatMap((b) => (b.children || []).map((c: any) => c.text || '')).join(' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(palavras / 200))
}

function normalizar(d: any): Conteudo {
  const corpo = (d.corpo || []).map((b: any) => {
    if (b._type === 'imagemComAlt') return {...b, imagem: imagem(b, 1400)}
    if (b._type === 'galeria') return {...b, imagens: (b.imagens || []).map((i: any) => imagem(i, 900))}
    return b
  })
  return {
    id: d._id, slug: d.slug, formato: d.formato, titulo: d.titulo, resumo: d.resumo, eixo: d.eixo,
    capa: imagem(d.capa), videoCapa: d.videoCapa, video: d.video,
    galeria: d.galeria?.imagens?.map((i: any) => imagem(i, 900)),
    palavras: d.palavras || [], personagens: d.personagens || [], data: d.dataPublicacao,
    corpo, perguntaFinal: d.perguntaFinal, proximoPasso: d.proximoPasso || 'questionario',
    destaqueHome: d.destaqueHome, instagram: d.instagram || [], relacionadosIds: d.relacionadosIds || [], minutos: minutos(d.corpo),
  }
}

const PUBLICADO = `_type == "conteudo" && defined(slug.current) && dataPublicacao <= now()`
const CAMPOS = `_id, formato, titulo, "slug": slug.current, resumo, eixo, capa, "videoCapa": videoCapa.asset->url, video,
  galeria, dataPublicacao, corpo[]{..., markDefs[]{..., _type == "linkInterno" => {"slug": ref->slug.current}}}, perguntaFinal, proximoPasso, destaqueHome, instagram,
  "relacionadosIds": relacionados[]._ref,
  "palavras": palavrasChave[]->{nome, "slug": slug.current},
  "personagens": personagens[]->{nome, "slug": slug.current, simboliza}`

let cache: Promise<{conteudos: Conteudo[]; palavras: Termo[]; personagens: Termo[]; fixados: string[]; fonte: 'sanity' | 'reserva'}> | null = null

export function acervo() {
  if (!cache) cache = carregar()
  return cache
}

async function carregar() {
  try {
    const r = await client.fetch(`{
      "conteudos": *[${PUBLICADO}] | order(dataPublicacao desc){ ${CAMPOS} },
      "palavras": *[_type == "palavraChave" && defined(slug.current)] | order(nome asc){nome, "slug": slug.current, descricao},
      "personagens": *[_type == "personagem" && defined(slug.current)] | order(nome asc){nome, "slug": slug.current, simboliza, resumo, tradicao},
      "fixados": *[_id == "acervoDestaques"][0].fixados[]._ref
    }`)
    if (r?.conteudos?.length) {
      return {conteudos: r.conteudos.map(normalizar), palavras: r.palavras || [], personagens: r.personagens || [], fixados: r.fixados || [], fonte: 'sanity' as const}
    }
    console.warn('[cultVERSE] Sanity sem conteúdo publicado: usando o conteúdo de reserva.')
  } catch (e: any) {
    console.warn('[cultVERSE] Sanity indisponível (' + (e?.message || e) + '): usando o conteúdo de reserva.')
  }
  return {conteudos: reserva.conteudos, palavras: reserva.palavras, personagens: reserva.personagens, fixados: reserva.fixados, fonte: 'reserva' as const}
}

export async function destaques() {
  const {conteudos, fixados} = await acervo()
  const porId = new Map(conteudos.map((c) => [c.id, c]))
  const escolhidos = fixados.map((id) => porId.get(id)).filter(Boolean) as Conteudo[]
  for (const c of conteudos) { if (escolhidos.length >= 3) break; if (!escolhidos.includes(c) && c.formato !== 'nota') escolhidos.push(c) }
  return escolhidos.slice(0, 3)
}

export async function relacionados(c: Conteudo) {
  const {conteudos} = await acervo()
  const manuais = (c.relacionadosIds || []).map((id) => conteudos.find((x) => x.id === id)).filter(Boolean) as Conteudo[]
  if (manuais.length) return manuais.slice(0, 3)
  const slugs = new Set(c.palavras.map((p) => p.slug))
  return conteudos.filter((x) => x.id !== c.id && (x.eixo === c.eixo || x.palavras.some((p) => slugs.has(p.slug)))).slice(0, 3)
}

export function dataExtensa(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo'})
}

// Moldura de cada cartão do acervo, alternando para o mosaico não ficar repetitivo
export function moldura(c: Conteudo, i: number): 'carta' | 'estrelas' | 'portal' | 'sol' | 'escura' {
  if (c.formato === 'video') return 'escura'
  if (c.formato === 'visual') return 'portal'
  return i % 2 === 0 ? 'sol' : 'estrelas'
}
