// Migração: categorias e eixos editáveis.
// Cria as categorias (Ensaio, Nota, Ensaio visual, Vídeo) e os eixos padrão, se ainda não existirem,
// e liga cada conteúdo antigo a eles, a partir dos campos antigos "formato" e "eixo".
// Rodar uma vez, na pasta do projeto:  npx sanity exec scripts/migrar-categorias.ts --with-user-token
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2026-11-01'})

const CATEGORIAS = [
  {_id: 'categoria-ensaio', nome: 'Ensaio', plural: 'Ensaios', tipo: 'texto', formato: 'ensaio'},
  {_id: 'categoria-nota', nome: 'Nota', plural: 'Notas', tipo: 'nota', formato: 'nota'},
  {_id: 'categoria-visual', nome: 'Ensaio visual', plural: 'Ensaios visuais', tipo: 'imagens', formato: 'visual'},
  {_id: 'categoria-video', nome: 'Vídeo', plural: 'Vídeos', tipo: 'video', formato: 'video'},
]
const EIXOS = [
  {_id: 'eixo-arquetipos', nome: 'Arquétipos', slug: 'arquetipos', ordem: 1},
  {_id: 'eixo-mitos-ciclos', nome: 'Mitos & Símbolos', slug: 'mitos-ciclos', ordem: 2},
  {_id: 'eixo-psique-sombra', nome: 'Psique & Sombra', slug: 'psique-sombra', ordem: 3},
]

async function main() {
  const tx = client.transaction()
  for (const c of CATEGORIAS) tx.createIfNotExists({_id: c._id, _type: 'categoria', nome: c.nome, plural: c.plural, tipo: c.tipo, slug: {_type: 'slug', current: c.formato}})
  for (const e of EIXOS) tx.createIfNotExists({_id: e._id, _type: 'eixo', nome: e.nome, ordem: e.ordem, slug: {_type: 'slug', current: e.slug}})

  const docs: {_id: string; formato?: string; eixo?: string; categoria?: unknown; eixoRef?: unknown}[] =
    await client.fetch('*[_type == "conteudo"]{_id, formato, eixo, categoria, eixoRef}')
  let n = 0
  for (const d of docs) {
    const set: Record<string, unknown> = {}
    const cat = CATEGORIAS.find((c) => c.formato === (d.formato || 'ensaio'))
    const eixo = EIXOS.find((e) => e.slug === d.eixo)
    if (!d.categoria && cat) set.categoria = {_type: 'reference', _ref: cat._id}
    if (!d.eixoRef && eixo) set.eixoRef = {_type: 'reference', _ref: eixo._id}
    if (Object.keys(set).length) { tx.patch(d._id, (p) => p.set(set)); n++ }
  }
  await tx.commit()
  console.log(`Pronto: ${CATEGORIAS.length} categorias e ${EIXOS.length} eixos garantidos; ${n} conteúdo(s) atualizados.`)
}
main().catch((e) => { console.error(e); process.exit(1) })
