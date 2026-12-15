import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { PEOPLE, faceOf } from '../data';
import { EVENT_MS } from '../time';
import { StarPath } from '../components/icons';
import { Cuia } from './Cuia';
import { QuemFoi } from './QuemFoi';
import './waiting.css';

/** Jogos ficam no hash: o "voltar" do celular funciona e dá para mandar o link direto. */
const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export function WaitingRoom() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  useLayoutEffect(() => {
    // Com chaves: scrollTo pode devolver uma Promise, e o React a tomaria por limpeza.
    window.scrollTo(0, 0);
  }, [hash]);
  if (hash === '#cuia') return <Cuia />;
  if (hash === '#quem-foi') return <QuemFoi />;
  return <Lobby />;
}

const LINES = [
  'Lacrado até domingo.',
  'Boa tentativa.',
  'O cerimonial foi avisado.',
  'A cera é boa. Desiste.',
  'Tá, uma dica: alguém ganhou.',
  'Outra dica: alguém não ganhou.',
  'Insistente assim, devia ter categoria.',
  'Até o Jooj veio ver.',
];
const PEEK_MS = 2200;

function Envelope() {
  const [pokes, setPokes] = useState(0);
  const [peeking, setPeeking] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function poke() {
    window.clearTimeout(timer.current);
    setPokes((n) => n + 1);
    setPeeking(true);
    timer.current = window.setTimeout(() => setPeeking(false), PEEK_MS);
  }

  const isJooj = pokes > 0 && pokes % LINES.length === 0;
  // Pulo de 5 em 5: passa pelos 14 sem repetir e sem ordem alfabética.
  const face = isJooj ? '/people/jooj-face.webp' : faceOf(PEOPLE[(pokes * 5) % PEOPLE.length]);
  // Duas classes iguais alternadas: a animação recomeça a cada toque.
  const shake = peeking ? (pokes % 2 ? ' is-poked-a' : ' is-poked-b') : '';

  return (
    <div className="lobby-envelope">
      <button type="button" className="env-stage" onClick={poke} aria-label="Cutucar o envelope lacrado">
        <span className="env-glow" aria-hidden="true" />
        <span className={`env-shake${shake}`}>
          <span className={peeking ? 'env-face is-in' : 'env-face'} aria-hidden="true">
            <img src={face} alt="" width={140} height={140} />
          </span>
          <svg className="env-art" viewBox="8 28 184 114" aria-hidden="true">
            <rect x="10" y="30" width="180" height="110" rx="6" fill="#1F1B14" stroke="#D4AF5A" strokeWidth="1.6" />
            <path d="M11 137 L100 82 L189 137" fill="none" stroke="#D4AF5A" strokeOpacity=".5" strokeWidth="1.2" />
            <path
              d="M10 34 Q10 30 14 30 L186 30 Q190 30 190 34 L104 94 Q100 97 96 94 Z"
              fill="#2A241A"
              stroke="#D4AF5A"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="100" cy="93" r="21" fill="#B8913A" />
            <circle cx="100" cy="93" r="18.5" fill="#D4AF5A" />
            <circle cx="100" cy="93" r="14.5" fill="none" stroke="#8A6A22" />
            <path d={StarPath} fill="#7A5C1C" transform="translate(88 81)" />
          </svg>
        </span>
      </button>
      <p className="env-line" aria-live="polite">
        {pokes ? LINES[(pokes - 1) % LINES.length] : 'Toque no envelope. Vai que abre.'}
      </p>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

function useSecondsLeft() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return Math.max(0, Math.floor((EVENT_MS - now) / 1000));
}

function Lobby() {
  const left = useSecondsLeft();
  const days = Math.floor(left / 86400);
  const hours = Math.floor(left / 3600) % 24;
  const minutes = Math.floor(left / 60) % 60;
  const units = [
    { value: days, label: 'Dias' },
    { value: hours, label: 'Horas' },
    { value: minutes, label: 'Min' },
    { value: left % 60, label: 'Seg' },
  ];

  return (
    <main className="screen lobby">
      <section className="lobby-hero">
        <Envelope />
        <div className="lobby-text">
          <p className="eyebrow eyebrow--sm">Tacacá Awards 2026</p>
          {left > 0 ? (
            <>
              <h1 className="lobby-title">
                Urnas <em>fechadas</em>
              </h1>
              <p className="lobby-msg">
                Todo mundo votou. Os 14 envelopes estão lacrados e só abrem na cerimônia, domingo,{' '}
                <strong>20 de dezembro, às 14h</strong>.
              </p>
            </>
          ) : (
            <>
              <h1 className="lobby-title">
                É <em>agora!</em>
              </h1>
              <p className="lobby-msg">Larga o celular e vem pra cerimônia: os envelopes vão ser abertos.</p>
            </>
          )}
          <div
            className="lobby-count"
            role="timer"
            aria-label={`Faltam ${days} dias, ${hours} horas e ${minutes} minutos para a premiação`}
          >
            {units.map((u) => (
              <span key={u.label} aria-hidden="true">
                <b>{pad(u.value)}</b>
                <i>{u.label}</i>
              </span>
            ))}
          </div>
          <div className="lobby-voters" role="img" aria-label="As 14 pessoas do grupo, todas já votaram">
            {PEOPLE.map((p) => (
              <img key={p} src={faceOf(p)} alt="" width={34} height={34} />
            ))}
          </div>
        </div>
      </section>

      <section className="lobby-games">
        <h2>{left > 0 ? 'Enquanto domingo não chega' : 'Pra depois da festa'}</h2>
        <div className="lobby-grid">
          <a className="game-card" href="#cuia">
            <svg viewBox="0 0 110 92" width="96" height="80" aria-hidden="true">
              <path d="M9 42 Q9 88 55 88 Q101 88 101 42 Z" fill="#3A2414" stroke="#7A4E2A" strokeWidth="2" />
              <path d="M18 60 Q55 72 92 60M27 75 Q55 84 83 75" fill="none" stroke="#D4AF5A" strokeWidth="1.5" opacity=".7" />
              <ellipse cx="55" cy="42" rx="46" ry="11" fill="#7A4E2A" />
              <ellipse cx="55" cy="42" rx="42" ry="8.5" fill="#E3B23C" />
              <ellipse cx="36" cy="40" rx="9" ry="3.5" fill="#4E8A3A" transform="rotate(-18 36 40)" />
              <ellipse cx="73" cy="43" rx="9" ry="3.5" fill="#3F7A2E" transform="rotate(14 73 43)" />
              <path d="M62 8c12-5 22 4 18 14-2 5-8 6-11 3" fill="none" stroke="#F08A6B" strokeWidth="7" strokeLinecap="round" />
              <path d="M28 22c-7-9 0-17 8-16 1 8-1 13-8 16z" fill="#4E8A3A" />
            </svg>
            <span className="game-text">
              <strong>Segura a cuia</strong>
              <span>Pegue o camarão, pegue o jambu e cuidado com o brownie.</span>
              <em>Jogar</em>
            </span>
          </a>
          <a className="game-card" href="#quem-foi">
            <span className="game-mark" aria-hidden="true">
              ?
            </span>
            <span className="game-text">
              <strong>Quem foi?</strong>
              <span>Dez histórias dos bastidores. Você sabe de quem é cada uma?</span>
              <em>Jogar</em>
            </span>
          </a>
        </div>
      </section>
    </main>
  );
}
