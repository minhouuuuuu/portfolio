import type { Dictionary } from './en'

// French strings. Project names and the printer's section labels (Proofs,
// Errata, Colophon, Imprint) stay in English in both languages (SITEMAP §5).

export const fr: Dictionary = {
  meta: {
    title: 'Nguyễn Minh · Creative Developer à Hanoï',
    description:
      'Nguyễn Minh, creative developer installé à Hanoï. Du motion et du WebGL en React et Next.js, et le côté moins visible aussi : imports de données, tests et suivi en production.',
    ogDescription: 'Creative developer à Hanoï. Des études de cas qui montrent les décisions derrière chaque projet.',
    ogLocale: 'fr_FR',
    /** What the home's card shows, for those who can't see it. */
    ogImageAlt: 'Le nom Nguyễn Minh imprimé en creux dans le papier, avec un sceau NM rouge, et les mots Creative Developer · Hanoï.',
  },
  chrome: {
    skip: 'Aller au contenu',
    home: 'Nguyễn Minh, accueil',
    menu: 'Menu',
    close: 'Fermer',
    navLabel: 'Principale',
    seeAllWork: 'Voir tous les projets',
    clock: 'Heure à Hanoï :',
    otherLanguage: { short: 'EN', name: 'English' },
    externalHint: '(autre site)',
  },
  nav: {
    work: 'Projets',
    lab: 'Lab',
    about: 'À propos',
    contact: 'Contact',
  },
  contact: {
    email: 'E-mail',
    cv: 'CV',
    pdf: '(PDF)',
    elsewhere: 'Ailleurs',
  },
  cursor: {
    hold: 'Maintenir',
  },
  hero: {
    role: 'Creative Developer · Hanoï',
    hold: 'Maintenez Espace pour presser la plaque',
    tilt: 'Éclairer en inclinant',
  },
  foreword: {
    eyebrow: 'Foreword',
    title: 'De l’animation au scroll à la tâche cron.',
    body: [
      'Je construis ce qui bouge à l’écran, et ce qui le fait tourner derrière : imports de données, tests, suivi en production.',
      'Chaque projet ci-dessous dit ce que j’ai décidé, et ce que je ferais autrement.',
    ],
  },
  proofs: {
    eyebrow: 'Proofs',
    title: 'Projets choisis',
    open: 'Ouvrir',
    privatePlate: 'App privée. Une démo avec des données fictives arrive.',
  },
  work: {
    back: 'Retour aux Proofs',
    role: 'Rôle',
    year: 'Année',
    credit: 'Réalisé',
    stack: 'Stack',
    visit: 'Voir le site',
    private: 'App privée, sans lien public',
    client: 'Client',
    personal: 'Projet perso',
    links: 'Liens',
    sections: {
      brief: 'Le brief',
      forWho: 'Pour',
      craft: 'Le métier',
      engineering: 'L’ingénierie',
      leftOut: 'Laissé de côté exprès',
      numbers: 'Les chiffres',
      measure: 'Ce que je mesurerais',
      differently: 'Ce que je ferais autrement',
      media: 'Images',
    },
    sources: {
      'cv-2026-12': 'CV, décembre 2026',
      'case-study': 'Cette étude de cas',
      decision: 'Journal des décisions',
    },
    source: 'Source :',
    next: 'Next proof',
    allWork: 'Tous les projets',
    index: {
      eyebrow: 'Index',
      title: 'Tous les projets',
      intro: 'Sites clients, projets perso et ingénierie, du plus récent au plus ancien.',
      description: 'Tous les projets de Nguyễn Minh, par année : sites clients, projets perso et ingénierie.',
      filters: 'Filtrer les projets',
      filter: { all: 'Tous', client: 'Client', personal: 'Perso', engineering: 'Ingénierie', lab: 'Lab', archive: 'Archive' },
      projects: 'projets',
      shown: { one: '1 projet affiché', other: '{n} projets affichés' },
      view: 'Affichage',
      list: 'Liste',
      grid: 'Grille',
    },
  },
}
