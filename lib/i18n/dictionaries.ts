// ─── i18n dictionaries ────────────────────────────────────────────────────────
// Single-page portfolio → lightweight client-side dictionary (no routing).
// Keep keys flat-ish and grouped by section for readability.

export type Locale = 'en' | 'fr'

export const LOCALES: Locale[] = ['en', 'fr']
export const DEFAULT_LOCALE: Locale = 'en'

export const CV_FILES: Record<Locale, string> = {
  en: '/CV_NGUYEN_EN.pdf',
  fr: '/CV_NGUYEN.pdf',
}

export interface Dictionary {
  nav: {
    about: string
    projects: string
    lab: string
    contact: string
    hireMe: string
  }
  hero: {
    label: string
    available: string
    availableShort: string
    subtitle1: string
    subtitle2: string
    viewProjects: string
    downloadCv: string
    previouslyAt: string
    trustedBy: string
    scroll: string
  }
  about: {
    label: string
    headline: string
    body1Pre: string
    body1Post: string
    body2: string
    stats: { yrsExp: string; projects: string; sites: string }
  }
  services: {
    label: string
    title: string
    titleStroke: string
    items: { title: string; description: string }[]
  }
  projects: {
    label: string
    title: string
    visit: string
    soon: string
    caseStudy: string
  }
  caseStudy: {
    label: string
    back: string
    visitSite: string
    client: string
    role: string
    year: string
    stack: string
    problem: string
    forWho: string
    decisions: string
    gallery: string
    notDone: string
    wouldMeasure: string
    wouldRedo: string
    placeholder: string
    nextProject: string
    backHome: string
    keepScrolling: string
  }
  lab: {
    label: string
    title: string
    subtitle: string
    wannaSeeMore: string
    performanceTest: string
    engineeringNoteLabel: string
    engineeringNoteBody: string
  }
  contact: {
    label: string
    line1: string
    line2: string
    footer: string
    mapLabel: string
    basedIn: string
    openTo: string
  }
}

const en: Dictionary = {
  nav: {
    about: 'About',
    projects: 'Work',
    lab: 'Lab',
    contact: 'Contact',
    hireMe: 'HIRE ME',
  },
  hero: {
    label: 'Creative Developer',
    available: 'Available now',
    availableShort: 'Available',
    subtitle1: 'I build websites and web apps,',
    subtitle2: 'from scoping to production.',
    viewProjects: 'VIEW PROJECTS ↗',
    downloadCv: 'DOWNLOAD CV',
    previouslyAt: 'Previously at',
    trustedBy: 'Worked with',
    scroll: 'SCROLL',
  },
  about: {
    label: 'ABOUT ME',
    headline: 'From the scroll animation to the cron job.',
    body1Pre:
      "I'm based in Hanoi, Vietnam. Until September 2026 I was a creative front-end developer at ",
    body1Post: ' in Strasbourg.',
    body2:
      "Most of my work there was client sites, like a brewery's retailer map fed by 50,000+ rows of ERP exports. On my own projects I also do the scoping, and I write down what I decided not to build.",
    stats: { yrsExp: 'YEARS IN PRODUCTION', projects: 'CLIENT PROJECTS', sites: 'SITES BUILT FROM SCRATCH' },
  },
  services: {
    label: 'WHAT I DO',
    title: 'SERVICES',
    titleStroke: '& CRAFT',
    items: [
      {
        title: '3D & WebGL',
        description:
          'Particle fields, interactive geometry and custom shaders that run in the browser without eating the frame budget.',
      },
      {
        title: 'Motion & Interaction',
        description:
          'Scroll-driven sequences, spring physics and micro-interactions, used where they help someone read or use the page.',
      },
      {
        title: 'Creative Engineering',
        description:
          'Production React apps where performance and accessibility get as much attention as the visuals.',
      },
    ],
  },
  projects: {
    label: 'SELECTED WORK',
    title: 'PROJECTS',
    visit: 'VISIT',
    soon: 'SOON',
    caseStudy: 'CASE STUDY',
  },
  caseStudy: {
    label: 'CASE STUDY',
    back: 'PROJECTS',
    visitSite: 'VISIT LIVE SITE',
    client: 'CLIENT',
    role: 'ROLE',
    year: 'YEAR',
    stack: 'STACK',
    problem: 'The problem',
    forWho: 'Who this was for',
    decisions: 'Decisions and why',
    gallery: 'GALLERY',
    notDone: 'What I chose not to do',
    wouldMeasure: "What I'd measure",
    wouldRedo: "What I'd redo differently",
    placeholder: 'PLACEHOLDER · CONTENT COMING',
    nextProject: 'NEXT PROJECT',
    backHome: 'BACK TO HOME',
    keepScrolling: 'KEEP SCROLLING',
  },
  lab: {
    label: 'ENGINEERING LAB',
    title: 'Built under constraint',
    subtitle: 'Three canvas experiments. Each one pauses when it leaves the viewport, and low-end GPUs get fewer particles.',
    wannaSeeMore: 'WANNA SEE MORE?',
    performanceTest: 'PERFORMANCE TEST',
    engineeringNoteLabel: 'ENGINEERING NOTE',
    engineeringNoteBody:
      'I tried LazyMotion, the usual Framer Motion optimization, and measured it: home first-load JS went from 328 KB to 336 KB gzipped, so I reverted it. The write-up is in the repo.',
  },
  contact: {
    label: 'GET IN TOUCH',
    line1: 'WORK',
    line2: 'TOGETHER',
    footer: 'Nguyen Minh · Hanoi',
    mapLabel: 'WHERE I AM',
    basedIn: 'Hanoi, Vietnam',
    openTo: 'Open to remote work worldwide',
  },
}

const fr: Dictionary = {
  nav: {
    about: 'À propos',
    projects: 'Travail',
    lab: 'Lab',
    contact: 'Contact',
    hireMe: 'ME RECRUTER',
  },
  hero: {
    label: 'Creative Developer',
    available: 'Disponible maintenant',
    availableShort: 'Dispo',
    subtitle1: 'Je développe des sites et des applis web,',
    subtitle2: 'du cadrage à la mise en production.',
    viewProjects: 'VOIR LES PROJETS ↗',
    downloadCv: 'TÉLÉCHARGER LE CV',
    previouslyAt: 'Auparavant chez',
    trustedBy: 'J’ai travaillé avec',
    scroll: 'DÉFILER',
  },
  about: {
    label: 'À PROPOS',
    headline: 'De l’animation de scroll à la tâche cron.',
    body1Pre:
      'J’habite à Hanoï. Jusqu’en septembre 2026, j’étais développeur front-end créatif chez ',
    body1Post: ', à Strasbourg.',
    body2:
      'Là-bas, j’ai surtout fait des sites clients, comme la carte des revendeurs d’une brasserie alimentée par plus de 50 000 lignes d’export ERP. Sur mes projets perso, je fais aussi le cadrage, et je note ce que j’ai décidé de ne pas construire.',
    stats: { yrsExp: 'ANS EN PRODUCTION', projects: 'PROJETS CLIENTS', sites: 'SITES MENÉS DE A À Z' },
  },
  services: {
    label: 'CE QUE JE FAIS',
    title: 'SERVICES',
    titleStroke: '& CRAFT',
    items: [
      {
        title: '3D & WebGL',
        description:
          'Champs de particules, géométrie interactive et shaders sur mesure qui tournent dans le navigateur sans exploser le budget de frames.',
      },
      {
        title: 'Motion & Interaction',
        description:
          'Séquences pilotées par le scroll, physique de ressort et micro-interactions, là où elles aident à lire ou à utiliser la page.',
      },
      {
        title: 'Ingénierie créative',
        description:
          'Des applications React en production où la performance et l’accessibilité comptent autant que le visuel.',
      },
    ],
  },
  projects: {
    label: 'PROJETS SÉLECTIONNÉS',
    title: 'PROJETS',
    visit: 'VISITER',
    soon: 'BIENTÔT',
    caseStudy: 'ÉTUDE DE CAS',
  },
  caseStudy: {
    label: 'ÉTUDE DE CAS',
    back: 'PROJETS',
    visitSite: 'VOIR LE SITE EN LIGNE',
    client: 'CLIENT',
    role: 'RÔLE',
    year: 'ANNÉE',
    stack: 'STACK',
    problem: 'Le problème',
    forWho: 'Pour qui',
    decisions: 'Les décisions, et pourquoi',
    gallery: 'GALERIE',
    notDone: "Ce que j'ai choisi de ne pas faire",
    wouldMeasure: 'Ce que je mesurerais',
    wouldRedo: 'Ce que je referais autrement',
    placeholder: 'PLACEHOLDER · CONTENU À VENIR',
    nextProject: 'PROJET SUIVANT',
    backHome: 'RETOUR À L’ACCUEIL',
    keepScrolling: 'CONTINUE DE SCROLLER',
  },
  lab: {
    label: 'LAB D’INGÉNIERIE',
    title: 'Construit sous contrainte',
    subtitle: 'Trois expériences canvas. Chacune se met en pause quand elle sort de l’écran, et les GPU modestes reçoivent moins de particules.',
    wannaSeeMore: 'EN VOIR PLUS ?',
    performanceTest: 'TEST DE PERFORMANCE',
    engineeringNoteLabel: 'NOTE D’INGÉNIERIE',
    engineeringNoteBody:
      'J’ai essayé LazyMotion, l’optimisation qu’on recommande d’habitude pour Framer Motion, et je l’ai mesurée : le JS de premier chargement de la home est passé de 328 Ko à 336 Ko gzip, donc je l’ai retirée. Le détail est dans le dépôt.',
  },
  contact: {
    label: 'ME CONTACTER',
    line1: 'PARLONS',
    line2: 'PROJET',
    footer: 'Nguyen Minh · Hanoï',
    mapLabel: 'OÙ JE SUIS',
    basedIn: 'Hanoï, Vietnam',
    openTo: 'Ouvert au télétravail dans le monde entier',
  },
}

export const DICTIONARIES: Record<Locale, Dictionary> = { en, fr }
