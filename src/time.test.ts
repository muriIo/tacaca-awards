import { describe, expect, it } from 'vitest';
import { DEADLINE_MS, EVENT_MS, countdown, isClosed } from './time';

const brt = (y: number, m: number, d: number, h = 0, mi = 0, s = 0) =>
  Date.UTC(y, m - 1, d, h + 3, mi, s); // horário de Brasília -> UTC

describe('prazo', () => {
  it('a votação fecha 16/12/2026 às 20h em Brasília', () => {
    expect(new Date(DEADLINE_MS).toISOString()).toBe('2026-12-16T23:00:00.000Z');
  });

  it('a premiação é 20/12/2026 às 14h em Brasília', () => {
    expect(new Date(EVENT_MS).toISOString()).toBe('2026-12-20T17:00:00.000Z');
  });

  it('fecha exatamente às 20h de Brasília, não antes', () => {
    expect(isClosed(brt(2026, 12, 16, 19, 59, 59))).toBe(false);
    expect(isClosed(brt(2026, 12, 16, 20, 0, 0))).toBe(true);
    expect(isClosed(brt(2026, 12, 17))).toBe(true);
  });
});

describe('countdown', () => {
  it('conta dias, horas, minutos e segundos', () => {
    expect(countdown(brt(2026, 12, 3, 17, 0, 0))).toEqual({
      months: 0,
      days: 16,
      hours: 21,
      minutes: 0,
      seconds: 0,
    });
  });

  it('usa meses de calendário', () => {
    expect(countdown(brt(2026, 10, 20, 14))).toEqual({
      months: 2,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
    expect(countdown(brt(2026, 11, 15, 9, 30, 15))).toEqual({
      months: 1,
      days: 5,
      hours: 4,
      minutes: 29,
      seconds: 45,
    });
  });

  it('não pula mês no fim de mês longo', () => {
    // 31/10 + 1 mês = 30/11; de 30/11 14h até 20/12 14h = 20 dias.
    expect(countdown(brt(2026, 10, 31, 14))).toMatchObject({ months: 1, days: 20 });
  });

  it('o último segundo', () => {
    expect(countdown(brt(2026, 12, 20, 13, 59, 59))).toEqual({
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 1,
    });
  });

  it('zera depois da premiação', () => {
    expect(countdown(brt(2026, 12, 25))).toEqual({
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
  });
});
