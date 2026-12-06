import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Puts the built JS and CSS inside index.html so the app also opens when
// index.html is double-clicked (file://) or hosted in any sub-folder.
function inlineIntoHtml() {
  return {
    name: 'hairstudio-inline-html',
    enforce: 'post',
    transformIndexHtml: { order: 'pre', handler: (html, ctx) => (ctx.server ? html : html.replace(/<!--dev-redirect-->[\s\S]*?<!--\/dev-redirect-->/, '')) },
    generateBundle(_, bundle) {
      const html = Object.values(bundle).find((f) => f.fileName === 'index.html');
      if (!html) return;
      let src = html.source;
      for (const [name, file] of Object.entries(bundle)) {
        if (name.endsWith('.js') && file.type === 'chunk') {
          src = src.replace(new RegExp(`<script[^>]*src="[^"]*${file.fileName}"[^>]*></script>`),
            () => `<script type="module">${file.code.replace(/<\/script/gi, '<\\/script')}</script>`);
          delete bundle[name];
        } else if (name.endsWith('.css')) {
          src = src.replace(new RegExp(`<link[^>]*href="[^"]*${file.fileName}"[^>]*>`), () => `<style>${file.source}</style>`);
          delete bundle[name];
        }
      }
      html.source = src;
    },
  };
}

// In development the React app runs on :5173 and forwards /api to the Node backend on :8787.
export default defineConfig({
  base: './',
  plugins: [react(), inlineIntoHtml()],
  build: { assetsInlineLimit: 100_000_000, cssCodeSplit: false, rollupOptions: { output: { inlineDynamicImports: true } } },
  server: { port: 5173, proxy: { '/api': 'http://localhost:8787' } },
});
