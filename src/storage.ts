import { PEOPLE, QUESTIONS, type Answers, type Person } from './data';

const KEY = 'tacaca-awards:answers:v1';

export function loadAnswers(): Answers {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Answers = {};
    for (const [k, v] of Object.entries(parsed)) {
      const i = Number(k);
      const q = QUESTIONS[i];
      if (q && typeof v === 'string' && PEOPLE.includes(v as Person) && q.options.includes(v as Person)) {
        out[i] = v as Person;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveAnswers(answers: Answers) {
  try {
    localStorage.setItem(KEY, JSON.stringify(answers));
  } catch {
    /* armazenamento indisponível (modo privado): segue sem salvar */
  }
}

export function clearAnswers() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* idem */
  }
}
