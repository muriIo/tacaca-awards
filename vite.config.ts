import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * WhatsApp e afins exigem URL absoluta na og:image. Usa VITE_SITE_URL se
 * definida; senão, o domínio de produção que o Vercel informa no build.
 */
function absoluteOgImage(): Plugin {
  const site =
    process.env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  return {
    name: 'absolute-og-image',
    transformIndexHtml: (html) => (site ? html.replace('content="/og.png"', `content="${site.replace(/\/$/, '')}/og.png"`) : html),
  };
}

export default defineConfig({
  plugins: [react(), absoluteOgImage()],
});
