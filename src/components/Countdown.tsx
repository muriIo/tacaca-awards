import { useEffect, useState } from 'react';
import { countdown } from '../time';

const pad = (n: number) => String(n).padStart(2, '0');

function Timer() {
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


interface Props {
  /** Versão menor, para a página inicial. */
  compact?: boolean;
  /** Linha extra embaixo do contador. */
  note?: string;
}

export function Countdown({ compact = false, note }: Props) {
  return (
    <div className={compact ? 'count-box count-box--compact' : 'count-box'}>
      <span className="eyebrow eyebrow--sm">Contagem para a noite da premiação</span>
      <Timer />
      {note && <span className="count-note">{note}</span>}
    </div>
  );
}
