import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import ejs from 'ejs';

function ejsPartialsPlugin() {
  const srcRoot = resolve(import.meta.dirname, 'src');
  const i18nData = JSON.parse(
    readFileSync(resolve(srcRoot, 'i18n/en.json'), 'utf8'),
  );

  return {
    name: 'vite-ejs-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        return ejs.render(
          html,
          { i18n: i18nData, pagePath: ctx.path },
          { views: [srcRoot], filename: ctx.filename },
        );
      },
    },
  };
}

export default defineConfig({
  root: 'src',
  base: './',
  publicDir: '../public',
  plugins: [ejsPartialsPlugin()],
  build: {
    outDir: '../docs',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'src/index.html'),
        list: resolve(import.meta.dirname, 'src/list.html'),
        details: resolve(import.meta.dirname, 'src/details.html'),
        form: resolve(import.meta.dirname, 'src/form.html'),
      },
    },
  },
});
