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

/** "Bastidores": uma curiosidade/piada sobre um indicado daquela categoria. */
export interface Backstage {
  person: Person;
  quip: string;
}

export interface Question {
  title: string;
  options: readonly Person[];
  /** Quantos quiser por categoria, no máximo um por pessoa. */
  backstage?: readonly Backstage[];
}

export const QUESTIONS: readonly Question[] = [
  {
    title: 'O mais romântico do ano',
    options: PEOPLE,
    backstage: [{ person: 'Gustavo', quip: 'Disse “sim” no altar de olho no gado do sogro.' }],
  },
  {
    title: 'Calouro do ano',
    options: ['Ana', 'Henrique', 'Júlia'],
    backstage: [{ person: 'Henrique', quip: 'Fotógrafo oficial: nenhum rolê passa sem registro.' }],
  },
  {
    title: 'O mais fura-rolê',
    options: PEOPLE,
    backstage: [{ person: 'Gabriel', quip: 'A família dele faz aniversário toda sexta-feira.' }],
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
    ],
  },
  {
    title: 'O que mais deu trabalho',
    options: PEOPLE,
    backstage: [{ person: 'Gustavo', quip: 'Discorda até do cardápio, só pelo esporte.' }],
  },
  {
    title: 'O mais provável de entrar em uma briga',
    options: PEOPLE,
    backstage: [{ person: 'Odair', quip: 'Tadeu que se cuide.' }],
  },
  {
    title: 'O que mais falou bobagem',
    options: PEOPLE,
    backstage: [{ person: 'Gabriel', quip: 'Se pensamentos intrusivos fossem uma pessoa...' }],
  },
  {
    title: 'O que mais teve chance de ter se tornado pai/mãe',
    options: PEOPLE,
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
    ],
  },
  {
    title: 'O mais responsável',
    options: PEOPLE,
    backstage: [{ person: 'Wesley', quip: 'Depois do susto, fez check-up do coração inteirinho.' }],
  },
  {
    title: 'O mais cachaceiro',
    options: PEOPLE,
    backstage: [
      { person: 'Thays', quip: 'Bartender oficial: quem prova o drink dela não volta sóbrio.' },
    ],
  },
  {
    title: 'Quem mais se atrasa pro rolê',
    options: PEOPLE,
    backstage: [{ person: 'Thays', quip: 'Pontualidade britânica… no fuso de outro país.' }],
  },
  {
    title: 'O mais provável de rir em um momento sério',
    options: PEOPLE,
    backstage: [{ person: 'Gustavo', quip: 'Tem piada pronta até pro assunto mais sério.' }],
  },
];

/** Respostas: índice da pergunta → pessoa escolhida. */
export type Answers = Partial<Record<number, Person>>;
