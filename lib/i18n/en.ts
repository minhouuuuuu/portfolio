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
  foreword: {
    eyebrow: 'Foreword',
    title: 'From the scroll animation to the cron job.',
    body: [
      'I build what moves on the screen, and what keeps it running behind: data imports, tests, monitoring in production.',
      'Each project below says what I decided, and what I would do differently.',
    ],
  },
  proofs: {
    eyebrow: 'Proofs',
    title: 'Selected work',
    /** The ink cursor's label over a card. */
    open: 'Open',
    /** Our Future has no public pictures yet (D-008). */
    privatePlate: 'Private app. A demo with sample data is on its way.',
  },
  work: {
    back: 'Back to Proofs',
    role: 'Role',
    year: 'Year',
    credit: 'Made',
    stack: 'Stack',
    visit: 'Visit the site',
    private: 'Private app, no public link',
    /** The case study itself arrives with slice S4. */
    soon: 'The full case study is being typeset.',
  },
}

export type Dictionary = typeof en
