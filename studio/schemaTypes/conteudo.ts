// Conteúdo do acervo: um único tipo com 4 formatos (ensaio, nota, ensaio visual, vídeo).
// Formulário em uma página só, na ordem em que a Anna escreve. Os campos aparecem ou somem
// conforme o formato, e o que é raro fica recolhido em "Mais opções".
import {defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'

export const FORMATOS = [
  {title: 'Ensaio', value: 'ensaio'},
  {title: 'Nota', value: 'nota'},
  {title: 'Ensaio visual', value: 'visual'},
  {title: 'Vídeo', value: 'video'},
]

export const EIXOS = [
  {title: 'Arquétipos', value: 'arquetipos'},
  {title: 'Mitos & Símbolos', value: 'mitos-ciclos'},
  {title: 'Psique & Sombra', value: 'psique-sombra'},
]

const PROXIMO_PASSO = [
  {title: 'Por onde começar?', value: 'questionario'},
  {title: 'Código Arcana', value: 'codigo-arcana'},
  {title: 'Falar com Anna', value: 'whatsapp'},
  {title: 'Receber por e-mail', value: 'newsletter'},
]

// Categorias padrão (criadas pelo script de migração). Para elas o formulário esconde
// os campos que não se aplicam; numa categoria nova, todos os campos ficam visíveis.
export const CATEGORIA_PADRAO: Record<string, string> = {
  'categoria-ensaio': 'texto', 'categoria-nota': 'nota', 'categoria-visual': 'imagens', 'categoria-video': 'video',
}
const tipoConhecido = (doc: any): string | undefined => {
  const ref = doc?.categoria?._ref
  if (ref) return CATEGORIA_PADRAO[ref]
  return {ensaio: 'texto', nota: 'nota', visual: 'imagens', video: 'video'}[doc?.formato as string]
}
// Tipo de página da categoria escolhida (consulta a Sanity; usado nas validações)
const tipoDaCategoria = async (ctx: any): Promise<string | undefined> => {
  const ref = ctx.document?.categoria?._ref
  if (!ref) return tipoConhecido(ctx.document)
  return CATEGORIA_PADRAO[ref] ?? ctx.getClient({apiVersion: '2026-11-01'}).fetch('*[_id == $id][0].tipo', {id: ref})
}

export const conteudo = defineType({
  name: 'conteudo',
  title: 'Conteúdo',
  type: 'document',
  icon: DocumentTextIcon,
  fieldsets: [
    {name: 'organizar', title: 'Onde aparece', description: 'Eixo e palavras ajudam o leitor a encontrar o texto no acervo.'},
    {name: 'mais', title: 'Mais opções', description: 'Não é preciso mexer aqui para publicar.', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'categoria',
      title: 'Categoria',
      description: 'Escolha uma existente ou clique em "Criar" para uma nova. Nomes podem ser trocados em Categorias.',
      type: 'reference',
      to: [{type: 'categoria'}],
      options: {disableNew: false},
      validation: (r) => r.required().error('Escolha uma categoria.'),
    }),
    // Campo antigo (antes das categorias editáveis). Mantido oculto para não perder dados.
    defineField({name: 'formato', type: 'string', hidden: true}),
    defineField({
      name: 'titulo',
      title: 'Título',
      type: 'string',
      validation: (r) => r.required().max(140).error('Escreva um título de até 140 caracteres.'),
    }),
    defineField({
      name: 'resumo',
      title: 'Resumo',
      description: 'Uma ou duas frases. Aparece no acervo e quando o link é compartilhado.',
      type: 'text',
      rows: 2,
      validation: (r) => r.required().max(200).error('Escreva um resumo de até 200 caracteres.'),
    }),
    defineField({
      name: 'capa',
      title: 'Imagem de capa',
      description: 'Arraste a imagem para cá. Na nota, é opcional.',
      type: 'imagemComAlt',
      validation: (r) =>
        r.custom(async (valor, ctx) => (!valor && (await tipoDaCategoria(ctx)) !== 'nota' ? 'Escolha uma imagem de capa.' : true)),
    }),
    defineField({
      name: 'video',
      title: 'Vídeo',
      type: 'video',
      hidden: ({document}) => {
        const t = tipoConhecido(document)
        return t !== undefined && t !== 'video'
      },
      validation: (r) =>
        r.custom(async (valor, ctx) => (!valor && (await tipoDaCategoria(ctx)) === 'video' ? 'Cole o link do vídeo.' : true)),
    }),
    defineField({
      name: 'galeria',
      title: 'Sequência de imagens',
      description: 'Arraste as imagens na ordem em que devem aparecer.',
      type: 'galeria',
      hidden: ({document}) => {
        const t = tipoConhecido(document)
        return t !== undefined && t !== 'imagens'
      },
    }),
    defineField({
      name: 'corpo',
      title: 'Texto',
      description: 'Use os botões da barra para títulos, citações, imagens e vídeos no meio do texto.',
      type: 'corpo',
      hidden: ({document}) => tipoConhecido(document) === 'nota',
    }),
    defineField({
      name: 'perguntaFinal',
      title: 'Pergunta para levar (opcional)',
      description: 'Fecha o texto, ex.: "Diante de qual porta você está neste momento?"',
      type: 'string',
    }),
    defineField({
      name: 'proximoPasso',
      title: 'Fim do texto: convidar para',
      type: 'string',
      options: {list: PROXIMO_PASSO, layout: 'radio', direction: 'horizontal'},
      initialValue: 'questionario',
      validation: (r) => r.required(),
    }),

    // ---- Onde aparece ----
    defineField({
      name: 'eixoRef',
      title: 'Eixo',
      description: 'Os nomes dos eixos podem ser trocados em Eixos.',
      type: 'reference',
      to: [{type: 'eixo'}],
      fieldset: 'organizar',
      options: {disableNew: false},
      validation: (r) => r.required().error('Escolha um eixo.'),
    }),
    // Campo antigo do eixo, oculto
    defineField({name: 'eixo', type: 'string', hidden: true}),
    defineField({
      name: 'palavrasChave',
      title: 'Palavras',
      description: 'Digite para buscar. Se a palavra não existir, crie ali mesmo.',
      type: 'array',
      fieldset: 'organizar',
      of: [{type: 'reference', to: [{type: 'palavraChave'}]}],
      validation: (r) => r.unique().max(8),
    }),
    defineField({
      name: 'personagens',
      title: 'Mitos e personagens',
      type: 'array',
      fieldset: 'organizar',
      of: [{type: 'reference', to: [{type: 'personagem'}]}],
      validation: (r) => r.unique(),
    }),

    // ---- Mais opções ----
    defineField({
      name: 'dataPublicacao',
      title: 'Data de publicação',
      description: 'Uma data futura agenda o texto: ele entra no site nesse dia.',
      type: 'datetime',
      fieldset: 'mais',
      initialValue: () => new Date().toISOString(),
      options: {dateFormat: 'DD/MM/YYYY', timeFormat: 'HH:mm'},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Endereço',
      description: 'Deixe vazio: o site cria o endereço a partir do título.',
      type: 'slug',
      fieldset: 'mais',
      options: {source: 'titulo', maxLength: 80},
    }),
    defineField({
      name: 'videoCapa',
      title: 'Vídeo de capa',
      description: 'Vídeo curto em loop, sem som (até 15 s, MP4, até 8 MB). Aparece no lugar da foto no carrossel.',
      type: 'file',
      fieldset: 'mais',
      options: {accept: 'video/mp4,video/webm'},
    }),
    defineField({
      name: 'relacionados',
      title: 'Conteúdos relacionados',
      description: 'Se ficar vazio, o site escolhe 3 parecidos.',
      type: 'array',
      fieldset: 'mais',
      of: [{type: 'reference', to: [{type: 'conteudo'}]}],
      validation: (r) => r.unique().max(3),
    }),
    defineField({
      name: 'instagram',
      title: 'Posts do Instagram ligados',
      description: 'Cole o link de cada post.',
      type: 'array',
      fieldset: 'mais',
      of: [{type: 'url', validation: (r) => r.uri({scheme: ['https']})}],
      validation: (r) => r.max(3),
    }),
    defineField({
      name: 'seo',
      title: 'Google e compartilhamento',
      description: 'Só se quiser um título ou descrição diferentes no Google.',
      type: 'object',
      fieldset: 'mais',
      fields: [
        defineField({name: 'titulo', title: 'Título no Google', type: 'string', validation: (r) => r.max(60)}),
        defineField({name: 'descricao', title: 'Descrição no Google', type: 'text', rows: 2, validation: (r) => r.max(160)}),
        defineField({name: 'imagem', title: 'Imagem de compartilhamento', type: 'imagemComAlt'}),
      ],
    }),
    // Campo antigo, mantido só para não perder dados; a home agora é editada em "Página inicial".
    defineField({name: 'destaqueHome', type: 'boolean', hidden: true}),
  ],
  orderings: [
    {title: 'Mais recentes', name: 'recentes', by: [{field: 'dataPublicacao', direction: 'desc'}]},
    {title: 'Título (A–Z)', name: 'titulo', by: [{field: 'titulo', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'titulo', categoria: 'categoria.nome', eixo: 'eixoRef.nome', formato: 'formato', media: 'capa', data: 'dataPublicacao'},
    prepare({title, categoria, eixo, formato, media, data}) {
      const f = categoria || FORMATOS.find((x) => x.value === formato)?.title || ''
      const e = eixo || ''
      const agendado = data && new Date(data) > new Date() ? `agendado para ${new Date(data).toLocaleDateString('pt-BR')}` : ''
      return {title: title || 'Sem título', subtitle: [f, e, agendado].filter(Boolean).join(' · '), media: media ?? DocumentTextIcon}
    },
  },
})
