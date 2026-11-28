import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://yunjichang.blog',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
});
