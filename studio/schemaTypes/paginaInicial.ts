// Página inicial: documento único com os textos e imagens da home que a Anna pode trocar.
// O layout continua no código; aqui ficam só as palavras e as imagens.
// Campo vazio = o site usa o texto atual (o mesmo do canvas aprovado).
import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'

export const paginaInicial = defineType({
  name: 'paginaInicial',
  title: 'Página inicial',
  type: 'document',
  icon: HomeIcon,
  groups: [
    {name: 'abertura', title: 'Abertura', default: true},
    {name: 'temas', title: 'Novas perspectivas'},
    {name: 'anna', title: 'Anna Beatriz'},
    {name: 'perguntas', title: 'Perguntas frequentes'},
  ],
  fields: [
    // ---- Abertura ----
    defineField({
      name: 'titulo',
      title: 'Título',
      type: 'string',
      group: 'abertura',
      placeholder: 'Mitos e símbolos para compreender o que você vive.',
      validation: (r) => r.max(90),
    }),
    defineField({
      name: 'destaque',
      title: 'Palavra em destaque no título',
      description: 'Esta palavra aparece em itálico vinho. Deixe vazio para o título todo igual.',
      type: 'string',
      group: 'abertura',
      placeholder: 'você',
    }),
    defineField({
      name: 'apoio',
      title: 'Texto de apoio',
      description: 'Cada linha vira uma linha no site.',
      type: 'text',
      rows: 4,
      group: 'abertura',
      validation: (r) => r.max(420),
    }),
    defineField({name: 'imagem', title: 'Imagem da abertura', type: 'imagemComAlt', group: 'abertura'}),
    defineField({
      name: 'legendaImagem',
      title: 'Frase sob a imagem',
      type: 'string',
      group: 'abertura',
      placeholder: 'o símbolo não dá uma resposta pronta.',
    }),

    // ---- Novas perspectivas (4 cards) ----
    defineField({
      name: 'temas',
      title: 'Cards da seção "Novas perspectivas"',
      description: 'Até 4. Arraste para mudar a ordem.',
      type: 'array',
      group: 'temas',
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          name: 'tema',
          type: 'object',
          fields: [
            defineField({name: 'rotulo', title: 'Tema', type: 'string', placeholder: 'Símbolos & Significados', validation: (r) => r.required()}),
            defineField({name: 'titulo', title: 'Pergunta', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'resumo', title: 'Resumo', type: 'text', rows: 2}),
            defineField({name: 'imagem', title: 'Imagem', type: 'imagemComAlt'}),
            defineField({
              name: 'conteudo',
              title: 'Leva para o conteúdo',
              description: 'Se ficar vazio, o card leva para o acervo.',
              type: 'reference',
              to: [{type: 'conteudo'}],
            }),
            defineField({name: 'emDesenvolvimento', title: 'Mostrar "texto em desenvolvimento"', type: 'boolean', initialValue: false}),
          ],
          preview: {select: {title: 'titulo', subtitle: 'rotulo', media: 'imagem'}},
        }),
      ],
    }),

    // ---- Anna ----
    defineField({
      name: 'apresentacao',
      title: 'Apresentação da Anna',
      description: 'Deixe uma linha em branco entre os parágrafos.',
      type: 'text',
      rows: 6,
      group: 'anna',
    }),
    defineField({name: 'fotoAnna', title: 'Foto', type: 'imagemComAlt', group: 'anna'}),

    // ---- Perguntas frequentes ----
    defineField({
      name: 'perguntas',
      title: 'Perguntas frequentes',
      description: 'Arraste para mudar a ordem. A primeira aparece aberta.',
      type: 'array',
      group: 'perguntas',
      of: [
        defineArrayMember({
          name: 'perguntaFrequente',
          type: 'object',
          fields: [
            defineField({name: 'pergunta', title: 'Pergunta', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'resposta', title: 'Resposta', type: 'text', rows: 4, validation: (r) => r.required()}),
          ],
          preview: {select: {title: 'pergunta', subtitle: 'resposta'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Página inicial'})},
})
