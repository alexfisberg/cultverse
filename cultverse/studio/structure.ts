import type {StructureResolver} from 'sanity/structure'

// Menu do painel em português, na ordem em que a Anna usa.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Painel')
    .items([
      S.listItem()
        .title('Conteúdos')
        .child(S.documentTypeList('conteudo').title('Conteúdos').defaultOrdering([{field: 'dataPublicacao', direction: 'desc'}])),
      S.listItem()
        .title('Destaques do acervo')
        .id('acervoDestaques')
        .child(S.document().schemaType('acervoDestaques').documentId('acervoDestaques')),
      S.divider(),
      S.documentTypeListItem('palavraChave').title('Palavras-chave'),
      S.documentTypeListItem('personagem').title('Mitos e personagens'),
    ])
