import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { PEOPLE, faceOf, type Person } from '../data';
import { ArrowLeft, StarPath } from '../components/icons';
import { CuiaGame, LIVES, verdict, type Phase } from './cuia';
import { useShare } from './useShare';

const BEST_KEY = 'tacaca-cuia-recorde';
const PLAYER_KEY = 'tacaca-cuia-quem';

// Navegação privada pode bloquear o localStorage: o jogo segue sem recorde.
function load(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* sem recorde salvo */
  }
}

export function Cuia() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<CuiaGame>(undefined);
  const [phase, setPhase] = useState<Phase>('start');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [best, setBest] = useState(() => Number(load(BEST_KEY)) || 0);
  const [over, setOver] = useState({ reason: '', record: false });
  const [player, setPlayer] = useState<Person>(() => PEOPLE.find((p) => p === load(PLAYER_KEY)) ?? 'Murilo');
  const { share, label, reset } = useShare();

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const g = new CuiaGame({
      onScore: setScore,
      onLives: setLives,
      onOver: (reason, final) => {
        const record = final > (Number(load(BEST_KEY)) || 0);
        if (record) save(BEST_KEY, String(final));
        setBest((b) => Math.max(b, final));
        setOver({ reason, record });
        setPhase('over');
      },
    });
    g.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    game.current = g;

    const fit = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.resize(el.clientWidth, el.clientHeight);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);

    let last = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      raf = requestAnimationFrame(frame);
      // Teto no passo: voltar de outra aba não derruba tudo de uma vez.
      g.step(Math.min(0.04, Math.max(0, now - last) / 1000));
      last = now;
      g.draw(ctx, el.clientWidth);
    });
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const img = new Image();
    img.src = faceOf(player);
    if (game.current) game.current.face = img;
  }, [player]);

  function choose(p: Person) {
    setPlayer(p);
    save(PLAYER_KEY, p);
  }
  function start() {
    reset();
    setPhase('playing');
    game.current?.start();
    canvas.current?.focus({ preventScroll: true });
  }
  function point(e: PointerEvent<HTMLCanvasElement>) {
    game.current?.pointTo(e.clientX - e.currentTarget.getBoundingClientRect().left);
  }
  function key(e: KeyboardEvent, down: boolean) {
    const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    const g = game.current;
    if (!dir || !g) return;
    e.preventDefault();
    if (down) g.direction = dir;
    else if (g.direction === dir) g.direction = 0;
  }

  return (
    <main className="cuia">
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Área do jogo. Mova a cuia com o dedo, o mouse ou as setas."
        onPointerDown={point}
        onPointerMove={point}
        onKeyDown={(e) => key(e, true)}
        onKeyUp={(e) => key(e, false)}
        onBlur={() => game.current && (game.current.direction = 0)}
      />
      <header className="cuia-top">
        <a className="btn-ghost btn-round" href="#" aria-label="Voltar para o início">
          <ArrowLeft size={18} />
        </a>
        {phase === 'playing' && (
          <>
            <span className="cuia-score">{score}</span>
            <span className="cuia-lives" role="img" aria-label={`${lives} de ${LIVES} cuias`}>
              {Array.from({ length: LIVES }, (_, i) => (
                <svg key={i} width="26" height="20" viewBox="0 0 26 20" opacity={i < lives ? 1 : 0.22}>
                  <path d="M2 6 Q2 18 13 18 Q24 18 24 6 Z" fill="#7A4E2A" stroke="#D4AF5A" strokeWidth="1.5" />
                  <ellipse cx="13" cy="6" rx="11" ry="3" fill="#E3B23C" />
                </svg>
              ))}
            </span>
          </>
        )}
      </header>

      {phase === 'start' && (
        <section className="cuia-panel cuia-start stagger">
          <h1>
            Segura a <em>cuia</em>
          </h1>
          <ul className="cuia-legend">
            <li>
              <svg viewBox="-16 -16 32 32" aria-hidden="true">
                <path d="M-8 6c-5-8 2-16 10-13 9 3 8 14 0 15" fill="none" stroke="#F08A6B" strokeWidth="7" strokeLinecap="round" />
              </svg>
              <span>
                <strong>Camarão, 2.</strong> Se cair, perde uma cuia
              </span>
            </li>
            <li>
              <svg viewBox="-16 -16 32 32" aria-hidden="true">
                <path d="M0 8c-15 0-15-14-8-16 5 1 8 8 8 16zM0 8c15 0 15-14 8-16-5 1-8 8-8 16z" fill="#4E8A3A" />
                <circle cy="-7" r="5" fill="#F2CF4A" />
              </svg>
              <span>
                <strong>Jambu, 1.</strong> Pode cair, sem drama
              </span>
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={StarPath} fill="#E2C06C" />
              </svg>
              <span>
                <strong>Troféu, 5.</strong> Raro e rápido
              </span>
            </li>
            <li>
              <svg viewBox="-16 -16 32 32" aria-hidden="true">
                <path d="M-12-5L0-11 12-5 0 1z" fill="#8A5634" />
                <path d="M-12-5L0 1V12L-12 6z" fill="#5A3218" />
                <path d="M12-5L0 1V12L12 6z" fill="#6E4022" />
              </svg>
              <span>
                <strong>Brownie.</strong> No terceiro, chamam a ambulância
              </span>
            </li>
          </ul>
          <p className="eyebrow eyebrow--sm">Quem vai segurar?</p>
          <div className="cuia-players">
            {PEOPLE.map((p) => (
              <button
                type="button"
                key={p}
                className={p === player ? 'is-on' : ''}
                onClick={() => choose(p)}
                aria-label={p}
                aria-pressed={p === player}
              >
                <img src={faceOf(p)} alt="" width={40} height={40} />
              </button>
            ))}
          </div>
          <button type="button" className="btn-gold" onClick={start}>
            Jogar como {player}
          </button>
          {best > 0 && <p className="game-note">Seu recorde: {best}</p>}
        </section>
      )}

      {phase === 'over' && (
        <section className="cuia-panel cuia-over stagger">
          <p className="eyebrow eyebrow--sm">{over.reason}</p>
          <h1 className="game-score">{score}</h1>
          <p className="game-verdict">{verdict(score)}</p>
          <p className="game-note">{over.record ? 'Novo recorde seu!' : `Seu recorde: ${best}`}</p>
          <div className="game-actions">
            <button type="button" className="btn-gold" onClick={start}>
              De novo
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => share(`Fiz ${score} no Segura a cuia. Duvido passar.`, '#cuia')}
            >
              {label}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
