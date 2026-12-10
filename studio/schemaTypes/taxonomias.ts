// Palavras-chave e Mitos & personagens: documentos próprios, para cada um ter uma página
// (/conteudos/palavra/limiar, /mitos/janus) e para não haver "Sonho" e "sonhos" duplicados.
import {defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons/Tag'
import {UsersIcon} from '@sanity/icons/Users'
import {FolderIcon} from '@sanity/icons/Folder'
import {SplitVerticalIcon} from '@sanity/icons/SplitVertical'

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

// Categorias do acervo (Ensaio, Nota, Vídeo...). A Anna pode renomear e criar novas.
// O "tipo de página" define como o conteúdo é montado no site.
export const TIPOS_PAGINA = [
  {title: 'Texto com capa', value: 'texto'},
  {title: 'Nota curta (sem capa)', value: 'nota'},
  {title: 'Sequência de imagens', value: 'imagens'},
  {title: 'Vídeo', value: 'video'},
]

export const categoria = defineType({
  name: 'categoria',
  title: 'Categoria',
  type: 'document',
  icon: FolderIcon,
  fields: [
    defineField({name: 'nome', title: 'Nome', description: 'Como aparece no site, ex.: Ensaio, Resenha, Entrevista.', type: 'string', validation: (r) => r.required().max(40)}),
    defineField({
      name: 'tipo',
      title: 'Tipo de página',
      description: 'Define como o conteúdo dessa categoria é montado no site.',
      type: 'string',
      options: {list: TIPOS_PAGINA, layout: 'radio'},
      initialValue: 'texto',
      validation: (r) => r.required(),
    }),
    defineField({name: 'plural', title: 'Nome no plural (filtros do acervo)', type: 'string', placeholder: 'Ensaios'}),
    defineField({name: 'slug', title: 'Endereço', type: 'slug', options: {source: 'nome', maxLength: 40}, hidden: ({value}) => !value}),
  ],
  preview: {
    select: {title: 'nome', tipo: 'tipo'},
    prepare: ({title, tipo}) => ({title, subtitle: TIPOS_PAGINA.find((t) => t.value === tipo)?.title}),
  },
})

// Eixos temáticos (Arquétipos, Mitos & Símbolos, Psique & Sombra). Renomeáveis; a Anna pode criar outros.
export const eixo = defineType({
  name: 'eixo',
  title: 'Eixo',
  type: 'document',
  icon: SplitVerticalIcon,
  fields: [
    defineField({name: 'nome', title: 'Nome', type: 'string', validation: (r) => r.required().max(40)}),
    defineField({name: 'ordem', title: 'Ordem nos filtros', type: 'number', initialValue: 10}),
    defineField({name: 'slug', title: 'Endereço', type: 'slug', options: {source: 'nome', maxLength: 40}, hidden: ({value}) => !value}),
  ],
  orderings: [{title: 'Ordem', name: 'ordem', by: [{field: 'ordem', direction: 'asc'}]}],
})
