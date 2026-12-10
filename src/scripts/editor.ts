// Modo de edição do site.
// Aparece para quem está logado no painel (/admin) neste navegador. Permite editar, na própria
// página, os textos marcados e as imagens da Página inicial, e publica direto na Sanity.
// A publicação dispara o webhook, e o site se atualiza em cerca de 1 minuto.
import {createClient, type SanityClient} from '@sanity/client'

const PROJETO = '9l6j8whf'
const DATASET = 'production'

type Alteracao =
  | {tipo: 'texto'; chave: string; valor: string}
  | {tipo: 'campo'; doc: string; caminho: string; valor: string}
  | {tipo: 'imagem'; doc: string; caminho: string; arquivo: File; alt: string}

let client: SanityClient
let ativo = false
const originais = new WeakMap<HTMLElement, string>()
const imagensNovas = new Map<HTMLImageElement, File>()

export function iniciar(token: string | null) {
  injetarEstilos()
  const barra = document.createElement('div')
  barra.className = 'cv-editor-barra'
  barra.setAttribute('role', 'region')
  barra.setAttribute('aria-label', 'Modo de edição')
  document.body.appendChild(barra)

  if (!token) {
    barra.innerHTML = `<span>Para editar o site, entre no painel primeiro.</span><a class="cv-ed-btn cv-ed-principal" href="/admin">Entrar no painel</a>`
    return
  }
  client = createClient({projectId: PROJETO, dataset: DATASET, apiVersion: '2026-11-01', token, useCdn: false, perspective: 'raw', timeout: 30000})

  const editaveis = elementosEditaveis()
  const docId = document.body.dataset.documento
  const linkPainel = docId
    ? `<a class="cv-ed-btn" href="/admin#/intent/edit/id=${encodeURIComponent(docId)};type=conteudo">Abrir este conteúdo no painel</a>`
    : `<a class="cv-ed-btn" href="/admin">Abrir o painel</a>`

  barra.innerHTML = editaveis.length
    ? `<button type="button" class="cv-ed-btn cv-ed-principal" data-acao="editar">✎ Editar esta página</button>${linkPainel}`
    : linkPainel
  barra.addEventListener('click', (e) => {
    const acao = (e.target as HTMLElement).closest<HTMLElement>('[data-acao]')?.dataset.acao
    if (acao === 'editar') entrar(barra)
    if (acao === 'descartar') location.reload()
    if (acao === 'publicar') publicar(barra)
    if (acao === 'sair') location.href = location.pathname
  })
  if (new URLSearchParams(location.search).has('editar') && editaveis.length) entrar(barra)
}

function elementosEditaveis() {
  return [...document.querySelectorAll<HTMLElement>('[data-texto], [data-campo]')]
}

function multilinha(el: HTMLElement) {
  return el.hasAttribute('data-paragrafos') || el.dataset.campo?.endsWith(':apoio') || /^(P|DIV|LI)$/.test(el.tagName)
}

function textoDe(el: HTMLElement) {
  if (el.hasAttribute('data-paragrafos')) {
    return el.innerText.split(/\n+/).map((l) => l.trim()).filter(Boolean).join('\n\n')
  }
  const t = el.innerText.replace(/ /g, ' ')
  return multilinha(el) ? t.split('\n').map((l) => l.trim()).filter(Boolean).join('\n') : t.replace(/\s+/g, ' ').trim()
}

function entrar(barra: HTMLElement) {
  if (ativo) return
  ativo = true
  document.documentElement.classList.add('cv-editando')
  // respostas das perguntas frequentes abertas, para editar
  document.querySelectorAll<HTMLElement>('.faq .resposta[hidden]').forEach((r) => (r.hidden = false))

  for (const el of elementosEditaveis()) {
    if (el.closest('.pendente') && el.matches('.pendente')) el.classList.remove('pendente')
    try { el.contentEditable = 'plaintext-only' } catch { el.contentEditable = 'true' }
    if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'
    el.spellcheck = true
    originais.set(el, textoDe(el))
    el.addEventListener('input', () => contar(barra))
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !multilinha(el)) { e.preventDefault(); el.blur() }
    })
    el.addEventListener('paste', (e) => {
      if (el.contentEditable === 'plaintext-only') return
      e.preventDefault()
      document.execCommand('insertText', false, e.clipboardData?.getData('text/plain') || '')
    })
  }

  for (const img of document.querySelectorAll<HTMLImageElement>('img[data-imagem]')) {
    const alvo = img.closest<HTMLElement>('.carta, figure, a') || img.parentElement!
    alvo.classList.add('cv-ed-img-alvo')
    const botao = document.createElement('label')
    botao.className = 'cv-ed-trocar'
    botao.innerHTML = `Trocar imagem<input type="file" accept="image/jpeg,image/png,image/webp" hidden>`
    botao.querySelector('input')!.addEventListener('change', (e) => {
      const f = (e.target as HTMLInputElement).files?.[0]
      if (!f) return
      if (f.size > 8 * 1024 * 1024) return aviso(barra, 'Imagem grande demais: use uma com até 8 MB.')
      imagensNovas.set(img, f)
      img.src = URL.createObjectURL(f)
      img.removeAttribute('srcset')
      contar(barra)
    })
    alvo.appendChild(botao)
  }

  // Em modo de edição, clicar num link não sai da página
  document.addEventListener('click', bloquearLinks, true)
  barra.classList.add('cv-ed-ativa')
  contar(barra)
}

function bloquearLinks(e: MouseEvent) {
  const a = (e.target as HTMLElement).closest('a, button')
  if (!a || a.closest('.cv-editor-barra') || a.closest('.cv-ed-trocar')) return
  if ((e.target as HTMLElement).closest('[contenteditable]')) { e.preventDefault(); return }
  if (a.tagName === 'A') e.preventDefault()
}

function alteracoes(): Alteracao[] {
  const lista: Alteracao[] = []
  for (const el of elementosEditaveis()) {
    const novo = textoDe(el)
    if (novo === originais.get(el)) continue
    if (el.dataset.texto) lista.push({tipo: 'texto', chave: el.dataset.texto, valor: novo})
    else if (el.dataset.campo) {
      const [doc, caminho] = el.dataset.campo.split(':')
      lista.push({tipo: 'campo', doc, caminho, valor: novo})
    }
  }
  for (const [img, arquivo] of imagensNovas) {
    const [doc, caminho] = img.dataset.imagem!.split(':')
    lista.push({tipo: 'imagem', doc, caminho, arquivo, alt: img.alt})
  }
  return lista
}

function contar(barra: HTMLElement) {
  const n = alteracoes().length
  barra.innerHTML = `
    <span class="cv-ed-status"><strong>Modo de edição.</strong> ${n ? `${n} ${n === 1 ? 'alteração' : 'alterações'} para publicar.` : 'Clique num texto para editar.'}</span>
    <button type="button" class="cv-ed-btn" data-acao="${n ? 'descartar' : 'sair'}">${n ? 'Descartar' : 'Sair'}</button>
    <button type="button" class="cv-ed-btn cv-ed-principal" data-acao="publicar" ${n ? '' : 'disabled'}>Publicar alterações</button>`
}

function aviso(barra: HTMLElement, msg: string) {
  const s = barra.querySelector('.cv-ed-status')
  if (s) s.innerHTML = msg
}

const chaveItem = (chave: string) => chave.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)

async function publicar(barra: HTMLElement) {
  const lista = alteracoes()
  if (!lista.length) return
  barra.querySelectorAll('button').forEach((b) => (b.disabled = true))
  aviso(barra, 'Publicando…')
  try {
    // Imagens primeiro: envia o arquivo e guarda a referência
    const enviadas = new Map<Alteracao, string>()
    for (const a of lista) {
      if (a.tipo !== 'imagem') continue
      const asset = await client.assets.upload('image', a.arquivo, {filename: a.arquivo.name})
      enviadas.set(a, asset._id)
    }
    // Se houver rascunho aberto no painel, aplica nele também (senão o rascunho desfaria a edição)
    const docs = [...new Set(lista.map((a) => (a.tipo === 'texto' ? 'textosSite' : a.doc)))]
    const rascunhos: string[] = await client.fetch('*[_id in $ids]._id', {ids: docs.map((d) => `drafts.${d}`)})
    const alvos = (d: string) => [d, ...rascunhos.filter((r) => r === `drafts.${d}`)]

    const tx = client.transaction()
    for (const d of docs) tx.createIfNotExists({_id: d, _type: d})
    for (const a of lista) {
      if (a.tipo === 'texto') {
        const k = chaveItem(a.chave)
        for (const id of alvos('textosSite')) {
          tx.patch(id, (p) => p.setIfMissing({itens: []}).unset([`itens[_key=="${k}"]`]).append('itens', [{_key: k, _type: 'texto', chave: a.chave, valor: a.valor}]))
        }
      } else if (a.tipo === 'campo') {
        for (const id of alvos(a.doc)) tx.patch(id, (p) => p.set({[a.caminho]: a.valor}))
      } else {
        const valor = {_type: 'imagemComAlt', asset: {_type: 'reference', _ref: enviadas.get(a)}, alt: a.alt || 'Imagem'}
        for (const id of alvos(a.doc)) tx.patch(id, (p) => p.set({[a.caminho]: valor}))
      }
    }
    await tx.commit({visibility: 'sync'})
    imagensNovas.clear()
    for (const el of elementosEditaveis()) originais.set(el, textoDe(el))
    barra.innerHTML = `<span class="cv-ed-status"><strong>Publicado.</strong> O site se atualiza em cerca de 1 minuto.</span><button type="button" class="cv-ed-btn" data-acao="sair">Sair do modo de edição</button>`
  } catch (e: any) {
    console.error('[editor]', e)
    const status = e?.statusCode || e?.response?.statusCode
    const msg = status === 401 || status === 403
      ? 'Sua sessão do painel expirou. <a href="/admin">Entre no painel</a> de novo e volte aqui. Suas alterações continuam na página.'
      : 'Não foi possível publicar agora. Confira a internet e tente de novo.'
    contar(barra)
    aviso(barra, msg)
  }
}

function injetarEstilos() {
  const css = document.createElement('style')
  css.textContent = `
  .cv-editor-barra { position: fixed; left: 16px; bottom: 16px; z-index: 1000; display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
    padding: 10px 12px; background: #171515; color: #F4F0E7; border: 1px solid #A47D42; border-radius: 10px; box-shadow: 0 10px 30px rgba(23,21,21,.25);
    font: 500 14px/1.4 'DM Sans', system-ui, sans-serif; max-width: calc(100vw - 32px); }
  .cv-editor-barra.cv-ed-ativa { left: 50%; transform: translateX(-50%); bottom: 20px; }
  .cv-editor-barra a { color: #F4F0E7; }
  .cv-ed-status { padding: 0 6px; }
  .cv-ed-btn { font: inherit; padding: 8px 14px; border-radius: 7px; border: 1px solid #6F6862; background: transparent; color: #F4F0E7; cursor: pointer; text-decoration: none; min-height: 40px; display: inline-flex; align-items: center; }
  .cv-ed-btn:hover { border-color: #F4F0E7; }
  .cv-ed-principal { background: #6D2831; border-color: #6D2831; }
  .cv-ed-principal:hover { background: #7E3340; }
  .cv-ed-btn[disabled] { opacity: .45; cursor: default; }
  .cv-editando [data-texto], .cv-editando [data-campo] { outline: 1px dashed rgba(164,125,66,.75); outline-offset: 4px; border-radius: 2px; cursor: text; }
  .cv-editando [data-texto]:hover, .cv-editando [data-campo]:hover { background: rgba(164,125,66,.10); }
  .cv-editando [data-texto]:focus, .cv-editando [data-campo]:focus { outline: 2px solid #6D2831; background: rgba(251,249,244,.9); }
  .cv-editando .girada, .cv-editando .girada:hover { transform: none !important; }
  .cv-ed-img-alvo { position: relative; }
  .cv-ed-trocar { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 5; background: #171515; color: #F4F0E7; border: 1px solid #A47D42;
    border-radius: 7px; padding: 10px 16px; font: 500 14px 'DM Sans', system-ui, sans-serif; cursor: pointer; box-shadow: 0 6px 18px rgba(23,21,21,.3); }
  .cv-ed-trocar:hover { background: #6D2831; }
  @media print { .cv-editor-barra { display: none; } }`
  document.head.appendChild(css)
}
