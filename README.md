# Tacacá Awards 2026

Site da premiação do grupo: votação e, depois dela, a sala de espera com dois joguinhos. React + Vite + TypeScript; votos vão para o Google Sheets.

## Rodar

```bash
npm install
cp .env.example .env.local   # coloque a URL do Apps Script (veja SHEETS.md)
npm run dev
```

- `npm test`: testes (contagem regressiva, prazo, formato do envio)
- `npm run build`: build de produção em `dist/`
- `npm run images`: regenera as fotos WebP a partir de `people-awards/`
- `node scripts/crop-faces.mjs`: regenera os recortes de rosto em `public/people/faces/`
- `node scripts/make-og.mjs`: regenera `public/og.png` e o ícone

## Onde mudar as coisas

- Perguntas, indicados e "Bastidores" (curiosidades, quantas quiser por categoria): `src/data.ts`. Se mudar o título de uma categoria, mude também em `apps-script/Code.gs`.
- Data/hora da premiação (`EVENT_MS`) e do fechamento da votação (`DEADLINE_MS`): `src/time.ts`. O fechamento também está em `apps-script/Code.gs` (`DEADLINE`).
- Abrir/fechar a votação: `VOTING_OPEN` em `src/time.ts`. Com `false`, o site mostra a sala de espera (`src/waiting/`) no lugar do fluxo de votação (`src/Voting.tsx`).
- Segura a cuia (regras, velocidade, pontos): `src/waiting/cuia.ts`. Quem foi? usa os "Bastidores" de `src/data.ts`.
- Visual: `src/styles.css` e `src/waiting/waiting.css`.

## Deploy (Vercel)

Framework "Vite". Variáveis de ambiente:

- `VITE_SHEETS_URL`: URL do App da Web do Apps Script (obrigatória)
- `VITE_SITE_URL`: opcional, ex. `https://seudominio.com`, para a prévia de link do WhatsApp. Sem ela usa o domínio de produção do Vercel.
