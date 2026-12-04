import { useEffect, useRef, useState } from 'react';
import { PEOPLE, photoOf, type Person } from '../data';
import { cachedSent, loadSent } from '../sent';
import { ArrowRight, Check } from './icons';

interface Props {
  onConfirm: (voter: Person) => void;
  onCancel: () => void;
}

type Sent = { status: 'loading' } | { status: 'ready'; names: Person[] } | { status: 'failed' };

/**
 * "Quem está votando?": a pessoa escolhe o próprio nome antes de lacrar o
 * envelope. Quem já votou aparece congelado em cinza e não pode ser escolhido.
 */
export function VoterPicker({ onConfirm, onCancel }: Props) {
  // Quem já aparecia como votado ao abrir a tela entra cinza direto, sem a
  // animação de congelar (que fica só para quem a lista revelar depois).
  const [votedAtOpen] = useState<readonly Person[]>(() => cachedSent() ?? []);
  const [sent, setSent] = useState<Sent>(() => {
    const names = cachedSent();
    return names ? { status: 'ready', names } : { status: 'loading' };
  });
  const [picked, setPicked] = useState<Person>();
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus();
    let alive = true;
    // Confere de novo mesmo com a lista pronta: alguém pode ter votado agora.
    loadSent()
      .then((names) => alive && setSent({ status: 'ready', names }))
      .catch(() => alive && setSent((s) => (s.status === 'ready' ? s : { status: 'failed' })));
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => {
      alive = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [onCancel]);

  const voted = sent.status === 'ready' ? sent.names : [];
  // Só libera a escolha depois de saber quem já votou.
  const loading = sent.status === 'loading';

  // Se a pessoa escolhida aparecer como "já votou" depois, desfaz a escolha.
  useEffect(() => {
    if (picked && voted.includes(picked)) setPicked(undefined);
  }, [picked, voted]);

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="picker-title">
      <div className="picker-card">
        <header className="picker-head">
          <p className="eyebrow eyebrow--sm">Antes de lacrar o envelope</p>
          <h2 id="picker-title" className="picker-title" ref={title} tabIndex={-1}>
            Quem está votando?
          </h2>
          <p className="picker-note">
            Seu nome só marca que você já votou. Ele não fica ligado aos seus votos.
          </p>
          <p className="picker-status" aria-live="polite">
            {sent.status === 'loading' && (
              <>
                <span className="spinner" aria-hidden="true" />
                Conferindo quem já votou…
              </>
            )}
            {sent.status === 'ready' &&
              voted.length > 0 &&
              `${voted.length} de ${PEOPLE.length} já votaram.`}
            {sent.status === 'failed' && 'Não deu para conferir quem já votou. Pode seguir: a urna confere no envio.'}
          </p>
        </header>

        <div
          className={['opts picker-opts', picked && 'has-pick', loading && 'is-loading'].filter(Boolean).join(' ')}
          role="group"
          aria-label="Seu nome"
          aria-busy={loading}
        >
          {PEOPLE.map((name) => {
            const isVoted = voted.includes(name);
            const selected = picked === name;
            const cls = [
              'opt',
              selected && 'is-picked',
              isVoted && 'is-voted',
              isVoted && votedAtOpen.includes(name) && 'is-still',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={name}
                type="button"
                className={cls}
                disabled={isVoted || loading}
                aria-pressed={selected}
                aria-label={isVoted ? `${name} (já votou)` : name}
                onClick={() => setPicked(name)}
              >
                <span className="ring">
                  <span className="photo">
                    <img src={photoOf(name)} alt="" width={96} height={96} decoding="async" />
                  </span>
                  {selected && (
                    <span className="tick" aria-hidden="true">
                      <Check />
                    </span>
                  )}
                </span>
                <span className="opt-name">{name}</span>
                {isVoted && <span className="voted-tag">Já votou</span>}
              </button>
            );
          })}
        </div>

        <footer className="picker-actions">
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Voltar
          </button>
          <button
            type="button"
            className="btn-gold"
            disabled={!picked}
            onClick={() => picked && onConfirm(picked)}
          >
            <span>{picked ? `Enviar como ${picked}` : 'Escolha seu nome'}</span>
            {picked && <ArrowRight size={18} />}
          </button>
        </footer>
      </div>
    </div>
  );
}
