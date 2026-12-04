import { describe, expect, it, vi } from 'vitest';
import { IncompleteBallotError, SubmitFailure, buildPayload, fetchSent, submitBallot } from './api';
import { QUESTIONS, type Answers } from './data';

const fullBallot = (): Answers =>
  Object.fromEntries(QUESTIONS.map((q, i) => [i, q.options[i % q.options.length]]));

const jsonResponse = (data: unknown) => new Response(JSON.stringify(data));

describe('buildPayload', () => {
  it('gera uma entrada por categoria, na ordem, com o título e o escolhido', () => {
    const payload = buildPayload(fullBallot(), 'Murilo');
    expect(payload.voter).toBe('Murilo');
    expect(payload.votes).toHaveLength(15);
    expect(payload.votes[0]).toEqual({ category: 'O mais romântico do ano', person: 'Ana' });
    expect(payload.votes[1]).toEqual({ category: 'Calouro do ano', person: 'Henrique' });
    expect(payload.votes.map((v) => v.category)).toEqual(QUESTIONS.map((q) => q.title));
  });

  it('recusa cédula incompleta e diz o que falta', () => {
    const answers = fullBallot();
    delete answers[3];
    delete answers[9];
    expect(() => buildPayload(answers, 'Murilo')).toThrow(IncompleteBallotError);
    try {
      buildPayload(answers, 'Murilo');
    } catch (e) {
      expect((e as IncompleteBallotError).missing).toEqual([3, 9]);
    }
  });
});

describe('submitBallot', () => {
  it('envia JSON como text/plain (sem preflight) e aceita ok', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    await submitBallot(fullBallot(), 'Sara', 'https://example.test/exec', fetchMock);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://example.test/exec');
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toMatch(/^text\/plain/);
    expect(JSON.parse(init.body).votes).toHaveLength(15);
    expect(JSON.parse(init.body).voter).toBe('Sara');
  });

  const failureKind = async (p: Promise<unknown>) => {
    try {
      await p;
    } catch (e) {
      return (e as SubmitFailure).kind;
    }
    return 'resolved';
  };

  it('classifica os erros', async () => {
    const ballot = fullBallot();
    // '' (e não undefined): undefined cairia no padrão e usaria a URL real do .env.local.
    expect(await failureKind(submitBallot(ballot, 'Ana', ''))).toBe('config');
    expect(
      await failureKind(submitBallot(ballot, 'Ana', 'u', vi.fn().mockRejectedValue(new TypeError()))),
    ).toBe('network');
    expect(
      await failureKind(
        submitBallot(ballot, 'Ana', 'u', vi.fn().mockResolvedValue(jsonResponse({ ok: false, error: 'closed' }))),
      ),
    ).toBe('closed');
    expect(
      await failureKind(
        submitBallot(ballot, 'Ana', 'u', vi.fn().mockResolvedValue(jsonResponse({ ok: false, error: 'already' }))),
      ),
    ).toBe('already');
    expect(
      await failureKind(submitBallot(ballot, 'Ana', 'u', vi.fn().mockResolvedValue(new Response('<html>')))),
    ).toBe('server');
  });
});

describe('fetchSent', () => {
  it('devolve só nomes da lista, na ordem da lista', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true, sent: ['Sara', 'Fulano', 'Ana'] }));
    expect(await fetchSent('u', fetchMock)).toEqual(['Ana', 'Sara']);
  });
});
