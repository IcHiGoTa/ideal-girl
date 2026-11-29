import { defineConfig } from 'vite';

export default defineConfig({
  base: './',            // чтобы собранную игру можно было открыть из любой папки
  server: { port: 5173, open: false },
});
