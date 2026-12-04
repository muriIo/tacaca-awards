import { QUESTIONS, photoOf, type Answers } from '../data';
import { DEADLINE_MS } from '../time';
import { Countdown } from './Countdown';
import { ArrowRight, Check, Ornament, Star } from './icons';

interface Props {
  answers: Answers;
  onOpen: (index: number) => void;
  onSubmit: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function Home({ answers, onOpen, onSubmit }: Props) {
  const total = QUESTIONS.length;
  const answered = QUESTIONS.filter((_, i) => answers[i]).length;
  const remaining = total - answered;
  const pct = Math.round((answered / total) * 100);

  return (
    <main className="screen home">
      <header className="hero">
        <span className="hero-star">
          <Star size={44} outline />
        </span>
        <p className="eyebrow">Cerimônia de premiação · 2026</p>
        <h1 className="hero-title">
          Tacacá <em>Awards</em>
        </h1>
        <Ornament wide />
        <p className="lede">
          Bem-vindos à primeira edição oficial da premiação do grupo Tacacá! Votem com sabedoria (e sem
          medo de gerar intriga). Vá na ordem que quiser e mude de ideia quantas vezes precisar. O voto é
          anônimo.
        </p>
      </header>

      <Countdown
        compact
        target={DEADLINE_MS}
        label="para o fim da votação"
        note="A votação fecha em 16/12, às 20h. A premiação é em 20/12, às 14h."
      />

      <section className="progress" aria-label="Progresso da votação">
        <div className="progress-row">
          <span>
            <strong>{answered}</strong> de {total} categorias votadas
          </span>
          <span>{pct}%</span>
        </div>
        <div
          className="bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={answered}
          aria-label="Categorias votadas"
        >
          <div className="bar-fill" style={{ transform: `scaleX(${answered / total})` }} />
        </div>
      </section>

      <div className="cards">
        {QUESTIONS.map((q, i) => {
          const vote = answers[i];
          return (
            <button
              key={q.title}
              type="button"
              className={vote ? 'card stagger is-done' : 'card stagger'}
              style={{ animationDelay: `${i * 40}ms` }}
              onClick={() => onOpen(i)}
              aria-label={`Categoria ${i + 1}: ${q.title}${vote ? ` — seu voto: ${vote}` : ' — ainda não votada'}`}
            >
              <span className="card-num">Nº {pad(i + 1)}</span>
              <span className="card-title">{q.title}</span>
              {vote ? (
                <>
                  <span className="card-vote">
                    <img src={photoOf(vote)} alt="" width={34} height={34} decoding="async" />
                    <span>
                      Seu voto: <strong>{vote}</strong>
                    </span>
                  </span>
                  <span className="card-check" aria-hidden="true">
                    <Check />
                  </span>
                </>
              ) : (
                <span className="card-cta">
                  Votar <ArrowRight />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <footer className="home-footer">
        {remaining === 0 ? (
          <>
            <p className="ready-line">Todas as categorias votadas. Pronto para entregar o envelope?</p>
            <button type="button" className="btn-gold is-ready" onClick={onSubmit}>
              <span>Enviar meus votos</span>
              <ArrowRight size={18} />
            </button>
          </>
        ) : (
          <p className="remaining">
            {remaining === 1 ? 'Falta 1 categoria' : `Faltam ${remaining} categorias`} para liberar o
            envio dos votos.
          </p>
        )}
      </footer>
    </main>
  );
}
