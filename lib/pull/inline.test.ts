import { expect, it } from 'vitest'
import { buildPull } from '../../scripts/build-pull.mjs'
import { introScript } from './inline'

it('the inline intro is up to date (node scripts/build-pull.mjs)', async () => {
  expect(introScript).toBe(await buildPull())
})
