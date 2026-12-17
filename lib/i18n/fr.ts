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
}
