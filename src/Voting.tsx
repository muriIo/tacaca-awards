import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { SubmitFailure, submitBallot, type SubmitError } from './api';
import { PEOPLE, QUESTIONS, photoOf, type Answers, type Person } from './data';
import { clearAnswers, loadAnswers, saveAnswers } from './storage';
import { loadSent } from './sent';
import { isClosed } from './time';
import { Done } from './components/Done';
import { Home } from './components/Home';
import { QuestionView } from './components/QuestionView';
import { SendingOverlay } from './components/SendingOverlay';
import { VoterPicker } from './components/VoterPicker';

type View = { name: 'home' } | { name: 'question'; index: number } | { name: 'done'; variant: 'sent' | 'closed' };
type Send = { status: 'idle' } | { status: 'sending' } | { status: 'error'; error: SubmitError };

/** Tempo mínimo da animação do envelope quando dá certo (erros aparecem na hora). */
const MIN_SEAL_MS = 1600;

function nextUnanswered(answers: Answers, from: number): number {
  for (let k = 1; k <= QUESTIONS.length; k++) {
    const i = (from + k) % QUESTIONS.length;
    if (!answers[i]) return i;
  }
  return -1;
}

/** Fluxo de votação (cards, perguntas e envio). Só aparece com VOTING_OPEN. */
export function Voting() {
  const [view, setView] = useState<View>(() =>
    isClosed(Date.now()) ? { name: 'done', variant: 'closed' } : { name: 'home' },
  );
  const [answers, setAnswers] = useState<Answers>(loadAnswers);
  const [send, setSend] = useState<Send>({ status: 'idle' });
  /** Tela "Quem está votando?" aberta. */
  const [picking, setPicking] = useState(false);
  /** Nome escolhido no último envio (para "Tentar de novo"). */
  const [voter, setVoter] = useState<Person>();

  useEffect(() => saveAnswers(answers), [answers]);

  // Cada troca de tela começa do topo.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [view]);

  // Já pede quem votou, para a tela "Quem está votando?" abrir pronta.
  useEffect(() => {
    if (!isClosed(Date.now())) loadSent().catch(() => {});
  }, []);

  // Pré-carrega as fotos assim que o navegador estiver livre.
  useEffect(() => {
    const load = () =>
      PEOPLE.forEach((p) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = photoOf(p);
      });
    const ric = window.requestIdleCallback;
    if (ric) {
      const id = ric(load, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(load, 300);
    return () => window.clearTimeout(t);
  }, []);

  // Fecha sozinho se a votação encerrar com a página aberta.
  useEffect(() => {
    if (view.name === 'done') return;
    const t = window.setInterval(() => {
      if (isClosed(Date.now())) setView({ name: 'done', variant: 'closed' });
    }, 15_000);
    return () => window.clearInterval(t);
  }, [view.name]);

  const pick = useCallback((index: number, person: Person) => {
    setAnswers((a) => ({ ...a, [index]: person }));
  }, []);

  const clear = useCallback((index: number) => {
    setAnswers((a) => {
      const next = { ...a };
      delete next[index];
      return next;
    });
  }, []);

  const submit = useCallback(async (who: Person) => {
    setVoter(who);
    if (isClosed(Date.now())) {
      setSend({ status: 'error', error: 'closed' });
      return;
    }
    if (!navigator.onLine) {
      setSend({ status: 'error', error: 'network' });
      return;
    }
    setSend({ status: 'sending' });
    const started = performance.now();
    try {
      await submitBallot(answers, who);
      const wait = MIN_SEAL_MS - (performance.now() - started);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      clearAnswers();
      setAnswers({});
      setSend({ status: 'idle' });
      setView({ name: 'done', variant: 'sent' });
    } catch (e) {
      setSend({ status: 'error', error: e instanceof SubmitFailure ? e.kind : 'server' });
    }
  }, [answers]);

  const openPicker = useCallback(() => {
    if (isClosed(Date.now())) {
      setSend({ status: 'error', error: 'closed' });
      return;
    }
    setPicking(true);
  }, []);
  const cancelPicker = useCallback(() => setPicking(false), []);
  const confirmPicker = useCallback(
    (who: Person) => {
      setPicking(false);
      submit(who);
    },
    [submit],
  );

  const closeOverlay = useCallback(() => {
    if (send.status === 'error' && send.error === 'closed') {
      setView({ name: 'done', variant: 'closed' });
    } else {
      setView({ name: 'home' });
    }
    setSend({ status: 'idle' });
  }, [send]);

  return (
    <div className="app">
      {view.name === 'home' && (
        <Home answers={answers} onOpen={(index) => setView({ name: 'question', index })} onSubmit={openPicker} />
      )}
      {view.name === 'question' && (
        <QuestionView
          index={view.index}
          picked={answers[view.index]}
          hasNextUnanswered={nextUnanswered(answers, view.index) !== -1}
          onPick={(p) => pick(view.index, p)}
          onClear={() => clear(view.index)}
          onHome={() => setView({ name: 'home' })}
          onNext={() => {
            const n = nextUnanswered(answers, view.index);
            setView(n === -1 ? { name: 'home' } : { name: 'question', index: n });
          }}
        />
      )}
      {view.name === 'done' && <Done variant={view.variant} />}
      {picking && <VoterPicker onConfirm={confirmPicker} onCancel={cancelPicker} />}
      {send.status !== 'idle' && (
        <SendingOverlay
          status={send.status}
          error={send.status === 'error' ? send.error : undefined}
          onRetry={() => voter && submit(voter)}
          onClose={closeOverlay}
        />
      )}
    </div>
  );
}
