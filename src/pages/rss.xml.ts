// Feed RSS dos conteúdos publicados (para leitores de feed e automações de e-mail)
import type {APIRoute} from 'astro'
import {acervo} from '../lib/conteudo'

const esc = (t = '') => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const GET: APIRoute = async ({site}) => {
  const base = (site?.toString() || 'https://cultverse.alexfisberg.workers.dev/').replace(/\/$/, '')
  const {conteudos} = await acervo()
  const itens = conteudos.slice(0, 30).map((c) => `
    <item>
      <title>${esc(c.titulo)}</title>
      <link>${base}/conteudos/${c.slug}</link>
      <guid isPermaLink="true">${base}/conteudos/${c.slug}</guid>
      <pubDate>${new Date(c.data).toUTCString()}</pubDate>
      <category>${esc(c.categoria.nome)}</category>
      <description>${esc(c.resumo)}</description>${c.capa ? `
      <enclosure url="${esc(c.capa.url.startsWith('http') ? c.capa.url : base + c.capa.url)}" type="image/jpeg" length="0" />` : ''}
    </item>`).join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>cultVERSE</title>
    <link>${base}</link>
    <description>Mitos e símbolos para compreender o que você vive.</description>
    <language>pt-BR</language>${itens}
  </channel>
</rss>`
  return new Response(xml, {headers: {'Content-Type': 'application/rss+xml; charset=utf-8'}})
}
