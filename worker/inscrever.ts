// POST /api/inscrever  {email, site (isca), lista, extra}
// Com BREVO_API_KEY configurada, cria/atualiza o contato na lista certa do Brevo.
// Sem a chave (fase de testes), só registra no log e responde ok.
import {type Env, json, emailValido, lerJson, mesmaOrigem, brevo} from './util'

const LISTAS = ['newsletter', 'codigo-arcana', 'clube', 'questionario']

export async function inscrever(request: Request, env: Env): Promise<Response> {
  if (!mesmaOrigem(request)) return json({ok: false}, 403)
  const d = await lerJson(request, 10_000)
  if (!d) return json({ok: false, erro: 'formato'}, 400)
  if (d.site) return json({ok: true}) // robô preencheu a isca: fingimos sucesso
  if (!emailValido(d.email)) return json({ok: false, erro: 'email'}, 400)
  const lista = LISTAS.includes(d.lista) ? d.lista : 'newsletter'
  const extra = String(d.extra || '').slice(0, 120)

  if (!env.BREVO_API_KEY) {
    console.log('[inscrever:teste]', lista, extra)
    return json({ok: true, modo: 'teste'})
  }
  // BREVO_LISTAS: JSON com o id de cada lista no Brevo, ex. {"newsletter":3,"codigo-arcana":4,"clube":5,"questionario":6}
  const ids = JSON.parse(env.BREVO_LISTAS || '{}')
  const listId = Number(ids[lista] || ids.newsletter)
  try {
    await brevo(env, '/contacts', {
      email: d.email.trim().toLowerCase(), updateEnabled: true,
      listIds: listId ? [listId] : undefined,
      attributes: extra ? {ORIGEM: lista, CAMINHO: extra} : {ORIGEM: lista},
    })
    return json({ok: true})
  } catch (e) {
    console.error('[inscrever]', e)
    return json({ok: false}, 502)
  }
}
