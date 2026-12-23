import { pageSteps, type Pull } from './api'
import { EDGE_SRC } from './boot'
import { startIntro } from './intro'

// The entry of the inline script (scripts/build-pull.mjs → inline.ts), right
// after the sheet in the home's HTML. In the page itself, so it depends on
// neither React nor another request: on the live site, one first visit in
// three missed the turn while the script was a chunk loaded by the hero.

const root = document.documentElement
const sheet = document.querySelector<HTMLElement>('.pull')
const hero = document.querySelector<HTMLElement>('.hero')

if (root.dataset.pull !== undefined && sheet && hero) {
  // On its way since the head (boot.ts). Until it is there the ink has a soft
  // edge (pull.css): with a mask still loading it would not show at all.
  const edge = new Image()
  edge.onload = () => (sheet.dataset.edge = '')
  edge.crossOrigin = 'anonymous'
  edge.src = EDGE_SRC

  let intro: Pull | null = null
  let gone = false
  let done = 0
  let land!: () => void
  const progress = (p: number) => {
    done = Math.max(done, p)
    intro?.progress(done)
  }
  window.__pull = {
    progress,
    landed: new Promise<void>((r) => (land = r)),
    cancel() {
      gone = true
      if (intro) intro.cancel()
      else delete root.dataset.pull
      land()
    },
  }

  void document.fonts.ready.then(() => progress(pageSteps.fonts))
  addEventListener('load', () => progress(pageSteps.loaded), { once: true })

  // After the first paint, never before it: building the sheet would delay it.
  requestAnimationFrame(() =>
    setTimeout(() => {
      if (gone) return
      intro = startIntro(sheet, hero)
      progress(pageSteps.painted)
      void intro.landed.then(land)
    }),
  )
}
