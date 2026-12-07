import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const page = (file) => fileURLToPath(new URL(file, import.meta.url));

// Configuration multi-pages : Vite produit un bundle JS par page.
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        home: page('./index.html'),
        search: page('./search.html'),
        movie: page('./movie.html'),
      },
    },
  },
});
