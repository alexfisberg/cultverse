import {conteudo} from './conteudo'
import {palavraChave, personagem, categoria, eixo} from './taxonomias'
import {textosSite} from './textosSite'
import {imagemComAlt, video, galeria, citacaoDestacada, corpo} from './objects/blocos'
import {acervoDestaques} from './acervoDestaques'
import {paginaInicial} from './paginaInicial'

export const schemaTypes = [
  conteudo,
  paginaInicial, // documento único
  acervoDestaques, // documento único
  textosSite, // documento único
  categoria,
  eixo,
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
