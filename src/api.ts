import { PEOPLE, QUESTIONS, type Answers, type Person } from './data';

export interface VotePayload {
  /** Quem está votando: só marca o nome como "já enviou", sem ligar aos votos. */
  voter: Person;
  /** Uma entrada por categoria, na ordem das perguntas: [título, escolhido]. */
  votes: { category: string; person: Person }[];
}

export class IncompleteBallotError extends Error {
  constructor(public readonly missing: number[]) {
    super(`Categorias sem voto: ${missing.map((i) => i + 1).join(', ')}`);
  }
}

export function buildPayload(answers: Answers, voter: Person): VotePayload {
  const missing = QUESTIONS.map((_, i) => i).filter((i) => !answers[i]);
  if (missing.length) throw new IncompleteBallotError(missing);
  return {
    voter,
    votes: QUESTIONS.map((q, i) => ({ category: q.title, person: answers[i] as Person })),
  };
}

export type SubmitError = 'closed' | 'already' | 'network' | 'server' | 'config';

export class SubmitFailure extends Error {
  constructor(public readonly kind: SubmitError) {
    super(kind);
  }
}

const TIMEOUT_MS = 20_000;

/**
 * Envia a cédula para o Google Apps Script. Usa text/plain para ser uma
 * "simple request" (sem preflight de CORS, que o Apps Script não responde).
 */
export async function submitBallot(
  answers: Answers,
  voter: Person,
  url: string | undefined = import.meta.env.VITE_SHEETS_URL,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  if (!url) throw new SubmitFailure('config');
  const body = JSON.stringify(buildPayload(answers, voter));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
      signal: controller.signal,
    });
  } catch {
    throw new SubmitFailure('network');
  } finally {
    clearTimeout(timer);
  }

  let data: { ok?: boolean; error?: string } = {};
  try {
    data = await res.json();
  } catch {
    throw new SubmitFailure('server');
  }
  if (data.ok) return;
  if (data.error === 'closed' || data.error === 'already') throw new SubmitFailure(data.error);
  throw new SubmitFailure('server');
}

/**
 * Quem já enviou os votos (só nomes). Usado para mostrar essas pessoas em
 * cinza na hora de escolher o nome. Se falhar, o envio segue normal: o
 * script recusa nomes repetidos de qualquer jeito.
 */
export async function fetchSent(
  url: string | undefined = import.meta.env.VITE_SHEETS_URL,
  fetchImpl: typeof fetch = fetch,
): Promise<Person[]> {
  if (!url) throw new SubmitFailure('config');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(url, { redirect: 'follow', signal: controller.signal });
    const data: { sent?: unknown } = await res.json();
    if (!Array.isArray(data.sent)) throw new SubmitFailure('server');
    return PEOPLE.filter((p) => (data.sent as unknown[]).includes(p));
  } finally {
    clearTimeout(timer);
  }
}
