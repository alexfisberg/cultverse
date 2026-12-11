// Contas do admin do site: senhas com PBKDF2, sessão em cookie assinado (HMAC), limite de tentativas.
// As contas ficam no KV "USUARIOS" (chave u:<email>). Nada disso passa pela Sanity.
import type {Env} from './util'

export interface Usuario { email: string; nome: string; papel: 'admin' | 'editora'; hash: string; criadoEm: string }
export type Sessao = Pick<Usuario, 'email' | 'nome' | 'papel'>

const enc = new TextEncoder()
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)))
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const b64url = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const deB64url = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))

const ITERACOES = 100_000
export const SESSAO_DIAS = 14
export const COOKIE = 'cv_sessao'

export const normalizarEmail = (e: unknown) => String(e || '').trim().toLowerCase()

export function senhaValida(s: unknown): s is string {
  return typeof s === 'string' && s.length >= 8 && s.length <= 200
}

async function derivar(senha: string, sal: Uint8Array, iteracoes: number) {
  const chave = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveBits'])
  return crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteracoes}, chave, 256)
}

export async function gerarHash(senha: string) {
  const sal = crypto.getRandomValues(new Uint8Array(16))
  return `pbkdf2$${ITERACOES}$${b64(sal)}$${b64(await derivar(senha, sal, ITERACOES))}`
}

export async function conferirSenha(senha: string, hash: string) {
  const [alg, it, sal, h] = hash.split('$')
  if (alg !== 'pbkdf2') return false
  const calc = new Uint8Array(await derivar(senha, deB64(sal), Number(it)))
  const esperado = deB64(h)
  if (calc.length !== esperado.length) return false
  let dif = 0
  for (let i = 0; i < calc.length; i++) dif |= calc[i] ^ esperado[i]
  return dif === 0
}

async function hmac(env: Env, dados: string) {
  if (!env.SESSAO_SEGREDO || env.SESSAO_SEGREDO.length < 32) throw new Error('SESSAO_SEGREDO ausente ou curto')
  const chave = await crypto.subtle.importKey('raw', enc.encode(env.SESSAO_SEGREDO), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign', 'verify'])
  return b64(await crypto.subtle.sign('HMAC', chave, enc.encode(dados))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function criarCookie(env: Env, u: Sessao) {
  // Só o essencial vai no cookie (nunca o hash da senha)
  const corpo = b64url(JSON.stringify({email: u.email, nome: u.nome, papel: u.papel, exp: Date.now() + SESSAO_DIAS * 864e5}))
  const valor = `${corpo}.${await hmac(env, corpo)}`
  const idade = SESSAO_DIAS * 86400
  return [
    `${COOKIE}=${valor}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${idade}`,
    // Marcador visível pelo navegador: só diz "há alguém logado" (o cookie de verdade é o de cima)
    `cv_logado=1; Path=/; Secure; SameSite=Strict; Max-Age=${idade}`,
  ]
}

export const cookiesSaida = () => [
  `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
  `cv_logado=; Path=/; Secure; SameSite=Strict; Max-Age=0`,
]

export async function lerSessao(req: Request, env: Env): Promise<Sessao | null> {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))
  if (!m) return null
  const [corpo, assinatura] = m[1].split('.')
  if (!corpo || !assinatura) return null
  if ((await hmac(env, corpo)) !== assinatura) return null
  try {
    const s = JSON.parse(deB64url(corpo))
    if (!s.exp || s.exp < Date.now()) return null
    // A conta ainda existe? (removida da equipe = sessão perde validade)
    const u = await buscarUsuario(env, s.email)
    if (!u) return null
    return {email: u.email, nome: u.nome, papel: u.papel}
  } catch {
    return null
  }
}

export async function buscarUsuario(env: Env, email: string): Promise<Usuario | null> {
  return env.USUARIOS.get<Usuario>(`u:${normalizarEmail(email)}`, 'json')
}

export async function salvarUsuario(env: Env, u: Usuario) {
  await env.USUARIOS.put(`u:${u.email}`, JSON.stringify(u))
}

export async function listarUsuarios(env: Env): Promise<Sessao[]> {
  const lista = await env.USUARIOS.list({prefix: 'u:'})
  const us = await Promise.all(lista.keys.map((k) => env.USUARIOS.get<Usuario>(k.name, 'json')))
  return us.filter(Boolean).map((u) => ({email: u!.email, nome: u!.nome, papel: u!.papel}))
}

export async function existeUsuario(env: Env) {
  return (await env.USUARIOS.list({prefix: 'u:', limit: 1})).keys.length > 0
}

// Limite: 5 tentativas erradas por e-mail a cada 15 minutos
export async function bloqueado(env: Env, email: string) {
  return Number((await env.USUARIOS.get(`t:${email}`)) || 0) >= 5
}
export async function registrarErro(env: Env, email: string) {
  const n = Number((await env.USUARIOS.get(`t:${email}`)) || 0) + 1
  await env.USUARIOS.put(`t:${email}`, String(n), {expirationTtl: 900})
}
export async function limparErros(env: Env, email: string) {
  await env.USUARIOS.delete(`t:${email}`)
}
