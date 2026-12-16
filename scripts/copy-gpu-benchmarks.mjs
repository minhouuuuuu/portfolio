// Copies detect-gpu's benchmark tables into public/ so the site serves them
// itself instead of fetching them from unpkg (D-003). Runs after every
// install, so the tables always match the installed version of detect-gpu.
import { cpSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const from = fileURLToPath(new URL('../node_modules/detect-gpu/dist/benchmarks', import.meta.url))
const to = fileURLToPath(new URL('../public/gpu-benchmarks', import.meta.url))

if (existsSync(from)) {
  cpSync(from, to, { recursive: true })
} else {
  console.warn('copy-gpu-benchmarks: detect-gpu is not installed, nothing copied')
}
