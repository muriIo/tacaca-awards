import { useEffect, useRef } from 'react';
import type { SubmitError } from '../api';
import { Retry, StarPath } from './icons';

interface Props {
  status: 'sending' | 'error';
  error?: SubmitError;
  onRetry: () => void;
  onClose: () => void;
}

const ERRORS: Record<SubmitError, { title: string; body: string }> = {
  network: {
    title: 'Não conseguimos entregar seus votos.',
    body: 'Verifique sua conexão e tente de novo. Seus votos continuam salvos neste aparelho.',
  },
  server: {
    title: 'A urna não respondeu.',
    body: 'Algo deu errado do nosso lado. Tente de novo em instantes. Seus votos continuam salvos neste aparelho.',
  },
  config: {
    title: 'A urna ainda não foi instalada.',
    body: 'O envio não está configurado neste site. Avise quem organizou a votação. Seus votos continuam salvos.',
  },
  already: {
    title: 'Esse nome já votou.',
    body: 'Cada pessoa vota uma vez, e esse nome já está na lista de quem enviou. Se não foi você, fale com quem organizou.',
  },
  closed: {
    title: 'A votação já foi encerrada.',
    body: 'As urnas fecharam em 16/12/2026 às 20h. Nos vemos na premiação!',
  },
};

export function SendingOverlay({ status, error, onRetry, onClose }: Props) {
  const primary = useRef<HTMLButtonElement>(null);
  const isError = status === 'error';
  const info = error ? ERRORS[error] : undefined;
  // Tentar de novo não adianta com urna fechada ou nome que já votou.
  const retryable = error !== 'closed' && error !== 'already';

  useEffect(() => {
    if (isError) primary.current?.focus();
  }, [isError]);

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="send-title">
      <div className={isError ? 'send-card is-error' : 'send-card'}>
        <svg className="envelope" viewBox="0 0 200 150" aria-hidden="true">
          <rect className="env-body" x="10" y="30" width="180" height="110" rx="6" />
          <path className="env-fold" d="M10 136 L100 82 L190 136" />
          <path className="env-flap" d="M10 34 L100 96 L190 34 Z" />
          <g transform="translate(100 96)">
          <g className="seal">
            <g className="seal-l">
              <path d="M0 -22 A22 22 0 0 0 0 22 L-3 10 L3 0 L-3 -10 Z" />
            </g>
            <g className="seal-r">
              <path d="M0 -22 A22 22 0 0 1 0 22 L-3 10 L3 0 L-3 -10 Z" />
            </g>
            <path className="seal-star" d={StarPath} transform="translate(-9 -9) scale(0.75)" />
          </g>
          </g>
        </svg>

        <div aria-live="assertive" className="send-text">
          {isError && info ? (
            <>
              <h2 id="send-title" className="send-title">
                {info.title}
              </h2>
              <p className="send-body">{info.body}</p>
            </>
          ) : (
            <>
              <h2 id="send-title" className="send-title">
                Lacrando o envelope…
              </h2>
              <p className="send-body">Entregando seus votos à comissão.</p>
            </>
          )}
        </div>

        {isError && (
          <div className="send-actions">
            {retryable && (
              <button ref={primary} type="button" className="btn-gold" onClick={onRetry}>
                <Retry />
                <span>Tentar de novo</span>
              </button>
            )}
            <button
              ref={retryable ? undefined : primary}
              type="button"
              className="btn-ghost"
              onClick={onClose}
            >
              {error === 'closed' ? 'Ok' : 'Voltar às categorias'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
