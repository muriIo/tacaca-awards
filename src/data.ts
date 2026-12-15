export type Person =
  | 'Ana'
  | 'Bigor'
  | 'Gabriel'
  | 'Gustavo'
  | 'Henrique'
  | 'João'
  | 'Júlia'
  | 'Luiza'
  | 'Murilo'
  | 'Odair'
  | 'Sara'
  | 'Thays'
  | 'Thiago'
  | 'Wesley';

export const PEOPLE: readonly Person[] = [
  'Ana',
  'Bigor',
  'Gabriel',
  'Gustavo',
  'Henrique',
  'João',
  'Júlia',
  'Luiza',
  'Murilo',
  'Odair',
  'Sara',
  'Thays',
  'Thiago',
  'Wesley',
];

const slug = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

export const photoOf = (name: Person) => `/people/${slug(name)}.webp`;

/** Recorte quadrado do rosto, para avatares pequenos. */
export const faceOf = (name: Person) => `/people/faces/${slug(name)}.webp`;

/** "Bastidores": uma curiosidade/piada sobre um indicado daquela categoria. */
export interface Backstage {
  person: Person;
  quip: string;
}

/** Easter egg: convidado especial que espia na categoria. Não é votável. */
export interface Cameo {
  name: string;
  /** Foto inteira, para o cartão. */
  photo: string;
  /** Recorte do rosto, para a espiada. */
  face: string;
  text: string;
}

export interface Question {
  title: string;
  options: readonly Person[];
  /** Quantos quiser por categoria, no máximo um por pessoa. */
  backstage?: readonly Backstage[];
  cameo?: Cameo;
}

export const QUESTIONS: readonly Question[] = [
  {
    title: 'O mais romântico do ano',
    options: PEOPLE,
    backstage: [
      { person: 'Gustavo', quip: 'Disse “sim” no altar de olho no gado do sogro.' },
      { person: 'Thiago', quip: 'O novo último romântico: apresentou a Júlia ao grupo em plena Copa.' },
      { person: 'João', quip: 'Mais um ano em busca da noiva prometida.' },
      { person: 'Henrique', quip: 'A Márcia no ataque, ele na defesa.' },
    ],
  },
  {
    title: 'Calouro do ano',
    options: ['Ana', 'Henrique', 'Júlia'],
    backstage: [
      { person: 'Ana', quip: 'Conheceu o grupo inteiro de uma vez, na despedida de solteiro. E ficou.' },
      { person: 'Henrique', quip: 'Fotógrafo oficial: nenhum rolê passa sem registro.' },
      { person: 'Júlia', quip: 'Estreou no grupo na Copa do Mundo. O Brasil caiu, ela ficou.' },
    ],
  },
  {
    title: 'O mais fura-rolê',
    options: PEOPLE,
    backstage: [
      { person: 'Gabriel', quip: 'A família dele faz aniversário toda sexta-feira.' },
      { person: 'Wesley', quip: 'Na praia de maio, a Agiw não liberou: só chegou depois do expediente.' },
      { person: 'Henrique', quip: 'Enrolou tanto pra aparecer em um rolê que pensamos que não gostava da gente.' },
    ],
  },
  {
    title: 'O mais reclamão',
    options: PEOPLE,
    backstage: [{ person: 'Gustavo', quip: 'Praia com ele já vem com advogado do diabo incluso.' }],
  },
  {
    title: 'O que mais arrumou problema',
    options: PEOPLE,
    backstage: [
      { person: 'Bigor', quip: 'Único sóbrio da noite, tirou onda com calma de cada maluco.' },
      { person: 'Luiza', quip: 'Estacionar o Honda Fit custou uma lixeira.' },
      { person: 'Sara', quip: 'Pôs fogo na cozinha do salão de festa. Com a Thays.' },
      { person: 'Thays', quip: 'Sabotou a Agiw: trocou de empresa e ainda levou o João junto.' },
    ],
  },
  {
    title: 'O que mais deu trabalho',
    options: PEOPLE,
    backstage: [
      { person: 'Gustavo', quip: 'Discorda até do cardápio, só pelo esporte.' },
      { person: 'Murilo', quip: 'Comeu o lendário brownie e pediu pra chamar a ambulância.' },
      { person: 'Odair', quip: '“Eu tô bem”, disse, revirando o zóio.' },
      { person: 'Sara', quip: 'Deu PT na própria despedida de solteira.' },
    ],
  },
  {
    title: 'O mais provável de entrar em uma briga',
    options: PEOPLE,
    backstage: [
      { person: 'Gabriel', quip: 'Levou um tapa na cara do Nicolas. Com morango na boca.' },
      { person: 'Gustavo', quip: 'Caiu de barriga no chão correndo atrás do Gabriel.' },
      { person: 'Odair', quip: 'Tadeu que se cuide.' },
    ],
  },
  {
    title: 'O que mais falou bobagem',
    options: PEOPLE,
    backstage: [
      { person: 'Gabriel', quip: 'Se pensamentos intrusivos fossem uma pessoa...' },
      { person: 'Gustavo', quip: '“Raposo, não pegue”: a resposta era Dora Aventureira.' },
      { person: 'João', quip: 'Orvalho: a palavra que rendeu a maior discussão da viagem.' },
      { person: 'Murilo', quip: 'Achou que o Bigor estava propondo uma orgia.' },
    ],
  },
  {
    title: 'O que mais teve chance de ter se tornado pai/mãe',
    options: PEOPLE,
    backstage: [
      { person: 'Júlia', quip: 'Cuidou dos bêbados no casamento e ainda deu remédio pro estômago do Murilo.' },
    ],
  },
  {
    title: 'O que quase foi de Vasco',
    options: PEOPLE,
    backstage: [{ person: 'Wesley', quip: 'Chegou a pegar a senha, mas desistiu da fila.' }],
  },
  {
    title: 'O mais provável de ser preso',
    options: PEOPLE,
    backstage: [
      { person: 'Gustavo', quip: 'Revistado duas vezes no aeroporto na lua de mel. Culpa do corte que a gente fez.' },
      { person: 'Murilo', quip: 'Acertou o olho do Gabriel com fogos de artifício na despedida.' },
      { person: 'Thays', quip: '220 km/h no kart. Na real, não passou de 10.' },
    ],
  },
  {
    title: 'O mais responsável',
    options: PEOPLE,
    backstage: [
      { person: 'Bigor', quip: 'Fez Duolingo no meio da despedida de solteiro.' },
      { person: 'Luiza', quip: 'Foco, força e fé na academia, ao lado do Odair.' },
      { person: 'Thays', quip: 'Chegou no horário combinado no próprio aniversário. Pela primeira vez.' },
      { person: 'Wesley', quip: 'Depois do susto, fez check-up do coração inteirinho.' },
    ],
  },
  {
    title: 'O mais cachaceiro',
    options: PEOPLE,
    backstage: [
      { person: 'Bigor', quip: 'Apaixonado pelo licor de doce de “tetê”.' },
      { person: 'João', quip: 'Tomou cerveja só pra impressionar mulher.' },
      { person: 'Sara', quip: 'A Smirnoff dela deixou mais doida que o pessoal do brownie.' },
      { person: 'Thays', quip: 'Bartender oficial: quem prova o drink dela não volta sóbrio.' },
    ],
    cameo: {
      name: 'Jooj',
      photo: '/people/jooj.webp',
      face: '/people/jooj-face.webp',
      text: 'Amigo do João, não faz parte do grupo, mas marcou seu espaço como o melhor cameo da temporada. Na despedida de solteiro, provou que merecia o convite.',
    },
  },
  {
    title: 'Quem mais se atrasa pro rolê',
    options: PEOPLE,
    backstage: [{ person: 'Thays', quip: 'Pontualidade britânica… no fuso de outro país.' }],
  },
  {
    title: 'O mais provável de rir em um momento sério',
    options: PEOPLE,
    backstage: [
      { person: 'Gustavo', quip: 'Tem piada pronta até pro assunto mais sério.' },
      { person: 'Murilo', quip: 'Foi de cabeça de cavalo ao casamento.' },
    ],
  },
];

/** Respostas: índice da pergunta → pessoa escolhida. */
export type Answers = Partial<Record<number, Person>>;
