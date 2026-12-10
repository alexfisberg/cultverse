// Textos e imagens da home usados quando o campo correspondente da "Página inicial"
// estiver vazio no painel. São os textos do canvas aprovado.
export const homePadrao = {
  titulo: 'Mitos e símbolos para compreender o que você vive.',
  destaque: 'você',
  apoio: 'Há histórias que nos ajudam a entender a nossa.\nAo explorar mitos e símbolos, podemos reconhecer padrões nas escolhas, dar nome às emoções e perceber o que antes passava despercebido.\nUm convite para acolher nossas contradições e descobrir novas possibilidades diante do que vivemos.',
  imagem: {url: '/img/abertura-cultverse.jpg', alt: 'Colagem simbólica com figura feminina de cabelos dourados, lua vermelha, rosa dos ventos e paisagem oriental'},
  legendaImagem: 'o símbolo não dá uma resposta pronta.',
  temas: [
    {rotulo: 'Símbolos & Significados', slug: 'o-que-uma-chave-representa', imagem: {url: '/img/p-chave.jpg', alt: 'Colagem do post sobre o simbolismo da chave'},
     titulo: 'O que uma chave representa além de abrir uma porta?', resumo: 'A chave como símbolo de acesso, descoberta e das decisões que acompanham novas possibilidades.', emDesenvolvimento: false},
    {rotulo: 'Mitos & Escolhas', slug: 'por-que-orfeu-olhou-para-tras', imagem: {url: '/img/p-orfeu.jpg', alt: 'Orfeu e Eurídice, do post Amor & Perda'}, emDesenvolvimento: true,
     titulo: 'Que histórias antigas continuam vivendo nas suas escolhas?', resumo: 'Mitos que ajudam a reconhecer conflitos, compreender motivações e refletir sobre os caminhos que você escolhe.'},
    {rotulo: 'Psicologia & Vida Cotidiana', slug: 'ate-onde-somos-responsaveis-pelo-outro', imagem: {url: '/img/p-cuidador.jpg', alt: 'Post Arquétipo Cuidador'}, emDesenvolvimento: true,
     titulo: 'Quanto de você encontra espaço nas suas relações?', resumo: 'Reflexões sobre vínculos, limites e os papéis que assumimos para pertencer.'},
    {rotulo: 'Arquétipos & Autoconhecimento', slug: 'quando-compreender-adia-a-experiencia', imagem: {url: '/img/g-sabio.jpg', alt: 'Escultura de um sábio pensativo, do post Arquétipo O Sábio'},
     titulo: 'Quando a busca por compreender se torna uma forma de adiar a experiência?', resumo: 'O arquétipo do Sábio e a relação entre buscar conhecimento, tomar decisões e viver o que se aprende.', emDesenvolvimento: false},
  ] as {_key?: string; rotulo: string; slug?: string; imagem?: {url: string; alt: string}; titulo: string; resumo?: string; emDesenvolvimento?: boolean}[],
  apresentacao: '',
  fotoAnna: {url: '/img/anna-beatriz.jpg', alt: 'Anna Beatriz, de óculos e cabelos grisalhos, segurando um livro aberto de mitologia'},
  perguntas: [
    ['Qual é a diferença entre um olhar objetivo e um olhar simbólico?', 'O olhar objetivo identifica fatos, características e funções. O olhar simbólico investiga os sentidos que algo pode ganhar na nossa experiência. Uma chave abre uma porta e também pode representar acesso, descoberta ou responsabilidade. Os dois olhares se complementam e ampliam nossa compreensão.'],
    ['O que os mitos têm a ver com a minha vida?', 'Os mitos dão forma a experiências humanas como amar, perder, escolher, disputar e recomeçar. Ao acompanhar essas histórias, podemos reconhecer nossos próprios conflitos e encontrar perspectivas para compreender o que estamos vivendo.'],
    ['Por que os deuses e os heróis dos mitos são tão imperfeitos?', 'Em muitas narrativas, eles sentem ciúme, medo, orgulho e desejo. Erram, enfrentam consequências e revelam contradições que também reconhecemos em nós. Essas imperfeições os tornam próximos, vivos e inspiradores: suas histórias permitem refletir sobre nossas forças, nossos limites e nossas possibilidades de transformação.'],
    ['Como os símbolos podem ampliar minha percepção?', 'Um símbolo reúne sentidos que vão além do que percebemos à primeira vista. Explorar uma imagem, um objeto ou uma cena pode nos ajudar a reconhecer sentimentos e relações que ainda não conseguimos nomear. Assim, aspectos antes despercebidos ganham espaço e abrem novas formas de compreender a experiência.'],
    ['Por que histórias tão antigas continuam fazendo sentido hoje?', 'As formas de viver mudam, e muitas questões humanas atravessam o tempo: pertencimento, autonomia, amor, perda e busca de sentido. Os mitos continuam sendo reinterpretados porque cada época encontra nessas histórias perguntas que também são suas.'],
    ['Preciso conhecer mitologia ou psicologia para acompanhar os conteúdos?', 'Você pode começar pela curiosidade e por uma pergunta da sua própria vida. Os conteúdos apresentam os conceitos de forma acessível e os conectam a situações cotidianas. Cada texto pode ser um ponto de partida para aprofundar o tema no seu ritmo.'],
    ['[Psicoterapia junguiana: pergunta atual do site]', '[Resposta a trazer do site atual.]'],
  ].map(([pergunta, resposta]) => ({pergunta, resposta, _key: undefined as string | undefined})),
}
export type Home = typeof homePadrao
