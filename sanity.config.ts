import {defineConfig, buildLegacyTheme} from 'sanity'
import {structureTool} from 'sanity/structure'
import {ptBRLocale} from '@sanity/locale-pt-br'
import {schemaTypes} from './studio/schemaTypes'
import {structure} from './studio/structure'

// Documentos únicos: aparecem no menu, mas não podem ser criados, duplicados ou apagados.
const UNICOS = new Set(['paginaInicial', 'acervoDestaques', 'textosSite'])

// Cores da cultVERSE no painel
const tema = buildLegacyTheme({
  '--black': '#171515',
  '--white': '#FBF9F4',
  '--gray': '#6F6862',
  '--gray-base': '#6F6862',
  '--component-bg': '#FBF9F4',
  '--component-text-color': '#171515',
  '--brand-primary': '#6D2831',
  '--default-button-color': '#6F6862',
  '--default-button-primary-color': '#6D2831',
  '--default-button-success-color': '#2F855A',
  '--default-button-warning-color': '#A47D42',
  '--default-button-danger-color': '#A3333D',
  '--state-info-color': '#6D2831',
  '--state-success-color': '#2F855A',
  '--state-warning-color': '#A47D42',
  '--state-danger-color': '#A3333D',
  '--main-navigation-color': '#171515',
  '--main-navigation-color--inverted': '#F4F0E7',
  '--focus-color': '#6D2831',
})

// Atalhos de criação: já abrem com a categoria padrão escolhida (a Anna pode trocar)
const FORMATO_NOVO = [
  {id: 'conteudo-ensaio', title: 'Novo ensaio', categoria: 'categoria-ensaio'},
  {id: 'conteudo-nota', title: 'Nova nota', categoria: 'categoria-nota'},
  {id: 'conteudo-visual', title: 'Novo ensaio visual', categoria: 'categoria-visual'},
  {id: 'conteudo-video', title: 'Novo vídeo', categoria: 'categoria-video'},
]

export default defineConfig({
  name: 'cultverse',
  title: 'cultVERSE · Painel',
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID || '9l6j8whf',
  dataset: 'production',
  theme: tema,
  // Login guardado no navegador: permite o modo de edição no próprio site (mesmo endereço)
  auth: {loginMethod: 'token'},
  plugins: [structureTool({structure, title: 'Painel'}), ptBRLocale()],
  schema: {
    types: schemaTypes,
    // "Novo ensaio", "Nova nota"... já abre o formulário com o formato certo
    templates: (anteriores) => [
      ...anteriores.filter((t) => !UNICOS.has(t.schemaType) && t.schemaType !== 'conteudo'),
      ...FORMATO_NOVO.map((f) => ({id: f.id, title: f.title, schemaType: 'conteudo', value: {categoria: {_type: 'reference', _ref: f.categoria}}})),
    ],
  },
  document: {
    actions: (anteriores, {schemaType}) =>
      UNICOS.has(schemaType)
        ? anteriores.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : anteriores,
    newDocumentOptions: (anteriores, {creationContext}) =>
      creationContext.type === 'global' ? anteriores.filter((t) => !UNICOS.has(t.templateId)) : anteriores,
  },
})
