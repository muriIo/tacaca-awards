import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Cameo as CameoData } from '../data';
import { Cross } from './icons';

/** Quanto tempo na categoria antes de o convidado aparecer espiando. */
const PEEK_DELAY_MS = 3000;

/**
 * Easter egg: um convidado especial espia do canto da tela depois de alguns
 * segundos. Clicando, abre um cartão com a foto inteira. Não entra na votação.
 */
export function Cameo({ cameo }: { cameo: CameoData }) {
  const [peeking, setPeeking] = useState(false);
  const [open, setOpen] = useState(false);
  const peekBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setPeeking(true), PEEK_DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function close() {
    setOpen(false);
    peekBtn.current?.focus();
  }

  // Portal: a tela anima com transform, o que quebraria o position: fixed.
  return createPortal(
    <>
      <button
        ref={peekBtn}
        type="button"
        className={peeking ? 'cameo-peek is-in' : 'cameo-peek'}
        aria-label={`Psiu! Participação especial: ${cameo.name}`}
        aria-hidden={!peeking}
        tabIndex={peeking ? 0 : -1}
        onClick={() => setOpen(true)}
      >
        <span className="cameo-bubble" aria-hidden="true">
          psiu
        </span>
        <span className="cameo-face">
          <img src={cameo.face} alt="" width={64} height={64} decoding="async" />
        </span>
      </button>

      {open && (
        <div
          className="overlay cameo-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cameo-title"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div className="cameo-card">
            <button ref={closeBtn} type="button" className="cameo-close" onClick={close} aria-label="Fechar">
              <Cross size={18} />
            </button>
            <img
              className="cameo-photo"
              src={cameo.photo}
              alt={`${cameo.name}, descalço e deitado numa mureta, com uma latinha de cerveja no chão`}
              width={400}
              height={533}
              decoding="async"
            />
            <div className="cameo-text">
              <span className="backstage-tag">Participação especial</span>
              <h2 id="cameo-title" className="cameo-name">
                {cameo.name}
              </h2>
              <p className="quip">{cameo.text}</p>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
