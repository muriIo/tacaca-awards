import { useEffect, useMemo, useState } from 'react';
import { QUESTIONS } from '../data';
import { countdown } from '../time';

const pad = (n: number) => String(n).padStart(2, '0');

function Countdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    // Alinha o tique à virada do segundo para o contador não "pular".
    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      setNow(Date.now());
      interval = window.setInterval(() => setNow(Date.now()), 1000);
    }, 1000 - (Date.now() % 1000));
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  const c = countdown(now);
  const units = [
    { value: c.months, label: 'Meses' },
    { value: c.days, label: 'Dias' },
    { value: c.hours, label: 'Horas' },
    { value: c.minutes, label: 'Minutos' },
    { value: c.seconds, label: 'Segundos' },
  ];

  return (
    <div
      className="count"
      role="timer"
      aria-label={`Faltam ${c.months} meses, ${c.days} dias, ${c.hours} horas e ${c.minutes} minutos para a premiação`}
    >
      {units.map((u, i) => (
        <div className="count-cell" key={u.label}>
          {i > 0 && (
            <span className="count-sep" aria-hidden="true">
              :
            </span>
          )}
          <span className="count-unit" aria-hidden="true">
            <span className="count-num">{pad(u.value)}</span>
            <span className="count-label">{u.label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ['#D4AF5A', '#F1DFA6', '#E2C06C', '#B8913A', '#FFF6D8'];

function Confetti() {
  const pieces = useMemo(() => {
    const small = window.matchMedia('(max-width: 700px)').matches;
    const count = small ? 30 : 70;
    let seed = 7;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    return Array.from({ length: count }, (_, i) => {
      const w = 5 + Math.round(rnd() * 7);
      return {
        left: `${(rnd() * 100).toFixed(2)}%`,
        width: `${w}px`,
        height: `${Math.round(w * (1.4 + rnd() * 1.2))}px`,
        background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        animationDelay: `${(rnd() * 5).toFixed(2)}s`,
        animationDuration: `${(5 + rnd() * 5).toFixed(2)}s`,
        ['--drift' as string]: `${Math.round((rnd() - 0.5) * 160)}px`,
      };
    });
  }, []);

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, i) => (
        <span className="piece" key={i} style={style} />
      ))}
    </div>
  );
}

function TacacaArt() {
  return (
    <svg
      className="art float"
      viewBox="0 0 360 230"
      role="img"
      aria-label="Uma cuia de tacacá fumegante entre uma taça de espumante e um copo de caipirinha brindando"
    >
      <g fill="none" stroke="#E6DCC4" strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
        <path className="steam" d="M160 92c-8-10 8-16 0-28" />
        <path className="steam" style={{ animationDelay: '.9s' }} d="M182 88c-8-12 8-18 0-32" />
        <path className="steam" style={{ animationDelay: '1.8s' }} d="M204 92c-8-10 8-16 0-28" />
      </g>
      <path d="M96 128 Q96 214 180 214 Q264 214 264 128 Z" fill="#3A2414" stroke="#7A4E2A" strokeWidth="2" />
      <path d="M112 156 Q180 176 248 156" fill="none" stroke="#D4AF5A" strokeWidth="1.5" opacity="0.7" />
      <path d="M126 182 Q180 198 234 182" fill="none" stroke="#D4AF5A" strokeWidth="1.5" opacity="0.5" />
      <circle cx="150" cy="170" r="2" fill="#D4AF5A" />
      <circle cx="180" cy="174" r="2" fill="#D4AF5A" />
      <circle cx="210" cy="170" r="2" fill="#D4AF5A" />
      <ellipse cx="180" cy="128" rx="84" ry="18" fill="#7A4E2A" />
      <ellipse cx="180" cy="128" rx="78" ry="14" fill="#E3B23C" />
      <ellipse cx="150" cy="124" rx="13" ry="5" fill="#4E8A3A" transform="rotate(-18 150 124)" />
      <ellipse cx="164" cy="132" rx="11" ry="4.5" fill="#3F7A2E" transform="rotate(14 164 132)" />
      <ellipse cx="208" cy="122" rx="12" ry="4.5" fill="#4E8A3A" transform="rotate(10 208 122)" />
      <g fill="none" stroke="#F08A6B" strokeLinecap="round">
        <path d="M180 120c8-4 16 0 14 8" strokeWidth="5" />
        <path d="M222 130c6-6 15-3 14 4" strokeWidth="5" />
        <path d="M128 132c4-6 12-6 13 0" strokeWidth="4.5" />
      </g>
      <g className="glass-l">
        <path d="M40 40 L72 40 L68 92 Q56 106 44 92 Z" fill="rgba(233,207,122,0.85)" stroke="#F1DFA6" strokeWidth="2" />
        <line x1="56" y1="100" x2="56" y2="150" stroke="#F1DFA6" strokeWidth="2.5" />
        <path d="M40 152 L72 152" stroke="#F1DFA6" strokeWidth="3" strokeLinecap="round" />
        <circle className="bub" cx="52" cy="88" r="2" fill="#FFF6D8" />
        <circle className="bub" style={{ animationDelay: '.8s' }} cx="60" cy="90" r="1.6" fill="#FFF6D8" />
        <circle className="bub" style={{ animationDelay: '1.6s' }} cx="56" cy="86" r="1.4" fill="#FFF6D8" />
      </g>
      <g className="glass-r">
        <path d="M286 70 L330 70 L324 150 L292 150 Z" fill="rgba(244,239,228,0.14)" stroke="#F1DFA6" strokeWidth="2" />
        <path d="M289 102 L327 102 L324 148 L292 148 Z" fill="rgba(198,220,120,0.55)" />
        <rect x="296" y="96" width="12" height="12" rx="2" fill="rgba(255,255,255,0.45)" transform="rotate(-12 302 102)" />
        <rect x="310" y="108" width="11" height="11" rx="2" fill="rgba(255,255,255,0.4)" transform="rotate(14 315 113)" />
        <path d="M318 68 a14 14 0 0 1 -14 14 L318 68 Z" fill="#7DB247" stroke="#4E8A3A" strokeWidth="1.5" />
        <line x1="300" y1="56" x2="310" y2="140" stroke="#D4AF5A" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Done({ variant }: { variant: 'sent' | 'closed' }) {
  const sent = variant === 'sent';
  return (
    <>
      {sent && <Confetti />}
      <main className="screen done">
        <TacacaArt />
        <div className="done-text">
          <p className="eyebrow">
            {sent ? `Envelope lacrado · ${QUESTIONS.length} categorias` : 'Votação encerrada'}
          </p>
          <h1 className="done-title">
            {sent ? (
              <>
                Votos <em>enviados!</em>
              </>
            ) : (
              <>
                Urnas <em>fechadas</em>
              </>
            )}
          </h1>
          <p className="done-msg">
            Os resultados serão divulgados no dia <strong>20/12/2026</strong>. Esperamos ansiosamente e
            contamos com sua presença!
          </p>
          <div className="count-box">
            <span className="eyebrow eyebrow--sm">Contagem para a noite da premiação</span>
            <Countdown />
          </div>
        </div>
      </main>
    </>
  );
}
