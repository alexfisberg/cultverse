// Worker com Cron Trigger: uma vez por dia, verifica na Sanity se algum conteúdo
// agendado passou a valer nas últimas 24h. Se sim, chama o deploy hook do Cloudflare Pages
// para o site ser reconstruído e o texto aparecer. Nos outros dias, não gasta build.
interface Env { DEPLOY_HOOK: string; SANITY_PROJECT_ID?: string }

export default {
  async scheduled(_e: ScheduledController, env: Env) {
    const projeto = env.SANITY_PROJECT_ID || '9l6j8whf'
    const q = encodeURIComponent('count(*[_type == "conteudo" && dataPublicacao > $desde && dataPublicacao <= now()])')
    const desde = encodeURIComponent(JSON.stringify(new Date(Date.now() - 24 * 3600e3).toISOString()))
    const r = await fetch(`https://${projeto}.apicdn.sanity.io/v2026-11-01/data/query/production?query=${q}&$desde=${desde}`)
    const {result} = (await r.json()) as {result: number}
    if (result > 0) await fetch(env.DEPLOY_HOOK, {method: 'POST'})
    console.log('[agendador]', result, 'conteúdo(s) novo(s)')
  },
}
