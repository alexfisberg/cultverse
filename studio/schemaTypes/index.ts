import {conteudo} from './conteudo'
import {palavraChave, personagem} from './taxonomias'
import {imagemComAlt, video, galeria, citacaoDestacada, corpo} from './objects/blocos'
import {acervoDestaques} from './acervoDestaques'
import {paginaInicial} from './paginaInicial'

export const schemaTypes = [
  conteudo,
  paginaInicial, // documento único
  acervoDestaques, // documento único
  palavraChave,
  personagem,
  imagemComAlt,
  video,
  galeria,
  citacaoDestacada,
  corpo,
  // Próximos tipos (já descritos no doc de arquitetura): perguntaReflexao, oferta,
  // perguntaFrequente, questionario e configuracoes (documento único).
]
