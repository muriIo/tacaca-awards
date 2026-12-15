import { useState } from 'react';

/** Abre o compartilhamento do celular; sem ele, copia o texto. */
export function useShare() {
  const [copied, setCopied] = useState(false);

  async function share(text: string, hash: string) {
    const message = `${text} ${window.location.origin}/${hash}`;
    if (navigator.share) {
      try {
        await navigator.share({ text: message });
        return;
      } catch (e) {
        // Desistiu de compartilhar: não copia nada por conta própria.
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      window.prompt('Copie e mande no grupo:', message);
    }
  }

  return { share, label: copied ? 'Copiado, é só colar' : 'Desafiar o grupo', reset: () => setCopied(false) };
}
