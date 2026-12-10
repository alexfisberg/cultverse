// Ornamentos em SVG usados nas molduras e botões (estrela do logo, trio de luas, raios).
const G = '#A47D42'
export const estrela = (t = 14, c = G) => `<svg width="${t}" height="${t}" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0C10.7 6.2 13.8 9.3 20 10C13.8 10.7 10.7 13.8 10 20C9.3 13.8 6.2 10.7 0 10C6.2 9.3 9.3 6.2 10 0Z" fill="${c}"/></svg>`
export const luas = (w = 56, c = G) => `<svg width="${w}" height="${(w * 16) / 56}" viewBox="0 0 56 16" aria-hidden="true"><path d="M10 2A6 6 0 1 0 10 14A4.2 6 0 1 1 10 2Z" fill="${c}"/><circle cx="28" cy="8" r="5" fill="${c}"/><path d="M46 2A6 6 0 1 1 46 14A4.2 6 0 1 0 46 2Z" fill="${c}"/></svg>`
export const ponto = `<svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><circle cx="4" cy="4" r="3.2" fill="${G}"/></svg>`
export const raios = (girar = false) => `<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"${girar ? ' style="transform:rotate(180deg)"' : ''}><g stroke="${G}" stroke-width="1" fill="none"><path d="M58 6L24 6"/><path d="M58 6L28 22"/><path d="M58 6L38 34"/><path d="M58 6L50 40"/><path d="M58 6L58 40"/></g></svg>`
export const poeira = `<svg width="40" height="30" viewBox="0 0 40 30" aria-hidden="true"><circle cx="6" cy="6" r="1.4" fill="${G}"/><circle cx="16" cy="12" r="1" fill="${G}"/><circle cx="10" cy="20" r="1.2" fill="${G}"/><circle cx="26" cy="5" r="1" fill="${G}"/></svg>`
export const estrelaFio = `<svg width="12" height="12" viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,0 10.73,8.24 13.68,6.32 11.76,9.27 20,10 11.76,10.73 13.68,13.68 10.73,11.76 10,20 9.27,11.76 6.32,13.68 8.24,10.73 0,10 8.24,9.27 6.32,6.32 9.27,8.24" fill="currentColor"/></svg>`
export const play = `<span class="play" aria-hidden="true"><svg width="18" height="20" viewBox="0 0 18 20"><path d="M3 1L17 10L3 19Z" fill="#F4F0E7"/></svg></span>`

export const WHATSAPP = '5511991160906'
export const whatsapp = (texto: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`
export const INSTAGRAM = 'https://www.instagram.com/_cultverse'
