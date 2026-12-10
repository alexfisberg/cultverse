// Conteúdo do acervo: um único tipo com 4 formatos (ensaio, nota, ensaio visual, vídeo).
// Os campos aparecem ou somem conforme o formato escolhido, para o painel ficar simples.
import {defineField, defineType} from 'sanity'

const FORMATOS = [
  {title: 'Ensaio', value: 'ensaio'},
  {title: 'Nota', value: 'nota'},
  {title: 'Ensaio visual', value: 'visual'},
  {title: 'Vídeo', value: 'video'},
]

const EIXOS = [
  {title: 'Arquétipos', value: 'arquetipos'},
  {title: 'Mitos & Símbolos', value: 'mitos-ciclos'},
  {title: 'Psique & Sombra', value: 'psique-sombra'},
]

const PROXIMO_PASSO = [
  {title: 'Por onde começar?', value: 'questionario'},
  {title: 'Lista do Código Arcana', value: 'codigo-arcana'},
  {title: 'Falar com Anna (WhatsApp)', value: 'whatsapp'},
  {title: 'Newsletter', value: 'newsletter'},
]

export const conteudo = defineType({
  name: 'conteudo',
  title: 'Conteúdo',
  type: 'document',
  groups: [
    {name: 'texto', title: 'Texto', default: true},
    {name: 'organizacao', title: 'Organização'},
    {name: 'publicacao', title: 'Publicação e SEO'},
  ],
  fields: [
    defineField({
      name: 'formato',
      title: 'Formato',
      type: 'string',
      group: 'texto',
      options: {list: FORMATOS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'ensaio',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'titulo',
      title: 'Título',
      type: 'string',
      group: 'texto',
      validation: (r) => r.required().max(140),
    }),
    defineField({
      name: 'slug',
      title: 'Endereço',
      description: 'Parte final do link: cultverse.com.br/conteudos/…',
      type: 'slug',
      group: 'texto',
      options: {source: 'titulo', maxLength: 80},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'resumo',
      title: 'Resumo',
      description: 'Aparece no acervo, no Google e quando o link é compartilhado.',
      type: 'text',
      rows: 2,
      group: 'texto',
      validation: (r) => r.required().max(160),
    }),
    defineField({
      name: 'capa',
      title: 'Imagem de capa',
      type: 'imagemComAlt',
      group: 'texto',
      // Nota pode não ter imagem: no acervo ela vira um cartão só de texto.
      validation: (r) =>
        r.custom((valor, ctx) =>
          (ctx.document as any)?.formato !== 'nota' && !valor
            ? 'A capa é obrigatória para ensaio, ensaio visual e vídeo.'
            : true,
        ),
    }),
    defineField({
      name: 'videoCapa',
      title: 'Vídeo de capa (opcional)',
      description:
        'Vídeo curto em loop, sem som (até 15 s, MP4 ou WebM, até 8 MB). Substitui a foto no carrossel e no topo do conteúdo; a foto continua sendo usada no mosaico e no compartilhamento.',
      type: 'file',
      group: 'texto',
      options: {accept: 'video/mp4,video/webm'},
    }),
    defineField({
      name: 'video',
      title: 'Vídeo principal',
      type: 'video',
      group: 'texto',
      hidden: ({document}) => document?.formato !== 'video',
      validation: (r) =>
        r.custom((valor, ctx) =>
          (ctx.document as any)?.formato === 'video' && !valor ? 'Cole o link do vídeo.' : true,
        ),
    }),
    defineField({
      name: 'galeria',
      title: 'Sequência de imagens',
      type: 'galeria',
      group: 'texto',
      hidden: ({document}) => document?.formato !== 'visual',
    }),
    defineField({
      name: 'corpo',
      title: 'Corpo do texto',
      type: 'corpo',
      group: 'texto',
      // Na nota, o "corpo" é o próprio resumo; o editor longo some.
      hidden: ({document}) => document?.formato === 'nota',
    }),
    defineField({
      name: 'perguntaFinal',
      title: 'Para levar com você',
      description: 'Pergunta opcional que fecha o texto.',
      type: 'string',
      group: 'texto',
    }),

    // ---- Organização ----
    defineField({
      name: 'eixo',
      title: 'Eixo',
      type: 'string',
      group: 'organizacao',
      options: {list: EIXOS, layout: 'dropdown'},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'palavrasChave',
      title: 'Palavras-chave',
      description: 'Busque uma existente ou crie uma nova sem sair daqui.',
      type: 'array',
      group: 'organizacao',
      of: [{type: 'reference', to: [{type: 'palavraChave'}]}],
      validation: (r) => r.unique().max(8),
    }),
    defineField({
      name: 'personagens',
      title: 'Mitos e personagens',
      type: 'array',
      group: 'organizacao',
      of: [{type: 'reference', to: [{type: 'personagem'}]}],
      validation: (r) => r.unique(),
    }),
    defineField({
      name: 'relacionados',
      title: 'Conteúdos relacionados (opcional)',
      description: 'Se ficar vazio, o site escolhe 3 pelo eixo e pelas palavras-chave.',
      type: 'array',
      group: 'organizacao',
      of: [{type: 'reference', to: [{type: 'conteudo'}]}],
      validation: (r) => r.unique().max(3),
    }),
    defineField({
      name: 'instagram',
      title: 'Posts do Instagram ligados',
      description: 'Cole o link de cada post (instagram.com/p/…).',
      type: 'array',
      group: 'organizacao',
      of: [{type: 'url', validation: (r) => r.uri({scheme: ['https']})}],
      validation: (r) => r.max(3),
    }),

    // ---- Publicação ----
    defineField({
      name: 'proximoPasso',
      title: 'Próximo passo',
      description: 'O bloco que aparece no fim do conteúdo.',
      type: 'string',
      group: 'publicacao',
      options: {list: PROXIMO_PASSO},
      initialValue: 'questionario',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'destaqueHome',
      title: 'Destacar na home',
      type: 'boolean',
      group: 'publicacao',
      initialValue: false,
    }),
    defineField({
      name: 'dataPublicacao',
      title: 'Data de publicação',
      description: 'Uma data futura faz o conteúdo aparecer só a partir dela.',
      type: 'datetime',
      group: 'publicacao',
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'seo',
      title: 'SEO e compartilhamento (opcional)',
      type: 'object',
      group: 'publicacao',
      options: {collapsible: true, collapsed: true},
      fields: [
        defineField({name: 'titulo', title: 'Título no Google', type: 'string', validation: (r) => r.max(60)}),
        defineField({name: 'descricao', title: 'Descrição no Google', type: 'text', rows: 2, validation: (r) => r.max(160)}),
        defineField({name: 'imagem', title: 'Imagem de compartilhamento', type: 'imagemComAlt'}),
      ],
    }),
  ],
  orderings: [
    {title: 'Mais recentes', name: 'recentes', by: [{field: 'dataPublicacao', direction: 'desc'}]},
  ],
  preview: {
    select: {title: 'titulo', formato: 'formato', eixo: 'eixo', media: 'capa'},
    prepare({title, formato, eixo, media}) {
      const f = FORMATOS.find((x) => x.value === formato)?.title ?? ''
      const e = EIXOS.find((x) => x.value === eixo)?.title ?? ''
      return {title, subtitle: [f, e].filter(Boolean).join(' · '), media}
    },
  },
})
