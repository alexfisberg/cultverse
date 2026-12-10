import type {StructureResolver} from 'sanity/structure'
import {HomeIcon} from '@sanity/icons/Home'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {StarIcon} from '@sanity/icons/Star'
import {TagIcon} from '@sanity/icons/Tag'
import {UsersIcon} from '@sanity/icons/Users'
import {TextIcon} from '@sanity/icons/Text'
import {FolderIcon} from '@sanity/icons/Folder'
import {SplitVerticalIcon} from '@sanity/icons/SplitVertical'

// Menu do painel na ordem em que a Anna usa, como no slide da apresentação.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('cultVERSE')
    .items([
      S.listItem()
        .title('Conteúdos')
        .icon(DocumentTextIcon)
        .child(
          S.documentTypeList('conteudo')
            .title('Conteúdos')
            .defaultOrdering([{field: 'dataPublicacao', direction: 'desc'}])
            .initialValueTemplates([
              S.initialValueTemplateItem('conteudo-ensaio'),
              S.initialValueTemplateItem('conteudo-nota'),
              S.initialValueTemplateItem('conteudo-visual'),
              S.initialValueTemplateItem('conteudo-video'),
            ]),
        ),
      S.listItem()
        .title('Página inicial')
        .icon(HomeIcon)
        .child(S.document().schemaType('paginaInicial').documentId('paginaInicial').title('Página inicial')),
      S.listItem()
        .title('Destaques do acervo')
        .icon(StarIcon)
        .child(S.document().schemaType('acervoDestaques').documentId('acervoDestaques').title('Destaques do acervo')),
      S.listItem()
        .title('Textos do site')
        .icon(TextIcon)
        .child(S.document().schemaType('textosSite').documentId('textosSite').title('Textos do site')),
      S.divider(),
      S.documentTypeListItem('categoria').title('Categorias').icon(FolderIcon),
      S.documentTypeListItem('eixo').title('Eixos').icon(SplitVerticalIcon),
      S.documentTypeListItem('palavraChave').title('Palavras').icon(TagIcon),
      S.documentTypeListItem('personagem').title('Mitos e personagens').icon(UsersIcon),
    ])
