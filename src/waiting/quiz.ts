import { PEOPLE, QUESTIONS, type Person } from '../data';

export const ROUND_SIZE = 10;
const OPTIONS = 4;
/** Para a rodada não virar biografia de uma pessoa só. */
const MAX_PER_PERSON = 2;

export interface Story {
  who: Person;
  quip: string;
  category: string;
  options: Person[];
}

const STORIES = QUESTIONS.flatMap((q) =>
  (q.backstage ?? []).map((b) => ({ who: b.person, quip: b.quip, category: q.title })),
);

function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Sorteia uma rodada. Quem é citado na história nunca aparece como opção errada. */
export function newRound(): Story[] {
  const count = new Map<Person, number>();
  const round: Story[] = [];
  for (const s of shuffle(STORIES)) {
    if (round.length === ROUND_SIZE) break;
    const n = count.get(s.who) ?? 0;
    if (n >= MAX_PER_PERSON) continue;
    count.set(s.who, n + 1);
    const wrong = shuffle(PEOPLE.filter((p) => p !== s.who && !s.quip.includes(p))).slice(0, OPTIONS - 1);
    round.push({ ...s, options: shuffle([s.who, ...wrong]) });
  }
  return round;
}

export function verdict(hits: number): string {
  if (hits === ROUND_SIZE) return 'Você é a ata do grupo.';
  if (hits >= 7) return 'Não perde um rolê.';
  if (hits >= 4) return 'Chegou atrasado em algumas.';
  return 'Tem certeza que você é do grupo?';
}
