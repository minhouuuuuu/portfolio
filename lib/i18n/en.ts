// English strings of the RELIEF site. The French dictionary is typed from this
// one, so a key missing in French fails the build. These are Phase 4 drafts
// taken from the live site; Phase 5 writes the final copy.

export const en = {
  meta: {
    title: 'Nguyễn Minh · Creative Developer in Hanoi',
    description:
      'Nguyễn Minh, creative developer based in Hanoi. Motion and WebGL in React and Next.js, and the unglamorous side too: data imports, tests and production monitoring.',
    ogDescription: 'Creative developer in Hanoi. Case studies that show the decisions behind each project.',
    ogLocale: 'en_US',
  },
  chrome: {
    home: 'Nguyễn Minh, home',
    menu: 'Menu',
    seeAllWork: 'See all work',
  },
  hero: {
    role: 'Creative Developer · Hanoi',
    hold: 'Hold Space to press the plate',
    tilt: 'Light with tilt',
  },
}

export type Dictionary = typeof en
