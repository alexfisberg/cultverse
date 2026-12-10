// Blocos reutilizáveis: imagem com texto alternativo, vídeo, galeria, citação destacada
// e o editor do corpo do texto, que permite intercalar tudo isso.
import {defineArrayMember, defineField, defineType} from 'sanity'

export const imagemComAlt = defineType({
  name: 'imagemComAlt',
  title: 'Imagem',
  type: 'image',
  options: {hotspot: true}, // a Anna escolhe o ponto de foco do recorte
  fieldsets: [{name: 'extra', title: 'Legenda e crédito (opcional)', options: {collapsible: true, collapsed: true}}],
  fields: [
    defineField({
      name: 'alt',
      title: 'Texto alternativo',
      description: 'Descreva a imagem em uma frase, para quem não pode vê-la.',
      type: 'string',
      validation: (r) => r.required().error('Descreva a imagem em uma frase.'),
    }),
    defineField({name: 'legenda', title: 'Legenda', type: 'string', fieldset: 'extra'}),
    defineField({name: 'credito', title: 'Crédito', type: 'string', fieldset: 'extra'}),
  ],
})

export const video = defineType({
  name: 'video',
  title: 'Vídeo',
  type: 'object',
  fields: [
    defineField({
      name: 'url',
      title: 'Link do vídeo',
      description: 'YouTube, Vimeo ou Instagram (Reels).',
      type: 'url',
      validation: (r) =>
        r.required().custom((u?: string) =>
          !u || /(youtube\.com|youtu\.be|vimeo\.com|instagram\.com)/.test(u)
            ? true
            : 'Use um link do YouTube, Vimeo ou Instagram.',
        ),
    }),
    defineField({name: 'legenda', title: 'Legenda', type: 'string'}),
  ],
  preview: {select: {title: 'legenda', subtitle: 'url'}, prepare: ({title, subtitle}) => ({title: title || 'Vídeo', subtitle})},
})

export const galeria = defineType({
  name: 'galeria',
  title: 'Galeria',
  type: 'object',
  fields: [
    defineField({
      name: 'imagens',
      title: 'Imagens',
      type: 'array',
      of: [defineArrayMember({type: 'imagemComAlt'})],
      options: {layout: 'grid'},
      validation: (r) => r.min(2).max(12),
    }),
  ],
  preview: {
    select: {imagens: 'imagens'},
    prepare: ({imagens}) => ({title: `Galeria · ${imagens?.length ?? 0} imagens`, media: imagens?.[0]}),
  },
})

export const citacaoDestacada = defineType({
  name: 'citacaoDestacada',
  title: 'Citação destacada',
  type: 'object',
  fields: [
    defineField({name: 'texto', title: 'Texto', type: 'text', rows: 3, validation: (r) => r.required()}),
    defineField({name: 'autoria', title: 'Autoria (opcional)', type: 'string'}),
  ],
  preview: {select: {title: 'texto', subtitle: 'autoria'}},
})

// Corpo do texto: Portable Text. Só os estilos que o design usa, para o texto
// nunca sair do padrão visual (sem cores, sem fontes, sem tamanhos livres).
export const corpo = defineType({
  name: 'corpo',
  title: 'Corpo do texto',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Parágrafo', value: 'normal'},
        {title: 'Subtítulo', value: 'h2'},
        {title: 'Citação', value: 'blockquote'},
      ],
      lists: [
        {title: 'Lista', value: 'bullet'},
        {title: 'Numerada', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Negrito', value: 'strong'},
          {title: 'Itálico', value: 'em'},
        ],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [defineField({name: 'href', title: 'Endereço', type: 'url', validation: (r) => r.uri({allowRelative: true, scheme: ['https', 'mailto']})})],
          },
          {
            // Link interno para outro conteúdo do acervo: não quebra se o endereço mudar.
            name: 'linkInterno',
            title: 'Link para conteúdo do acervo',
            type: 'object',
            fields: [defineField({name: 'ref', title: 'Conteúdo', type: 'reference', to: [{type: 'conteudo'}]})],
          },
        ],
      },
    }),
    defineArrayMember({type: 'imagemComAlt'}),
    defineArrayMember({type: 'galeria'}),
    defineArrayMember({type: 'video'}),
    defineArrayMember({type: 'citacaoDestacada'}),
  ],
})
