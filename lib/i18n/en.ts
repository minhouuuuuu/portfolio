// English strings of the RELIEF site. The French dictionary is typed from this
// one, so a key missing in French fails the build. These are Phase 4 drafts
// taken from the live site; Phase 5 writes the final copy.

export const en = {
  meta: {
    title: 'Nguyễn Minh · Web & 3D Engineer in Hanoi',
    description:
      'Web and 3D engineer in Hanoi. React, TypeScript, Three.js, and project delivery: scoping, risks, validation. English, French, Vietnamese.',
    ogDescription: 'I build web and 3D products, and help teams deliver them.',
    ogLocale: 'en_US',
    /** What the home's card shows, for those who can't see it. */
    ogImageAlt: 'The name Nguyễn Minh pressed into paper, with a red NM seal, and the words Web & 3D Engineer · Hanoi. I build web and 3D products, and help teams deliver them.',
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
    /** The sound toggle; aria-pressed says whether it is on. */
    sound: 'Sound',
  },
  /** Backstage mode (lib/backstage.ts): the toggle, the HUD, the motion labels. */
  backstage: {
    toggle: 'Backstage',
    fps: 'fps',
    stage: 'canvas',
    drawCalls: 'draw calls',
    triangles: 'triangles',
    textures: 'textures',
    heap: 'JS heap',
    tier: 'tier',
    none: 'n/a',
    motion: {
      flip: 'plate flip',
      hold: 'hold',
      seal: 'seal',
      light: 'raking light',
      menu: 'menu',
      proof: 'print',
      thumb: 'thumbnail',
      filter: 'filter',
      reveal: 'ink reveal',
      press: 'press',
      link: 'link underline',
    },
  },
  nav: {
    work: 'Work',
    lab: 'Lab',
    about: 'About',
    contact: 'Contact',
  },
  contact: {
    email: 'Email',
    elsewhere: 'Elsewhere',
    /** Section 08 of the home (slice S10). */
    eyebrow: 'Imprint',
    title: 'Have a web or 3D project in mind? Write to me.',
    /** D-067. */
    status: 'Previously at Izhak Interact',
    terms: 'Based in Hanoi (GMT+7). Happy to talk about web, 3D and delivery.',
    /** {time} is the time in Hanoi, HH:MM. */
    time: "It's {time} in Hanoi.",
    /** Before the clock is known, and without JavaScript. */
    timeFallback: 'Hanoi is 7 hours ahead of UTC.',
    copy: 'Copy',
    copied: 'Copied',
    /** Read out by screen readers once the address is on the clipboard. */
    announce: 'Email address copied',
    mailApp: 'Open in your mail app',
  },
  footer: {
    navLabel: 'Footer',
    backstage: 'Backstage',
  },
  erratum: {
    eyebrow: 'Erratum',
    title: 'This page was never printed.',
    body: 'The address is wrong, or the page has moved. These ones did get printed:',
    home: 'Home',
    navLabel: 'Pages',
  },
  cursor: {
    hold: 'Hold',
  },
  hero: {
    role: 'Web & 3D Engineer · Hanoi',
    line: 'I build web and 3D products, and help teams deliver them.',
    hold: 'Hold Space to press the plate',
    tilt: 'Light with tilt',
  },
  foreword: {
    eyebrow: 'Foreword',
    title: 'From the scroll animation to the cron job.',
    body: [
      'I build what moves on the screen, and what keeps it running behind: data imports, tests, monitoring in production.',
      'Before writing any code for Askar, I rated nine risks and estimated 36 person-days.',
      'Each project below says what I decided, and what I would do differently.',
    ],
  },
  /** Section 03: how Minh delivers, each point with its proof (D-067). */
  delivery: {
    /** Setting a press up before the run. */
    eyebrow: 'Make-ready',
    title: 'How I deliver',
    items: [
      { title: 'Scope before building.', proof: 'Askar: stakeholder map, 9 risks rated by criticality, MoSCoW scope, 36 person-days estimated with budget.' },
      { title: 'Decide with the people concerned.', proof: 'BDR Thermea: co-ran a 5-day Design Sprint with 6 stakeholders; the leaner prototype was approved for production.' },
      { title: 'Prove that it works.', proof: 'Two years of validation plans, test reports and defect tickets in English, with a team in the Netherlands.' },
      { title: 'Admit what was wrong.', proof: 'Deleted 1,501 lines of my own API integration 13 days after release.' },
    ],
    /** The link of the last item, to section 06. */
    errata: 'Read the Errata',
  },
  proofs: {
    eyebrow: 'Works',
    title: 'Selected work',
    /** The ink cursor's label over a card. */
    open: 'Open',
    /** Our Future has no public pictures yet (D-008). */
    privatePlate: 'Private app. A demo with sample data is on its way.',
  },
  work: {
    back: 'Back to the works',
    role: 'Role',
    problem: 'Problem',
    result: 'Result',
    /** Over a case study outside the Selected work (FileDrop). */
    additional: 'Additional case study',
    year: 'Year',
    credit: 'Made',
    stack: 'Stack',
    visit: 'Visit the site',
    private: 'Private app, no public link',
    client: 'Client',
    personal: 'Personal project',
    links: 'Links',
    sections: {
      brief: 'The brief',
      forWho: 'For',
      craft: 'The craft',
      engineering: 'The engineering',
      leftOut: 'Left out on purpose',
      numbers: 'The numbers',
      measure: 'What I would measure',
      differently: 'What I would do differently',
      media: 'Pictures',
    },
    /** Where each number comes from (content/projects.ts, Source). */
    sources: {
      'case-study': 'This case study',
      decision: 'Decision log',
    },
    source: 'Source:',
    next: 'Next work',
    allWork: 'All work',
    /** The link from the end of a case study to the selected works on the home, at the next project. */
    allProofs: 'Selected works',
    /** Under the next project's picture, at the very end of a case study. */
    loopHint: 'Keep scrolling for the next work',
    /** The Index, /work (slice S5). */
    index: {
      eyebrow: 'Index',
      title: 'All work',
      intro: 'Client sites, personal projects and engineering, newest first.',
      description: 'Every project by Nguyễn Minh, by year: client sites, personal projects and engineering.',
      filters: 'Filter the projects',
      filter: { all: 'All', client: 'Client', personal: 'Personal', engineering: 'Engineering', lab: 'Lab', archive: 'Archive' },
      projects: 'projects',
      /** Read out after a filter changes; {n} is the count. */
      shown: { one: '1 project shown', other: '{n} projects shown' },
      view: 'Layout',
      list: 'List',
      grid: 'Grid',
    },
  },
  /** The Press Room, /lab and the home's section 04 (slice S6a). */
  lab: {
    eyebrow: 'Press Room',
    title: 'Press Room',
    intro: 'Experiments. Each one says what it costs: the frame rate measured, the JavaScript it loads, the GPU it needs.',
    description: 'Experiments by Nguyễn Minh in canvas, WebGL, WebGPU and Web Audio, each with its measured frame rate and weight.',
    homeTitle: 'Experiments, with their bill',
    all: 'All experiments',
    back: 'Press Room',
    /** From the Press Room to its section on the home. */
    backHome: 'Back to the home page',
    start: 'Run the experiment',
    stop: 'Stop',
    running: 'Running.',
    stopped: 'Stopped.',
    failed: 'This experiment could not start in this browser. The picture shows what it draws.',
    sound: 'This one makes sound.',
    tierNote: 'Your GPU is below the tier it needs: it may run slowly.',
    budget: { fps: 'fps measured', kb: 'KB', tier: { low: 'any GPU', mid: 'mid GPU', high: 'strong GPU' } },
    budgetLabel: 'What it costs',
    stack: 'Stack',
    use: 'How to use it',
    poster: 'A still of the experiment',
    notes: 'Lab notes',
  },
  errata: {
    eyebrow: 'Errata',
    title: 'What I deleted, reverted or got wrong',
    /** Before each card's number: "Erratum 01". */
    label: 'Erratum',
    steps: { thought: 'What I thought', happened: 'What happened', learned: 'What I took from it' },
    readCase: 'Read the case study',
    readNote: 'Read the Lab note',
  },
  route: {
    eyebrow: 'Itinerary',
    title: 'Strasbourg to Hanoi',
    intro: 'I’m Vietnamese. I spent eight years in France, in Strasbourg, and I now live in Hanoi. The stops below start with my degree, in 2021.',
    distance: 'km as the crow flies',
    distanceNote: 'The great-circle distance between the two city centres, worked out from their coordinates.',
    clocks: 'Local time',
    timeIn: 'Time in',
    scrub: 'Move along the route',
    places: { strasbourg: 'Strasbourg', hanoi: 'Hanoi', france: 'France' },
    milestones: {
      mmi: {
        title: 'BUT MMI, University of Strasbourg',
        body: 'A three-year bachelor’s in computer science and web development, until September 2024.',
      },
      bdr: {
        title: 'BDR Thermea',
        body: 'Two years of work-study as a front-end developer and test engineer. I rebuilt a heat-pump diagnostics portal in React (17 screens, designed and then coded) and wrote test plans in English with the team in the Netherlands.',
      },
      viettel: {
        title: 'Viettel Network',
        body: 'A two-month full-stack internship in Hanoi: 20 REST endpoints on NestJS for network-operations dashboards.',
      },
      izhak: {
        title: 'Izhak Interact and Ynov',
        body: 'Two years as creative front-end developer at Izhak Interact, a Strasbourg agency, alongside a Master’s in software development at Ynov.',
      },
      hanoi: {
        title: 'Hanoi',
        body: 'The work-study ended in September 2026, and the Master’s that autumn. I now live in Hanoi.',
      },
    },
  },
  /** Section 07 of the home, Colophon: About and how the site is made (slice S9). */
  colophon: {
    eyebrow: 'Colophon',
    title: 'About me, and how this site is made',
    portraitAlt: 'Minh, smiling, in glasses and a black T-shirt, in front of a yellow backdrop.',
    about: [
      'I’m Minh, from Vietnam. I spent eight years in Strasbourg, France, and now live in Hanoi.',
      'Until September 2026 I was a creative front-end developer at Izhak Interact, an agency in Strasbourg. Before that, I spent two years at BDR Thermea as a front-end developer and test engineer, so I tend to start with how a feature can fail.',
      'I studied web development at the University of Strasbourg, then did a work-study Master’s in software development at Ynov Strasbourg.',
      'I speak Vietnamese, French and English. Happy to talk about web, 3D and delivery.',
    ],
    statsLabel: 'In figures',
    madeLabel: 'How this site is made',
    setIn: 'Set in',
    setInValue: 'Fraunces for the titles, Be Vietnam Pro for the text, JetBrains Mono for the figures.',
    builtWith: 'Built with',
    builtWithValue: 'Next.js 16, React 19, TypeScript, Tailwind CSS 4, GSAP, Lenis and Three.js. Hosted on Vercel.',
    printedAt: 'Printed at',
    fps: 'fps',
    lcp: 'Largest paint (LCP)',
    js: 'JavaScript loaded',
    ms: 'ms',
    kb: 'KB',
    lab: 'Figures from the last lab run, on a simulated phone. 60 fps is this site’s target, not a measurement.',
    live: 'Measured in your browser, on this visit.',
    /** After a figure this browser cannot measure, which keeps the lab one. */
    labTag: '(lab)',
    compare: {
      label: 'Old site or new site',
      /** Read out by screen readers; {n} is the share of the old site shown. */
      value: '{n}% old site',
      caption: 'The old site on the left, this one on the right.',
      /** Only shown once the line can move. */
      hint: 'Drag the line, or use the arrow keys.',
      oldAlt: 'The old home page: the name in white capitals on black, lime wireframe shapes, and the title Product Engineer.',
      newAlt: 'This home page: the name Nguyễn Minh pressed into pale paper, with a red NM seal and the words Web & 3D Engineer · Hanoi.',
    },
  },
}

export type Dictionary = typeof en
