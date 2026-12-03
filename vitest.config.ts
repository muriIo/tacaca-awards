import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Testes nunca falam com a planilha real, mesmo com .env.local presente.
    env: { VITE_SHEETS_URL: '' },
  },
});
