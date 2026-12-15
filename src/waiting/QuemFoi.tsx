import { useState } from 'react';
import { photoOf, type Person } from '../data';
import { ArrowLeft } from '../components/icons';
import { ROUND_SIZE, newRound, verdict } from './quiz';
import { useShare } from './useShare';

const PRAISE = ['Essa todo mundo lembra.', 'Na mosca.', 'Você estava lá, né?', 'Memória boa.'];

export function QuemFoi() {
  const [round, setRound] = useState(newRound);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<Person>();
  const { share, label, reset } = useShare();

  const over = index === ROUND_SIZE;
  const hits = results.filter(Boolean).length;
  const story = round[Math.min(index, ROUND_SIZE - 1)];

  function pick(person: Person) {
    if (picked) return;
    setPicked(person);
    setResults((r) => [...r, person === story.who]);
  }
  function next() {
    setPicked(undefined);
    setIndex((i) => i + 1);
  }
  function restart() {
    setRound(newRound());
    setIndex(0);
    setResults([]);
    reset();
  }
  const stateOf = (p: Person) => (!picked ? '' : p === story.who ? ' is-right' : p === picked ? ' is-wrong' : ' is-off');

  return (
    <main className="quem">
      <header className="quem-top">
        <a className="btn-ghost btn-round" href="#" aria-label="Voltar para o início">
          <ArrowLeft size={18} />
        </a>
        <div
          className="quem-steps"
          role="img"
          aria-label={`História ${Math.min(index + 1, ROUND_SIZE)} de ${ROUND_SIZE}, ${hits} ${hits === 1 ? 'acerto' : 'acertos'}`}
        >
          {round.map((_, i) => (
            <span key={i} className={i < results.length ? (results[i] ? 'is-hit' : 'is-miss') : ''} />
          ))}
        </div>
        <span className="quem-count" aria-hidden="true">
          {!over && `${index + 1}/${ROUND_SIZE}`}
        </span>
      </header>

      {over ? (
        <section className="quem-over stagger">
          <p className="eyebrow eyebrow--sm">Você acertou</p>
          <h1 className="game-score">
            {hits}
            <small> de {ROUND_SIZE}</small>
          </h1>
          <p className="game-verdict">{verdict(hits)}</p>
          <div className="game-actions">
            <button type="button" className="btn-gold" onClick={restart}>
              De novo
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => share(`Acertei ${hits} de ${ROUND_SIZE} no Quem foi? do Tacacá Awards. Duvido passar.`, '#quem-foi')}
            >
              {label}
            </button>
          </div>
        </section>
      ) : (
        <section className="quem-play">
          <div className="quem-story">
            <h1 className="eyebrow eyebrow--sm">Quem foi?</h1>
            <p className="quem-quip stagger" key={index}>
              {story.quip}
            </p>
            <p className="quem-cat">Categoria: {story.category}</p>
          </div>
          <div className="quem-opts">
            {story.options.map((p) => (
              <button type="button" key={p} className={`quem-opt${stateOf(p)}`} onClick={() => pick(p)} aria-disabled={!!picked}>
                <span>
                  <img src={photoOf(p)} alt="" width={96} height={96} />
                </span>
                {p}
              </button>
            ))}
          </div>
          <div className="quem-foot">
            <p aria-live="polite">
              {picked && (picked === story.who ? PRAISE[index % PRAISE.length] : `Não, essa é de ${story.who}.`)}
            </p>
            {picked && (
              <button type="button" className="btn-gold" onClick={next}>
                {index === ROUND_SIZE - 1 ? 'Ver resultado' : 'Próxima'}
              </button>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
