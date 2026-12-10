// Gera seed/seed.ndjson a partir do conteúdo de reserva (src/data/reserva.ts).
// Uso: npx tsx scripts/gerar-seed.ts  →  depois: npm run seed  (precisa de login: npx sanity login)
import {writeFileSync, mkdirSync, copyFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {conteudos, palavras, personagens, fixados} from '../src/data/reserva'

const raiz = resolve(import.meta.dirname, '..')
mkdirSync(resolve(raiz, 'seed/images'), {recursive: true})
// Caminho relativo ao seed.ndjson: funciona em qualquer computador
const arquivo = (url: string) => { const nome = url.split('/').pop()!; copyFileSync(resolve(raiz, 'public' + url), resolve(raiz, 'seed/images', nome)); return `image@file://./images/${nome}` }
const imagem = (i?: {url: string; alt: string; legenda?: string; credito?: string}) =>
  i && {_type: 'imagemComAlt', _sanityAsset: arquivo(i.url), alt: i.alt, ...(i.legenda && {legenda: i.legenda}), ...(i.credito && {credito: i.credito})}
const ref = (_ref: string, k: number) => ({_type: 'reference', _ref, _key: 'r' + k})

const docs: any[] = []
for (const p of palavras) docs.push({_id: 'palavra-' + p.slug, _type: 'palavraChave', nome: p.nome, slug: {_type: 'slug', current: p.slug}})
for (const p of personagens) docs.push({_id: 'personagem-' + p.slug, _type: 'personagem', nome: p.nome, slug: {_type: 'slug', current: p.slug}, simboliza: p.simboliza, tradicao: p.tradicao})
for (const c of conteudos) {
  docs.push({
    _id: c.id, _type: 'conteudo', formato: c.formato, titulo: c.titulo, slug: {_type: 'slug', current: c.slug}, resumo: c.resumo, eixo: c.eixo,
    ...(c.capa && {capa: imagem(c.capa)}),
    ...(c.video && {video: {_type: 'video', url: c.video.url, legenda: c.video.legenda}}),
    ...(c.galeria && {galeria: {_type: 'galeria', imagens: c.galeria.map((g, i) => ({...imagem(g), _key: 'g' + i}))}}),
    ...(c.corpo?.length && c.formato !== 'nota' && {corpo: c.corpo}),
    ...(c.perguntaFinal && {perguntaFinal: c.perguntaFinal}),
    palavrasChave: c.palavras.map((p, i) => ref('palavra-' + p.slug, i)),
    personagens: c.personagens.map((p, i) => ref('personagem-' + p.slug, i)),
    proximoPasso: c.proximoPasso, destaqueHome: !!c.destaqueHome,
    dataPublicacao: new Date(c.data).toISOString(),
  })
}
docs.push({_id: 'acervoDestaques', _type: 'acervoDestaques', fixados: fixados.map((id, i) => ref(id, i))})
writeFileSync(resolve(raiz, 'seed/seed.ndjson'), docs.map((d) => JSON.stringify(d)).join('\n') + '\n')
console.log(docs.length, 'documentos em seed/seed.ndjson')
