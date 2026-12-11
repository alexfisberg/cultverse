// Funções comuns do admin do site: chamadas à API do Worker e controle de sessão.
export interface Usuario { email: string; nome: string; papel: 'admin' | 'editora' }

export async function api<T = any>(rota: string, corpo?: unknown): Promise<T> {
  const r = await fetch(`/api/admin/${rota}`, corpo === undefined
    ? {credentials: 'same-origin'}
    : {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corpo)})
  let dados: any = {}
  try { dados = await r.json() } catch {}
  if (r.status === 401 && rota !== 'entrar') {
    location.href = `/entrar?volta=${encodeURIComponent(location.pathname + location.search)}`
    throw new Error('Sessão expirada')
  }
  if (!r.ok || dados.ok === false) throw new Error(dados.erro || `Erro ${r.status}`)
  return dados
}

export const consulta = async <T = any>(query: string, params: Record<string, unknown> = {}) =>
  (await api<{resultado: T}>('consulta', {query, params})).resultado

export const mutar = (mutations: unknown[]) => api('mutar', {mutations})

export async function enviarImagem(arquivo: File): Promise<{id: string; url: string}> {
  if (arquivo.size > 12 * 1024 * 1024) throw new Error('Imagem grande demais (até 12 MB).')
  const r = await fetch(`/api/admin/upload?nome=${encodeURIComponent(arquivo.name)}`, {
    method: 'POST', credentials: 'same-origin', headers: {'Content-Type': arquivo.type}, body: arquivo,
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok || !d.ok) throw new Error(d.erro || 'Não foi possível enviar a imagem.')
  return d
}

// Exige login; devolve a pessoa logada (ou redireciona para /entrar)
export async function exigirLogin(): Promise<Usuario> {
  const e = await api<{usuario: Usuario | null; temUsuarios: boolean}>('estado')
  if (!e.usuario) {
    location.href = `/entrar?volta=${encodeURIComponent(location.pathname + location.search)}`
    throw new Error('Sem login')
  }
  document.querySelectorAll<HTMLElement>('[data-nome-usuario]').forEach((el) => (el.textContent = e.usuario!.nome.split(' ')[0]))
  document.querySelectorAll<HTMLElement>('[data-so-admin]').forEach((el) => (el.hidden = e.usuario!.papel !== 'admin'))
  document.documentElement.classList.add('logado')
  return e.usuario
}

export async function sair() {
  await api('sair', {}).catch(() => {})
  location.href = '/entrar'
}

export const novaChave = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6)
export const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : novaChave() + novaChave())
export const slugificar = (t = '') =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)

// URL de uma imagem da Sanity a partir da referência do arquivo
export function urlImagem(ref?: string, largura = 800) {
  const m = ref?.match(/^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/)
  return m ? `https://cdn.sanity.io/images/9l6j8whf/production/${m[1]}-${m[2]}.${m[3]}?w=${largura}&auto=format` : ''
}

export const esc = (t = '') => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function aviso(el: Element | null, msg: string, tipo: 'ok' | 'erro' | '' = '') {
  if (!el) return
  el.textContent = msg
  el.className = `aviso-admin ${tipo}`
}
