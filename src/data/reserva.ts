// Conteúdo de reserva: aparece enquanto a Sanity não tiver conteúdo publicado.
// É o mesmo conteúdo das pranchetas aprovadas. Textos entre colchetes estão a definir.
import type {Conteudo, Termo} from '../lib/conteudo'

let k = 0
const chave = () => 'k' + ++k
const par = (text: string, style = 'normal') => ({_type: 'block', _key: chave(), style, markDefs: [], children: [{_type: 'span', _key: chave(), text, marks: []}]})

export const palavras: Termo[] = [
  ['chave', 'chave'], ['limiar', 'limiar'], ['escolha', 'escolha'], ['ankh', 'ankh'], ['Outro Mundo', 'outro-mundo'],
  ['olhar para trás', 'olhar-para-tras'], ['herança', 'heranca'], ['mito pessoal', 'mito-pessoal'], ['sábio', 'sabio'],
  ['conhecimento', 'conhecimento'], ['transformação', 'transformacao'], ['sereias', 'sereias'], ['passagens', 'passagens'],
  ['símbolo', 'simbolo'], ['inconsciente', 'inconsciente'], ['sonhos', 'sonhos'], ['sombra', 'sombra'],
  ['vínculos', 'vinculos'], ['limites', 'limites'], ['padrões', 'padroes'],
].map(([nome, slug]) => ({nome, slug}))
const P = (...slugs: string[]) => slugs.map((s) => palavras.find((p) => p.slug === s)!)

export const personagens: Termo[] = [
  {nome: 'Eurídice', slug: 'euridice', simboliza: 'a volta às sombras', tradicao: 'Grega'},
  {nome: 'Hades', slug: 'hades', simboliza: 'o mundo dos mortos', tradicao: 'Grega'},
  {nome: 'Hécate', slug: 'hecate', simboliza: 'encruzilhadas', tradicao: 'Grega'},
  {nome: 'Hermes', slug: 'hermes', simboliza: 'passagens e mensagens', tradicao: 'Grega'},
  {nome: 'Janus', slug: 'janus', simboliza: 'portas e começos', tradicao: 'Romana'},
  {nome: 'Orfeu', slug: 'orfeu', simboliza: 'o olhar para trás', tradicao: 'Grega'},
  {nome: 'Perséfone', slug: 'persefone', simboliza: 'descida e retorno', tradicao: 'Grega'},
  {nome: 'Sereias', slug: 'sereias', simboliza: 'o canto que seduz', tradicao: 'Grega'},
]
const M = (...slugs: string[]) => slugs.map((s) => personagens.find((p) => p.slug === s)!)
const img = (url: string, alt: string, credito?: string) => ({url, alt, credito})
const aDefinir = [par('[Texto a definir pela Anna. Este conteúdo entra pelo painel.]')]

export const conteudos: Conteudo[] = [
  {
    id: 'c-chave', slug: 'o-que-uma-chave-representa', formato: 'ensaio', eixo: 'psique-sombra',
    titulo: 'O que uma chave representa além de abrir uma porta?',
    resumo: 'A chave como símbolo de acesso, descoberta e das decisões que acompanham novas possibilidades.',
    capa: img('/img/p-chave.jpg', 'Ilustração de uma chave antiga sobre fundo creme e mostarda', 'Arte: cultVERSE'),
    palavras: P('chave', 'limiar', 'escolha', 'ankh', 'outro-mundo'), personagens: M('hecate', 'janus'),
    data: '2026-11-20T09:00:00-03:00', destaqueHome: true, proximoPasso: 'questionario', minutos: 4,
    perguntaFinal: 'Diante de qual porta você está neste momento?',
    instagram: ['/img/g-chave.jpg', '/img/g-hermes.jpg', '/img/g-quem-guia.jpg'],
    corpo: [
      par('Abrir e fechar. Prender e libertar. A chave é um dos símbolos mais antigos da humanidade, e cada cultura criou a sua: no Egito, ligada à vida; na Grécia, às passagens entre mundos; entre os celtas, ao acesso ao Outro Mundo.'),
      par('[A partir daqui, texto provisório para o layout. O ensaio completo da Anna entra pelo painel.]'),
      par('Em muitas tradições, a chave aparece nas mãos de quem guarda as passagens. Janus, o deus romano dos começos, era representado com uma chave e com dois rostos: um olhando para trás, outro para frente.'),
      par('Abrir também é escolher', 'h2'),
      par('Toda porta aberta deixa outras fechadas. Por isso a chave fala de acesso, mas também de responsabilidade. Quem decide abrir assume o que encontra do outro lado.'),
      {_type: 'citacaoDestacada', _key: chave(), texto: 'A chave não abre só a porta. Abre a pergunta sobre quem somos ao atravessá-la.'},
      par('O símbolo não traz uma resposta pronta. Ele oferece uma imagem para olhar o que estamos vivendo de outro lugar.'),
    ],
  },
  {
    id: 'c-orfeu', slug: 'por-que-orfeu-olhou-para-tras', formato: 'ensaio', eixo: 'mitos-ciclos',
    titulo: 'Amor e perda: por que Orfeu olhou para trás?',
    resumo: 'Conseguiu chegar até o final sem olhar para trás? O mito de Orfeu e Eurídice e a voz que vem de dentro.',
    capa: img('/img/p-orfeu.jpg', 'Pintura de Orfeu e Eurídice se abraçando'),
    palavras: P('olhar-para-tras', 'escolha', 'heranca'), personagens: M('orfeu', 'euridice', 'hades', 'persefone', 'sereias'),
    data: '2026-11-04T09:00:00-03:00', destaqueHome: true, proximoPasso: 'codigo-arcana',
    perguntaFinal: 'O que você ainda volta para conferir, mesmo depois de decidir?',
    corpo: [
      par('Orfeu desceu ao mundo dos mortos para buscar Eurídice. Com a lira, convenceu Hades e Perséfone a devolvê-la. A condição era uma só: seguir em frente sem olhar para trás até alcançar a luz.'),
      par('Faltavam poucos passos quando a dúvida apareceu. Ele se virou, e Eurídice voltou para as sombras.'),
      par('Esse mesmo Orfeu já tinha vencido o canto das sereias. Quem o derrotou foi a voz que vinha de dentro.'),
      par('A gente conhece bem esse momento. A decisão já foi tomada, o caminho já começou, e mesmo assim a gente volta para conferir o que ficou.'),
    ],
  },
  {
    id: 'c-cuidador', slug: 'ate-onde-somos-responsaveis-pelo-outro', formato: 'ensaio', eixo: 'psique-sombra',
    titulo: 'Até onde somos responsáveis pelo bem-estar do outro?',
    resumo: 'O arquétipo do Cuidador: a força de cuidar e o desafio de estabelecer limites.',
    capa: img('/img/p-cuidador.jpg', 'Post Arquétipo Cuidador, com a frase Cuidar é criar vínculos'),
    palavras: P('vinculos', 'limites'), personagens: [], data: '2026-11-17T09:00:00-03:00', destaqueHome: true, proximoPasso: 'whatsapp',
    corpo: [
      par('Cuidar é uma das formas mais importantes de construir vínculos. Envolve generosidade, atenção e responsabilidade. Mas existe um limite delicado entre oferecer apoio e assumir a vida do outro como nossa responsabilidade.'),
      par('Em A Leste do Éden, de John Steinbeck, Lee representa muito bem essa contradição. Sua dedicação à família é uma grande força, mas também revela o quanto podemos adiar nossos próprios desejos enquanto cuidamos de todos ao redor.'),
      par('O arquétipo do Cuidador nos convida a refletir sobre isso: a força de cuidar e o desafio de estabelecer limites. Afinal, estabelecer limites também é uma forma de cuidado. Permite que o outro desenvolva sua autonomia e que nós continuemos presentes na nossa própria vida.'),
    ],
  },
  {
    id: 'c-sabio', slug: 'quando-compreender-adia-a-experiencia', formato: 'ensaio', eixo: 'arquetipos',
    titulo: 'Quando a busca por compreender se torna uma forma de adiar a experiência?',
    resumo: 'O arquétipo do Sábio e a relação entre buscar conhecimento, tomar decisões e viver o que se aprende.',
    capa: img('/img/g-sabio.jpg', 'Escultura de um sábio pensativo'),
    palavras: P('sabio', 'conhecimento'), personagens: [], data: '2026-10-28T09:00:00-03:00', destaqueHome: true, proximoPasso: 'codigo-arcana', corpo: aDefinir,
  },
  {
    id: 'c-quem-guia', slug: 'quem-guia-as-almas', formato: 'video', eixo: 'mitos-ciclos',
    titulo: 'Quem guia as almas?', resumo: 'No dia de Finados, quem mostra o caminho para as almas?',
    capa: img('/img/g-quem-guia.jpg', 'Perfil de mulher misturado a galhos de árvore'),
    video: {url: 'https://www.instagram.com/_cultverse', legenda: '[Link do vídeo a definir no painel]'},
    palavras: P('passagens', 'sombra'), personagens: M('hermes'), data: '2026-11-02T09:00:00-03:00', proximoPasso: 'newsletter', corpo: [],
  },
  {
    id: 'c-sereias', slug: 'sereias-o-que-elas-simbolizam', formato: 'visual', eixo: 'mitos-ciclos',
    titulo: 'Sereias: o que elas simbolizam', resumo: 'Uma sequência de imagens com legendas curtas, para ler devagar.',
    capa: img('/img/g-sereias.jpg', 'Sereia sentada numa pedra, cercada de estrelas douradas'),
    galeria: [img('/img/g-sereias.jpg', 'Sereia sentada numa pedra'), img('/img/g-orfeu.jpg', 'Orfeu e Eurídice'), img('/img/g-transformacao.jpg', 'Folha seca')],
    palavras: P('sereias'), personagens: M('sereias', 'orfeu'), data: '2026-10-20T09:00:00-03:00', proximoPasso: 'newsletter', corpo: aDefinir,
  },
  {
    id: 'c-transformacao', slug: 'arquetipo-da-transformacao', formato: 'ensaio', eixo: 'arquetipos',
    titulo: 'Arquétipo da Transformação', resumo: '[Resumo a definir pela Anna.]',
    capa: img('/img/g-transformacao.jpg', 'Folha seca amarela sobre fundo claro'),
    palavras: P('transformacao'), personagens: [], data: '2026-10-14T09:00:00-03:00', proximoPasso: 'codigo-arcana', corpo: aDefinir,
  },
  {
    id: 'c-hermes', slug: 'hermes-o-mito-por-tras-da-marca', formato: 'ensaio', eixo: 'mitos-ciclos',
    titulo: 'Hermès: o mito por trás da marca', resumo: '[Resumo a definir pela Anna.]',
    capa: img('/img/g-hermes.jpg', 'Escultura de Hermes diante de caixas laranja'),
    palavras: P('passagens'), personagens: M('hermes'), data: '2026-10-07T09:00:00-03:00', proximoPasso: 'newsletter', corpo: aDefinir,
  },
  {
    id: 'n-historias', slug: 'historias-antigas-nas-escolhas', formato: 'nota', eixo: 'mitos-ciclos',
    titulo: 'Que histórias antigas continuam vivendo silenciosamente dentro das suas escolhas de hoje?',
    resumo: 'Olhar para o mito pessoal permite distinguir o que é herança do que é caminho próprio.',
    palavras: P('heranca', 'mito-pessoal', 'escolha'), personagens: [], data: '2026-11-12T09:00:00-03:00', proximoPasso: 'questionario',
  },
  {
    id: 'n-simbolo', slug: 'o-que-um-simbolo-consegue-dizer', formato: 'nota', eixo: 'psique-sombra',
    titulo: 'O que um símbolo consegue dizer quando as suas palavras habituais ainda não dão conta?',
    resumo: 'Imagens, sonhos e incômodos sutis costumam ser cartas enviadas pelo inconsciente.',
    palavras: P('simbolo', 'inconsciente', 'sonhos'), personagens: [], data: '2026-11-08T09:00:00-03:00', proximoPasso: 'questionario',
  },
  {
    id: 'n-escolhas', slug: 'o-que-move-suas-escolhas', formato: 'nota', eixo: 'arquetipos',
    titulo: 'O que move suas escolhas sem que você perceba?',
    resumo: 'Observe o que se repete nas suas decisões: quais desejos, receios e necessidades costumam orientar você?',
    palavras: P('escolha', 'padroes'), personagens: [], data: '2026-10-31T09:00:00-03:00', proximoPasso: 'questionario',
  },
].sort((a, b) => (a.data < b.data ? 1 : -1)) as Conteudo[]

// Carrossel do acervo: fixados pela Anna (aqui, o exemplo das pranchetas)
export const fixados = ['c-chave', 'c-quem-guia', 'c-sabio']
