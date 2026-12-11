// Worker da cultVERSE: serve o site (arquivos de dist/), os formulários em /api/*
// e, uma vez por dia, publica os conteúdos agendados.
import {type Env, json} from './util'
import {inscrever} from './inscrever'
import {contato} from './contato'
import {enviarNovidades} from './novidades'
import {admin} from './admin'

const ROTAS: Record<string, (r: Request, e: Env) => Promise<Response>> = {'/api/inscrever': inscrever, '/api/contato': contato}

export default {
  async fetch(request, env) {
    const {pathname} = new URL(request.url)
    const rota = ROTAS[pathname]
    if (rota) return request.method === 'POST' ? rota(request, env) : json({ok: false}, 405)
    if (pathname.startsWith('/api/admin/')) return admin(request, env)
    return env.ASSETS.fetch(request)
  },

  // Dois horários (wrangler.jsonc): 06:05 reconstrói o site se houver post agendado;
  // 08:00 envia as novidades por e-mail (se ligado), quando o site já está atualizado.
  async scheduled(evento, env, ctx) {
    if (evento.cron === '0 11 * * *') return void ctx.waitUntil(enviarNovidades(env))
    if (!env.DEPLOY_HOOK_URL) return console.log('[agendador] DEPLOY_HOOK_URL não configurado')
    const projeto = env.SANITY_PROJECT_ID || '9l6j8whf'
    const q = encodeURIComponent('count(*[_type == "conteudo" && dataPublicacao > $desde && dataPublicacao <= now()])')
    const desde = encodeURIComponent(JSON.stringify(new Date(Date.now() - 24 * 3600e3).toISOString()))
    const r = await fetch(`https://${projeto}.apicdn.sanity.io/v2026-11-01/data/query/production?query=${q}&$desde=${desde}`)
    const {result} = (await r.json()) as {result: number}
    console.log('[agendador]', result, 'conteúdo(s) novo(s)')
    if (result > 0) ctx.waitUntil(fetch(env.DEPLOY_HOOK_URL, {method: 'POST'}))
  },
} satisfies ExportedHandler<Env>
