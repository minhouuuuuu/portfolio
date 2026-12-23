// Writes lib/pull/inline.ts: the press intro (lib/pull/main.ts, D-065) as one
// minified string, set inline in the home's HTML by PullIntro. Run it after
// any change to lib/pull or to its tokens in lib/motion.ts; a unit test fails
// while the file is out of date.
//
//   node scripts/build-pull.mjs

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { rolldown } from 'rolldown'

const root = fileURLToPath(new URL('..', import.meta.url))

export async function buildPull() {
  const bundle = await rolldown({ input: `${root}lib/pull/main.ts`, platform: 'browser', resolve: { alias: { '@': root.slice(0, -1) } } })
  const { output } = await bundle.generate({ format: 'iife', minify: true })
  await bundle.close()
  const code = output[0].code.trim()
  if (/<\/script|<!--/i.test(code)) throw new Error('The script would close its own tag')
  return code
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const code = await buildPull()
  writeFileSync(
    `${root}lib/pull/inline.ts`,
    `// Written by scripts/build-pull.mjs from lib/pull/main.ts. Do not edit.\n\nexport const introScript =\n  ${JSON.stringify(code)}\n`,
  )
  console.log(`lib/pull/inline.ts: ${(code.length / 1024).toFixed(1)} KB`)
}
