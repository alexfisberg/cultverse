// @ts-check
import {defineConfig} from 'astro/config'
import sanity from '@sanity/astro'
import react from '@astrojs/react'

// Project ID da Sanity da cultVERSE. Pode ser trocado pela variável de ambiente.
const projectId = process.env.PUBLIC_SANITY_PROJECT_ID || '9l6j8whf'

export default defineConfig({
  site: process.env.SITE_URL || 'https://cultverse.alexfisberg.workers.dev',
  output: 'static',
  trailingSlash: 'ignore',
  vite: {build: {target: 'es2022'}},
  integrations: [
    sanity({
      projectId,
      dataset: 'production',
      useCdn: false,
      // Painel da Anna em /admin (modo hash: funciona em hospedagem estática)
      studioBasePath: '/studio',
    }),
    react(),
  ],
})
