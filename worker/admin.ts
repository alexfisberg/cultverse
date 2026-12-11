// API do admin do site (/api/admin/*). Tudo exige sessão, menos entrar, estado e primeiro acesso.
// As gravações na Sanity usam o token do servidor (SANITY_TOKEN), nunca exposto ao navegador,
// e só para os tipos de documento que o site edita.
import {type Env, json, emailValido, lerJson, mesmaOrigem} from './util'
import {
  type Sessao, type Usuario, buscarUsuario, bloqueado, conferirSenha, cookiesSaida, criarCookie, existeUsuario,
  gerarHash, lerSessao, limparErros, listarUsuarios, normalizarEmail, registrarErro, salvarUsuario, senhaValida,
} from './auth'

const API_VERSAO = 'v2026-11-01'
const TIPOS_EDITAVEIS = new Set(['conteudo', 'paginaInicial', 'textosSite', 'acervoDestaques', 'categoria', 'eixo', 'palavraChave', 'personagem'])

const comCookies = (resp: Response, cookies: string[]) => {
  const r = new Response(resp.body, resp)
  for (const c of cookies) r.headers.append('Set-Cookie', c)
  return r
}

const sanity = (env: Env, caminho: string, init?: RequestInit) =>
  fetch(`https://${env.SANITY_PROJECT_ID || '9l6j8whf'}.api.sanity.io/${API_VERSAO}${caminho}`, {
    ...init,
    headers: {Authorization: `Bearer ${env.SANITY_TOKEN}`, ...(init?.headers || {})},
  })

export async function admin(request: Request, env: Env): Promise<Response> {
  const {pathname} = new URL(request.url)
  const rota = pathname.replace(/^\/api\/admin\/?/, '')
  if (request.method !== 'GET' && !mesmaOrigem(request)) return json({ok: false}, 403)
  if (!env.USUARIOS || !env.SESSAO_SEGREDO) return json({ok: false, erro: 'O admin ainda não foi configurado (USUARIOS / SESSAO_SEGREDO).'}, 503)

  // ---- Sem sessão ----
  if (rota === 'estado' && request.method === 'GET') {
    const u = await lerSessao(request, env)
    return json({ok: true, temUsuarios: await existeUsuario(env), usuario: u})
  }
  if (rota === 'primeiro-acesso' && request.method === 'POST') {
    const d = await lerJson(request)
    if (await existeUsuario(env)) return json({ok: false, erro: 'O primeiro acesso já foi feito.'}, 409)
    if (!env.ADMIN_CODIGO || d?.codigo !== env.ADMIN_CODIGO) return json({ok: false, erro: 'Código de configuração incorreto.'}, 403)
    const email = normalizarEmail(d?.email)
    if (!emailValido(email) || !senhaValida(d?.senha) || !String(d?.nome || '').trim()) return json({ok: false, erro: 'Preencha nome, e-mail e uma senha de pelo menos 8 caracteres.'}, 400)
    const u: Usuario = {email, nome: String(d.nome).trim().slice(0, 80), papel: 'admin', hash: await gerarHash(d.senha), criadoEm: new Date().toISOString()}
    await salvarUsuario(env, u)
    return comCookies(json({ok: true}), await criarCookie(env, u))
  }
  if (rota === 'entrar' && request.method === 'POST') {
    const d = await lerJson(request)
    const email = normalizarEmail(d?.email)
    if (!email || typeof d?.senha !== 'string') return json({ok: false, erro: 'Preencha e-mail e senha.'}, 400)
    if (await bloqueado(env, email)) return json({ok: false, erro: 'Muitas tentativas. Espere 15 minutos e tente de novo.'}, 429)
    const u = await buscarUsuario(env, email)
    if (!u || !(await conferirSenha(d.senha, u.hash))) {
      await registrarErro(env, email)
      return json({ok: false, erro: 'E-mail ou senha incorretos.'}, 401)
    }
    await limparErros(env, email)
    return comCookies(json({ok: true, usuario: {email: u.email, nome: u.nome, papel: u.papel}}), await criarCookie(env, u))
  }
  if (rota === 'sair' && request.method === 'POST') return comCookies(json({ok: true}), cookiesSaida())

  // ---- Com sessão ----
  const eu = await lerSessao(request, env)
  if (!eu) return comCookies(json({ok: false, erro: 'Sessão expirada. Entre de novo.'}, 401), cookiesSaida())

  switch (rota) {
    case 'senha': return trocarSenha(request, env, eu)
    case 'equipe': return request.method === 'GET' ? json({ok: true, equipe: await listarUsuarios(env)}) : adicionarPessoa(request, env, eu)
    case 'equipe/remover': return removerPessoa(request, env, eu)
    case 'consulta': return consultar(request, env)
    case 'mutar': return mutar(request, env)
    case 'upload': return enviarImagem(request, env)
  }
  return json({ok: false}, 404)
}

async function trocarSenha(request: Request, env: Env, eu: Sessao) {
  const d = await lerJson(request)
  const u = await buscarUsuario(env, eu.email)
  if (!u || typeof d?.atual !== 'string' || !(await conferirSenha(d.atual, u.hash))) return json({ok: false, erro: 'A senha atual não confere.'}, 400)
  if (!senhaValida(d?.nova)) return json({ok: false, erro: 'A nova senha precisa ter pelo menos 8 caracteres.'}, 400)
  await salvarUsuario(env, {...u, hash: await gerarHash(d.nova)})
  return json({ok: true})
}

async function adicionarPessoa(request: Request, env: Env, eu: Sessao) {
  if (eu.papel !== 'admin') return json({ok: false, erro: 'Só quem administra pode mudar a equipe.'}, 403)
  const d = await lerJson(request)
  const email = normalizarEmail(d?.email)
  if (!emailValido(email) || !String(d?.nome || '').trim() || !senhaValida(d?.senha)) return json({ok: false, erro: 'Preencha nome, e-mail e uma senha provisória de pelo menos 8 caracteres.'}, 400)
  const existente = await buscarUsuario(env, email)
  const papel = d?.papel === 'admin' ? 'admin' : 'editora'
  await salvarUsuario(env, {email, nome: String(d.nome).trim().slice(0, 80), papel, hash: await gerarHash(d.senha), criadoEm: existente?.criadoEm || new Date().toISOString()})
  return json({ok: true, atualizado: !!existente})
}

async function removerPessoa(request: Request, env: Env, eu: Sessao) {
  if (eu.papel !== 'admin') return json({ok: false, erro: 'Só quem administra pode mudar a equipe.'}, 403)
  const email = normalizarEmail((await lerJson(request))?.email)
  if (email === eu.email) return json({ok: false, erro: 'Você não pode remover a própria conta.'}, 400)
  await env.USUARIOS.delete(`u:${email}`)
  return json({ok: true})
}

async function consultar(request: Request, env: Env) {
  if (!env.SANITY_TOKEN) return json({ok: false, erro: 'Falta o SANITY_TOKEN.'}, 503)
  const d = await lerJson(request)
  if (typeof d?.query !== 'string' || d.query.length > 4000) return json({ok: false}, 400)
  const r = await sanity(env, `/data/query/production?perspective=raw`, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({query: d.query, params: d.params || {}}),
  })
  const corpo = (await r.json()) as any
  return r.ok ? json({ok: true, resultado: corpo.result}) : json({ok: false, erro: corpo?.error?.description || 'Erro na consulta'}, 400)
}

// Confere que cada mutação mexe só em documentos dos tipos que o site edita
async function mutar(request: Request, env: Env) {
  if (!env.SANITY_TOKEN) return json({ok: false, erro: 'Falta o SANITY_TOKEN.'}, 503)
  const d = await lerJson(request)
  const mutacoes: any[] = Array.isArray(d?.mutations) ? d.mutations : []
  if (!mutacoes.length || mutacoes.length > 100) return json({ok: false, erro: 'Nada para gravar.'}, 400)

  const ids = new Set<string>()
  for (const m of mutacoes) {
    const [op, corpo] = Object.entries(m)[0] || []
    if (['create', 'createOrReplace', 'createIfNotExists'].includes(op as string)) {
      if (!TIPOS_EDITAVEIS.has((corpo as any)?._type)) return json({ok: false, erro: `Tipo não permitido: ${(corpo as any)?._type}`}, 403)
      if ((corpo as any)?._id) ids.add(String((corpo as any)._id).replace(/^drafts\./, ''))
    } else if (op === 'patch' || op === 'delete') {
      const id = (corpo as any)?.id
      if (typeof id !== 'string') return json({ok: false, erro: 'Mutação sem id.'}, 400)
      ids.add(id.replace(/^drafts\./, ''))
    } else {
      return json({ok: false, erro: `Operação não permitida: ${op}`}, 403)
    }
  }
  // Documentos que já existem precisam ser de um tipo permitido (rascunho ou publicado)
  const lista = [...ids]
  const r = await sanity(env, `/data/query/production?perspective=raw`, {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({query: '*[_id in $ids || _id in $rascunhos]{_type}', params: {ids: lista, rascunhos: lista.map((i) => `drafts.${i}`)}}),
  })
  const existentes = ((await r.json()) as any).result || []
  if (existentes.some((x: any) => !TIPOS_EDITAVEIS.has(x._type))) return json({ok: false, erro: 'Documento não editável pelo site.'}, 403)

  const resp = await sanity(env, `/data/mutate/production?returnIds=true&visibility=sync`, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({mutations: mutacoes}),
  })
  const corpo = (await resp.json()) as any
  return resp.ok ? json({ok: true, resultado: corpo.results}) : json({ok: false, erro: corpo?.error?.description || 'Erro ao gravar'}, 400)
}

async function enviarImagem(request: Request, env: Env) {
  if (!env.SANITY_TOKEN) return json({ok: false, erro: 'Falta o SANITY_TOKEN.'}, 503)
  const tipo = request.headers.get('content-type') || ''
  if (!/^image\/(jpeg|png|webp|gif)$/.test(tipo)) return json({ok: false, erro: 'Envie uma imagem JPG, PNG, WEBP ou GIF.'}, 400)
  const tamanho = Number(request.headers.get('content-length') || 0)
  if (tamanho > 12 * 1024 * 1024) return json({ok: false, erro: 'Imagem grande demais (até 12 MB).'}, 413)
  const nome = encodeURIComponent((new URL(request.url).searchParams.get('nome') || 'imagem').slice(0, 120))
  const r = await sanity(env, `/assets/images/production?filename=${nome}`, {method: 'POST', headers: {'Content-Type': tipo}, body: request.body})
  const corpo = (await r.json()) as any
  return r.ok ? json({ok: true, id: corpo.document._id, url: corpo.document.url}) : json({ok: false, erro: corpo?.error?.description || 'Erro ao enviar a imagem'}, 400)
}
