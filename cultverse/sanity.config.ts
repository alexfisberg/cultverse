import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './studio/schemaTypes'
import {structure} from './studio/structure'

export default defineConfig({
  name: 'cultverse',
  title: 'cultVERSE · Painel',
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID || '9l6j8whf',
  dataset: 'production',
  plugins: [structureTool({structure}), visionTool({defaultApiVersion: '2026-11-01'})],
  schema: {types: schemaTypes},
})
