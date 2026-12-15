import { describe, expect, it } from 'vitest';
import { CuiaGame, LIVES } from './cuia';
import { ROUND_SIZE, newRound } from './quiz';

describe('Quem foi?', () => {
  it('sorteia rodadas completas, sem entregar a resposta nem repetir história', () => {
    for (let i = 0; i < 300; i++) {
      const round = newRound();
      expect(round).toHaveLength(ROUND_SIZE);
      expect(new Set(round.map((s) => s.quip)).size).toBe(ROUND_SIZE);
      for (const s of round) {
        expect(new Set(s.options).size).toBe(4);
        expect(s.options).toContain(s.who);
        for (const o of s.options) if (o !== s.who) expect(s.quip).not.toContain(o);
      }
    }
  });
});

describe('Segura a cuia', () => {
  function play(aim: (g: CuiaGame) => void, seconds = 400) {
    const log = { score: 0, lives: LIVES, reason: '' };
    const g = new CuiaGame({
      onScore: (s) => (log.score = s),
      onLives: (l) => (log.lives = l),
      onOver: (r) => (log.reason = r),
    });
    g.resize(390, 844);
    g.start();
    for (let t = 0; t < seconds && g.phase === 'playing'; t += 1 / 60) {
      aim(g);
      g.step(1 / 60);
    }
    return { g, log };
  }
  const next = (g: CuiaGame) => g.items.filter((i) => i.y < 732).sort((a, b) => b.y - a.y)[0];

  it('acaba quando os camarões caem no chão', () => {
    const { g, log } = play((g) => {
      // Foge sempre para o lado oposto do próximo item.
      const i = next(g);
      if (i) g.pointTo(i.sx > 195 ? 0 : 390);
    });
    expect(g.phase).toBe('over');
    expect(log).toMatchObject({ lives: 0, reason: 'Acabaram as cuias' });
  });

  it('chama a ambulância no terceiro brownie', () => {
    // Quem pega tudo o que cai quase sempre termina assim.
    const reasons = Array.from({ length: 20 }, () =>
      play((g) => {
        const i = next(g);
        if (i) g.pointTo(i.sx);
      }).log.reason,
    );
    expect(reasons).toContain('Chamaram a ambulância');
  });

  it('nunca mostra pontos por cima da piada', () => {
    for (let r = 0; r < 20; r++) {
      play((g) => {
        const n = next(g);
        if (n && Math.random() < 0.9) g.pointTo(n.sx);
        const jokes = g.texts.filter((t) => t.joke);
        expect(jokes.length).toBeLessThanOrEqual(1);
        for (const j of jokes) {
          for (const t of g.texts.filter((t) => !t.joke)) {
            expect(t.y - t.size * 0.7).toBeGreaterThanOrEqual(j.y + j.size * 0.25);
          }
        }
      });
    }
  });
});
