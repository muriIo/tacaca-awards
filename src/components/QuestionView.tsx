import { QUESTIONS, photoOf, type Person } from '../data';
import { Cameo } from './Cameo';
import { ArrowLeft, ArrowRight, Check, Cross, Ornament } from './icons';

interface Props {
  index: number;
  picked: Person | undefined;
  hasNextUnanswered: boolean;
  onPick: (person: Person) => void;
  onClear: () => void;
  onHome: () => void;
  onNext: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function QuestionView({ index, picked, hasNextUnanswered, onPick, onClear, onHome, onNext }: Props) {
  const q = QUESTIONS[index];

  return (
    <main className="screen question" key={index}>
      <nav className="q-nav">
        <button type="button" className="btn-ghost" onClick={onHome}>
          <ArrowLeft />
          Categorias
        </button>
        <span className="eyebrow">
          Categoria {pad(index + 1)} de {QUESTIONS.length}
        </span>
      </nav>

      <header className="q-head">
        <p className="eyebrow">Os indicados são</p>
        <h1 className="q-title">{q.title}</h1>
        <Ornament />
      </header>

      <div className={picked ? 'opts has-pick' : 'opts'} role="group" aria-label="Indicados">
        {q.options.map((name, j) => {
          const note = q.backstage?.find((b) => b.person === name);
          const selected = picked === name;
          const cls = ['opt', 'stagger', selected && 'is-picked'].filter(Boolean).join(' ');
          return (
            <button
              key={name}
              type="button"
              className={cls}
              style={{ animationDelay: `${j * 35}ms` }}
              aria-pressed={selected}
              onClick={() => onPick(name)}
            >
              <span className="ring">
                <span className="photo">
                  <img src={photoOf(name)} alt="" width={136} height={136} decoding="async" />
                </span>
                {selected && (
                  <span className="tick" aria-hidden="true">
                    <Check />
                  </span>
                )}
              </span>
              <span className="opt-name">{name}</span>
              {note && (
                <span className="backstage">
                  <span className="backstage-tag">Bastidores</span>
                  <span className="quip">{note.quip}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="q-actions">
        <button type="button" className="btn-ghost" onClick={onHome}>
          Voltar às categorias
        </button>
        {picked && (
          <>
            <button type="button" className="btn-ghost btn-clear" onClick={onClear}>
              <Cross />
              Limpar resposta
            </button>
            <button type="button" className="btn-gold" onClick={onNext}>
              <span>{hasNextUnanswered ? 'Próxima categoria' : 'Revisar e enviar'}</span>
              <ArrowRight size={18} />
            </button>
          </>
        )}
      </div>

      {q.cameo && (
        <>
          <div className="cameo-spacer" aria-hidden="true" />
          <Cameo cameo={q.cameo} />
        </>
      )}
    </main>
  );
}
