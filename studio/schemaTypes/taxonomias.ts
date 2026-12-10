// Palavras-chave e Mitos & personagens: documentos próprios, para cada um ter uma página
// (/conteudos/palavra/limiar, /mitos/janus) e para não haver "Sonho" e "sonhos" duplicados.
import {defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons/Tag'
import {UsersIcon} from '@sanity/icons/Users'

export const palavraChave = defineType({
  name: 'palavraChave',
  title: 'Palavra',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({name: 'nome', title: 'Palavra', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Endereço',
      description: 'Deixe vazio: o site cria a partir do nome.',
      type: 'slug',
      options: {source: 'nome', maxLength: 48},
      hidden: ({value}) => !value,
    }),
    defineField({
      name: 'descricao',
      title: 'Texto curto da página da palavra (opcional)',
      type: 'text',
      rows: 3,
    }),
  ],
  preview: {select: {title: 'nome'}},
})

export const personagem = defineType({
  name: 'personagem',
  title: 'Mito ou personagem',
  type: 'document',
  icon: UsersIcon,
  fields: [
    defineField({name: 'nome', title: 'Nome', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Endereço',
      description: 'Deixe vazio: o site cria a partir do nome.',
      type: 'slug',
      options: {source: 'nome', maxLength: 48},
      hidden: ({value}) => !value,
    }),
    defineField({
      name: 'tradicao',
      title: 'Tradição',
      type: 'string',
      options: {list: ['Grega', 'Romana', 'Nórdica', 'Egípcia', 'Iorubá', 'Tupi-guarani', 'Bíblica', 'Outra']},
    }),
    defineField({
      name: 'simboliza',
      title: 'Em poucas palavras',
      description: 'Aparece ao lado do nome, ex.: "portas e começos".',
      type: 'string',
      validation: (r) => r.max(40),
    }),
    defineField({name: 'resumo', title: 'Quem é', type: 'text', rows: 4}),
    defineField({name: 'imagem', title: 'Imagem', type: 'imagemComAlt'}),
  ],
  preview: {select: {title: 'nome', subtitle: 'simboliza', media: 'imagem'}},
})
