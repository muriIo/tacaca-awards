/** Fuso de Brasília (UTC−3, sem horário de verão). */
const BRT_OFFSET_MS = -3 * 60 * 60 * 1000;

/** Premiação: 20/12/2026 às 14h (Brasília) = 17h UTC. Alvo da contagem regressiva. */
export const EVENT_MS = Date.UTC(2026, 11, 20, 17, 0, 0);

/** Fechamento da votação: 16/12/2026 às 20h (Brasília) = 23h UTC. */
export const DEADLINE_MS = Date.UTC(2026, 11, 16, 23, 0, 0);

/**
 * Votação encerrada antes do prazo: todo mundo já votou. Com `false`, o site
 * mostra só a sala de espera da premiação; `true` traz a votação de volta.
 */
export const VOTING_OPEN: boolean = false;

export const isClosed = (nowMs: number) => nowMs >= DEADLINE_MS;

export interface CountdownParts {
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Tempo restante até a premiação, em meses de calendário (no fuso de Brasília)
 * mais dias, horas, minutos e segundos. Tudo zero quando já passou.
 */
export function countdown(nowMs: number, targetMs: number = EVENT_MS): CountdownParts {
  if (nowMs >= targetMs) return { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };

  // Trabalha no "relógio de parede" de Brasília para que os meses virem no dia certo.
  const target = targetMs + BRT_OFFSET_MS;
  let cursor = nowMs + BRT_OFFSET_MS;
  let months = 0;
  for (;;) {
    const next = new Date(cursor);
    const day = next.getUTCDate();
    next.setUTCMonth(next.getUTCMonth() + 1);
    // 31/01 + 1 mês não pode virar 03/03: limita ao último dia do mês.
    if (next.getUTCDate() !== day) next.setUTCDate(0);
    if (next.getTime() > target) break;
    cursor = next.getTime();
    months++;
  }

  let rest = Math.floor((target - cursor) / 1000);
  const days = Math.floor(rest / 86400);
  rest -= days * 86400;
  const hours = Math.floor(rest / 3600);
  rest -= hours * 3600;
  const minutes = Math.floor(rest / 60);
  const seconds = rest - minutes * 60;
  return { months, days, hours, minutes, seconds };
}
