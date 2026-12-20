import { rm } from 'node:fs/promises'
import { outputDir } from './publication.js'

// Eleventy leaves old HTML and social cards behind when a post is withdrawn.
await rm(outputDir, {recursive: true, force: true})
