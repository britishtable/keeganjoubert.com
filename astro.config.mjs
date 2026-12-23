// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://keeganjoubert.com',
  build: { format: 'file' },
  trailingSlash: 'never',
});
