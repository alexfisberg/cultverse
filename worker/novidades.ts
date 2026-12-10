// Envio automático das novidades (estilo Substack): uma vez por dia, se houver conteúdo novo
// publicado nas últimas 24h, cria e dispara uma campanha no Brevo para a lista "newsletter".
// Liga com a variável NEWSLETTER_AUTOMATICA = "sim" (e BREVO_API_KEY, BREVO_LISTAS, EMAIL_REMETENTE).
import type {Env} from './util'

const esc = (t = '') => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const slugificar = (t = '') =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)

interface Post { titulo: string; slug?: string; resumo?: string; capa?: string; categoria?: string; pergunta?: string }

export async function enviarNovidades(env: Env) {
  if (env.NEWSLETTER_AUTOMATICA !== 'sim') return console.log('[novidades] envio automático desligado')
  if (!env.BREVO_API_KEY || !env.EMAIL_REMETENTE) return console.log('[novidades] falta BREVO_API_KEY ou EMAIL_REMETENTE')
  const listId = Number(JSON.parse(env.BREVO_LISTAS || '{}').newsletter)
  if (!listId) return console.log('[novidades] falta o id da lista newsletter em BREVO_LISTAS')

  const projeto = env.SANITY_PROJECT_ID || '9l6j8whf'
  const site = (env.SITE_URL || 'https://cultverse.alexfisberg.workers.dev').replace(/\/$/, '')
  const q = `*[_type == "conteudo" && !(_id in path("drafts.**")) && dataPublicacao > $desde && dataPublicacao <= now()] | order(dataPublicacao asc){
    titulo, "slug": slug.current, resumo, "capa": capa.asset->url, "categoria": categoria->nome, "pergunta": perguntaFinal}`
  const desde = new Date(Date.now() - 24 * 3600e3).toISOString()
  const url = `https://${projeto}.apicdn.sanity.io/v2026-11-01/data/query/production?query=${encodeURIComponent(q)}&$desde=${encodeURIComponent(JSON.stringify(desde))}`
  const {result: posts} = (await (await fetch(url)).json()) as {result: Post[]}
  if (!posts?.length) return console.log('[novidades] nenhum texto novo hoje')

  const link = (p: Post) => `${site}/conteudos/${p.slug || slugificar(p.titulo)}`
  const blocos = posts.map((p) => `
    <tr><td style="padding:0 0 36px">
      ${p.capa ? `<a href="${link(p)}"><img src="${p.capa}?w=1120&auto=format" width="560" alt="" style="display:block;width:100%;max-width:560px;height:auto;border:0"></a>` : ''}
      <p style="margin:18px 0 6px;font:500 12px/1.4 Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6D2831">${esc(p.categoria || 'Novo texto')}</p>
      <h2 style="margin:0 0 10px;font:600 28px/1.15 Georgia,serif;color:#171515"><a href="${link(p)}" style="color:#171515;text-decoration:none">${esc(p.titulo)}</a></h2>
      ${p.resumo ? `<p style="margin:0 0 14px;font:16px/1.6 Arial,sans-serif;color:#4a4542">${esc(p.resumo)}</p>` : ''}
      ${p.pergunta ? `<p style="margin:0 0 16px;font:italic 18px/1.4 Georgia,serif;color:#171515">${esc(p.pergunta)}</p>` : ''}
      <a href="${link(p)}" style="display:inline-block;padding:12px 22px;background:#171515;color:#F4F0E7;font:600 15px Georgia,serif;text-decoration:none;border-radius:6px">Ler na cultVERSE</a>
    </td></tr>`).join('')
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#F4F0E7">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F0E7"><tr><td align="center" style="padding:40px 16px">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">
    <tr><td style="padding:0 0 32px;text-align:center"><img src="${site}/img/logo.png" width="96" alt="cultVERSE" style="height:auto"></td></tr>
    ${blocos}
    <tr><td style="border-top:1px solid #D8D0C4;padding:20px 0 0;font:13px/1.6 Arial,sans-serif;color:#6F6862;text-align:center">
      Você recebe este e-mail porque se inscreveu em ${site.replace(/^https?:\/\//, '')}.<br>
      <a href="{{ unsubscribe }}" style="color:#6F6862">Cancelar inscrição</a>
    </td></tr>
  </table></td></tr></table></body></html>`

  const assunto = posts.length === 1 ? posts[0].titulo : `${posts.length} novos textos na cultVERSE`
  const api = (caminho: string, corpo?: unknown) => fetch('https://api.brevo.com/v3' + caminho, {
    method: 'POST', headers: {'api-key': env.BREVO_API_KEY!, 'Content-Type': 'application/json', accept: 'application/json'},
    body: corpo ? JSON.stringify(corpo) : undefined,
  })
  const r = await api('/emailCampaigns', {
    name: `Novidades ${new Date().toISOString().slice(0, 10)}`,
    subject: assunto,
    previewText: posts[0].resumo?.slice(0, 120),
    sender: {name: 'cultVERSE', email: env.EMAIL_REMETENTE},
    htmlContent: html,
    recipients: {listIds: [listId]},
  })
  if (!r.ok) return console.error('[novidades] erro ao criar campanha', r.status, await r.text())
  const {id} = (await r.json()) as {id: number}
  const envio = await api(`/emailCampaigns/${id}/sendNow`)
  console.log('[novidades] campanha', id, envio.ok ? 'enviada' : `não enviada (${envio.status})`, '·', posts.length, 'texto(s)')
}
