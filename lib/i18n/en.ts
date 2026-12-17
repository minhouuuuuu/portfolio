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
    /** What the home's card shows, for those who can't see it. */
    ogImageAlt: 'The name Nguyễn Minh pressed into paper, with a red NM seal, and the words Creative Developer · Hanoi.',
  },
  chrome: {
    skip: 'Skip to content',
    home: 'Nguyễn Minh, home',
    menu: 'Menu',
    close: 'Close',
    navLabel: 'Main',
    seeAllWork: 'See all work',
    clock: 'Time in Hanoi:',
    /** The link to the same page in the other language. */
    otherLanguage: { short: 'FR', name: 'Français' },
    externalHint: '(another site)',
  },
  nav: {
    work: 'Work',
    lab: 'Lab',
    about: 'About',
    contact: 'Contact',
  },
  contact: {
    email: 'Email',
    cv: 'CV',
    pdf: '(PDF)',
    elsewhere: 'Elsewhere',
  },
  cursor: {
    hold: 'Hold',
  },
  hero: {
    role: 'Creative Developer · Hanoi',
    hold: 'Hold Space to press the plate',
    tilt: 'Light with tilt',
  },
}

export type Dictionary = typeof en
