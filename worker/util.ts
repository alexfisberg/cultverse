// Utilitários compartilhados pelos formulários do Worker.
export interface Env {
  ASSETS: Fetcher
  BREVO_API_KEY?: string; BREVO_LISTAS?: string; EMAIL_CONTATO?: string; EMAIL_REMETENTE?: string
  DEPLOY_HOOK_URL?: string; SANITY_PROJECT_ID?: string
  NEWSLETTER_AUTOMATICA?: string; SITE_URL?: string
  // Admin do site
  USUARIOS: KVNamespace; SESSAO_SEGREDO?: string; ADMIN_CODIGO?: string; SANITY_TOKEN?: string
}

export const json = (dados: unknown, status = 200) =>
  new Response(JSON.stringify(dados), {status, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}})

export const emailValido = (e: unknown): e is string => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)

export async function lerJson(req: Request, limite = 1_000_000): Promise<Record<string, any> | null> {
  if (!(req.headers.get('content-type') || '').includes('application/json')) return null
  const texto = await req.text()
  if (texto.length > limite) return null
  try { return JSON.parse(texto) } catch { return null }
}

export function mesmaOrigem(req: Request) {
  const origem = req.headers.get('origin')
  return !origem || origem === new URL(req.url).origin
}

export async function brevo(env: Env, caminho: string, corpo: unknown) {
  const r = await fetch('https://api.brevo.com/v3' + caminho, {
    method: 'POST',
    headers: {'api-key': env.BREVO_API_KEY!, 'Content-Type': 'application/json', accept: 'application/json'},
    body: JSON.stringify(corpo),
  })
  // 400 "duplicate_parameter" = contato já existe: tratamos como sucesso
  if (!r.ok && r.status !== 400) throw new Error('Brevo ' + r.status)
  if (r.status === 400) { const t = await r.text(); if (!t.includes('duplicate')) throw new Error('Brevo 400 ' + t.slice(0, 200)) }
}
