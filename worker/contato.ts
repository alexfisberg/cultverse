// POST /api/contato  {nome, email, whatsapp, assunto, mensagem, site (isca), consentimento}
// Com BREVO_API_KEY, envia a mensagem para EMAIL_CONTATO (a Anna) via e-mail transacional do Brevo.
import {type Env, json, emailValido, lerJson, mesmaOrigem, brevo} from './util'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]!)
const corta = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)

export async function contato(request: Request, env: Env): Promise<Response> {
  if (!mesmaOrigem(request)) return json({ok: false}, 403)
  const d = await lerJson(request, 10_000)
  if (!d) return json({ok: false, erro: 'formato'}, 400)
  if (d.site) return json({ok: true})
  const nome = corta(d.nome, 120), mensagem = corta(d.mensagem, 5000), assunto = corta(d.assunto, 60) || 'Contato'
  if (!nome || !mensagem || !emailValido(d.email) || !d.consentimento) return json({ok: false, erro: 'campos'}, 400)
  const whats = corta(d.whatsapp, 40)

  if (!env.BREVO_API_KEY || !env.EMAIL_CONTATO) {
    console.log('[contato:teste]', assunto, nome.length, mensagem.length)
    return json({ok: true, modo: 'teste'})
  }
  try {
    await brevo(env, '/smtp/email', {
      sender: {name: 'Site cultVERSE', email: env.EMAIL_REMETENTE || env.EMAIL_CONTATO},
      to: [{email: env.EMAIL_CONTATO}],
      replyTo: {email: d.email, name: nome},
      subject: `[Site] ${assunto}: ${nome}`,
      htmlContent: `<p><strong>${esc(nome)}</strong> &lt;${esc(d.email)}&gt;${whats ? ' · WhatsApp ' + esc(whats) : ''}</p><p><strong>Assunto:</strong> ${esc(assunto)}</p><p>${esc(mensagem).replace(/\n/g, '<br>')}</p>`,
    })
    return json({ok: true})
  } catch (e) {
    console.error('[contato]', e)
    return json({ok: false}, 502)
  }
}
