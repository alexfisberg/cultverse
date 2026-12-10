// Destaques do acervo: documento único que controla o carrossel do topo de /conteudos.
// Vazio = o site mostra os 3 conteúdos mais recentes. Com itens fixados, eles vêm primeiro
// e os mais recentes completam até 3.
import {defineField, defineType} from 'sanity'
import {StarIcon} from '@sanity/icons/Star'

export const acervoDestaques = defineType({
  name: 'acervoDestaques',
  title: 'Destaques do acervo',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'fixados',
      title: 'Conteúdos no carrossel do acervo',
      description:
        'Escolha até 3, na ordem em que devem aparecer. Se ficar vazio, entram os 3 mais recentes.',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'conteudo'}]}],
      validation: (r) => r.unique().max(3),
    }),
    defineField({
      name: 'trocaAutomatica',
      title: 'Passar os destaques sozinho',
      description: 'Troca a cada 7 segundos. Para quando a pessoa passa o mouse ou prefere menos movimento.',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {prepare: () => ({title: 'Destaques do acervo'})},
})
