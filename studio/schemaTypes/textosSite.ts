// Textos do site editados no modo de edição (clicando no próprio site).
// Cada item é um trecho de texto identificado por uma chave. Item apagado = volta o texto original.
import {defineArrayMember, defineField, defineType} from 'sanity'
import {TextIcon} from '@sanity/icons/Text'

export const textosSite = defineType({
  name: 'textosSite',
  title: 'Textos do site',
  type: 'document',
  icon: TextIcon,
  description: 'O jeito mais fácil de editar é pelo próprio site: entre no painel e clique em "Editar esta página".',
  fields: [
    defineField({
      name: 'itens',
      title: 'Textos alterados',
      description: 'Para voltar ao texto original de um trecho, apague o item.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'texto',
          type: 'object',
          fields: [
            defineField({name: 'chave', title: 'Onde fica', type: 'string', readOnly: true}),
            defineField({name: 'valor', title: 'Texto', type: 'text', rows: 3}),
          ],
          preview: {select: {title: 'valor', subtitle: 'chave'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Textos do site'})},
})
