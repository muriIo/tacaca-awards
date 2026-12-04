import { fetchSent } from './api';
import type { Person } from './data';

/**
 * Lista de quem já votou, compartilhada pelo app. O Apps Script leva alguns
 * segundos para responder, então o site já pede a lista ao abrir e a tela
 * "Quem está votando?" usa o que estiver pronto (e confere de novo).
 */
let cache: Person[] | undefined;
let inflight: Promise<Person[]> | undefined;

export const cachedSent = () => cache;

export function loadSent(): Promise<Person[]> {
  inflight ??= fetchSent()
    .then((names) => {
      cache = names;
      return names;
    })
    .finally(() => {
      inflight = undefined;
    });
  return inflight;
}
