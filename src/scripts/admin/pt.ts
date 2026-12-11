// Conversão entre o texto do editor (HTML simples) e o Portable Text da Sanity.
// Blocos especiais (imagem, galeria, vídeo, citação destacada) viram cartões não editáveis
// dentro do texto, guardando os dados originais, para nada se perder ao salvar.
import {esc, novaChave, urlImagem} from './api'

type Bloco = Record<string, any>

export function ptParaHtml(blocos: Bloco[] = []): string {
  let html = ''
  let lista: string | null = null
  const fecharLista = () => { if (lista) { html += `</${lista}>`; lista = null } }
  for (const b of blocos) {
    if (b._type === 'block') {
      const inline = spansParaHtml(b)
      if (b.listItem) {
        const tag = b.listItem === 'number' ? 'ol' : 'ul'
        if (lista !== tag) { fecharLista(); html += `<${tag}>`; lista = tag }
        html += `<li>${inline}</li>`
        continue
      }
      fecharLista()
      const tag = b.style === 'h2' ? 'h2' : b.style === 'h3' ? 'h3' : b.style === 'blockquote' ? 'blockquote' : 'p'
      html += `<${tag}>${inline || '<br>'}</${tag}>`
    } else {
      fecharLista()
      html += cartaoBloco(b)
    }
  }
  fecharLista()
  return html || '<p><br></p>'
}

function spansParaHtml(b: Bloco) {
  const defs = Object.fromEntries((b.markDefs || []).map((d: Bloco) => [d._key, d]))
  return (b.children || []).map((s: Bloco) => {
    let t = esc(s.text || '').replace(/\n/g, '<br>')
    for (const m of s.marks || []) {
      if (m === 'strong') t = `<strong>${t}</strong>`
      else if (m === 'em') t = `<em>${t}</em>`
      else if (defs[m]?._type === 'link') t = `<a href="${esc(defs[m].href || '')}">${t}</a>`
      else if (defs[m]?._type === 'linkInterno') t = `<a href="#" data-interno="${esc(defs[m].ref?._ref || '')}">${t}</a>`
    }
    return t
  }).join('')
}

export function cartaoBloco(b: Bloco) {
  let previa = ''
  if (b._type === 'imagemComAlt') previa = `<img src="${urlImagem(b.asset?._ref, 700)}" alt=""><span>Imagem${b.alt ? ': ' + esc(b.alt) : ''}</span>`
  else if (b._type === 'galeria') previa = `<span class="miniaturas">${(b.imagens || []).slice(0, 6).map((i: Bloco) => `<img src="${urlImagem(i.asset?._ref, 200)}" alt="">`).join('')}</span><span>Galeria com ${(b.imagens || []).length} imagens</span>`
  else if (b._type === 'video') previa = `<span>▶ Vídeo: ${esc(b.url || '')}</span>`
  else if (b._type === 'citacaoDestacada') previa = `<span class="citacao">“${esc(b.texto || '')}”${b.autoria ? ' — ' + esc(b.autoria) : ''}</span>`
  else previa = `<span>Bloco: ${esc(b._type)}</span>`
  return `<figure class="bloco-especial" contenteditable="false" data-bloco="${esc(JSON.stringify(b))}">${previa}<button type="button" class="remover-bloco" aria-label="Remover este bloco">Remover</button></figure>`
}

export function htmlParaPt(raiz: HTMLElement): Bloco[] {
  const blocos: Bloco[] = []
  const bloco = (style: string, el: Node, listItem?: string) => {
    const {children, markDefs} = inline(el)
    if (!children.some((c) => c.text.trim()) && !listItem && style === 'normal') return
    blocos.push({_type: 'block', _key: novaChave(), style, markDefs, children: children.length ? children : [{_type: 'span', _key: novaChave(), text: '', marks: []}], ...(listItem ? {listItem, level: 1} : {})})
  }
  const solto: Node[] = []
  const descarregar = () => {
    if (!solto.length) return
    const div = document.createElement('div')
    solto.splice(0).forEach((n) => div.appendChild(n.cloneNode(true)))
    bloco('normal', div)
  }
  for (const n of [...raiz.childNodes]) {
    if (n.nodeType === Node.TEXT_NODE || (n instanceof HTMLElement && /^(STRONG|B|EM|I|A|SPAN|BR)$/.test(n.tagName))) { solto.push(n); continue }
    descarregar()
    if (!(n instanceof HTMLElement)) continue
    if (n.matches('figure[data-bloco]')) { try { blocos.push(JSON.parse(n.dataset.bloco!)) } catch {} ; continue }
    const tag = n.tagName
    if (tag === 'H2' || tag === 'H1') bloco('h2', n)
    else if (tag === 'H3' || tag === 'H4') bloco('h3', n)
    else if (tag === 'BLOCKQUOTE') bloco('blockquote', n)
    else if (tag === 'UL' || tag === 'OL') n.querySelectorAll(':scope > li').forEach((li) => bloco('normal', li, tag === 'OL' ? 'number' : 'bullet'))
    else bloco('normal', n)
  }
  descarregar()
  return blocos
}

function inline(raiz: Node) {
  const children: {_type: 'span'; _key: string; text: string; marks: string[]}[] = []
  const markDefs: Bloco[] = []
  const andar = (n: Node, marks: string[]) => {
    if (n.nodeType === Node.TEXT_NODE) {
      const text = (n.textContent || '').replace(/ /g, ' ')
      if (!text) return
      const ultimo = children[children.length - 1]
      if (ultimo && ultimo.marks.join() === marks.join()) ultimo.text += text
      else children.push({_type: 'span', _key: novaChave(), text, marks: [...marks]})
      return
    }
    if (!(n instanceof HTMLElement)) return
    if (n.tagName === 'BR') return andar(document.createTextNode('\n'), marks)
    let m = marks
    if (/^(STRONG|B)$/.test(n.tagName) || n.style.fontWeight === 'bold' || Number(n.style.fontWeight) >= 600) m = [...m, 'strong']
    if (/^(EM|I)$/.test(n.tagName) || n.style.fontStyle === 'italic') m = [...m, 'em']
    if (n.tagName === 'A') {
      const k = novaChave()
      if (n.dataset.interno) markDefs.push({_key: k, _type: 'linkInterno', ref: {_type: 'reference', _ref: n.dataset.interno}})
      else markDefs.push({_key: k, _type: 'link', href: n.getAttribute('href') || ''})
      m = [...m, k]
    }
    n.childNodes.forEach((c) => andar(c, [...new Set(m)]))
  }
  raiz.childNodes.forEach((c) => andar(c, []))
  // tira quebras de linha sobrando no fim
  const ult = children[children.length - 1]
  if (ult) ult.text = ult.text.replace(/\n+$/, '')
  return {children: children.filter((c) => c.text !== ''), markDefs}
}
